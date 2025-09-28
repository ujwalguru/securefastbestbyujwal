import { WebSocketServer, WebSocket } from 'ws';
import { Server } from 'http';
import { storage } from './storage';
import type { File } from '@shared/schema';

interface ClientConnection {
  id: string;
  ws: WebSocket;
  userId?: string;
}

class FileShareWebSocketServer {
  private wss: WebSocketServer;
  private clients: Map<string, ClientConnection> = new Map();

  constructor(server: Server) {
    this.wss = new WebSocketServer({ 
      server,
      path: '/ws'
    });

    this.wss.on('connection', (ws, req) => {
      const clientId = this.generateClientId();
      const client: ClientConnection = {
        id: clientId,
        ws
      };

      this.clients.set(clientId, client);
      console.log(`WebSocket client connected: ${clientId}`);

      // Send initial files list
      this.sendInitialFiles(client);

      ws.on('message', async (message) => {
        try {
          const data = JSON.parse(message.toString());
          await this.handleMessage(client, data);
        } catch (error) {
          console.error('Error handling WebSocket message:', error);
          ws.send(JSON.stringify({ 
            type: 'error', 
            message: 'Invalid message format' 
          }));
        }
      });

      ws.on('close', () => {
        this.clients.delete(clientId);
        console.log(`WebSocket client disconnected: ${clientId}`);
      });

      ws.on('error', (error) => {
        console.error(`WebSocket error for client ${clientId}:`, error);
        this.clients.delete(clientId);
      });
    });
  }

  private generateClientId(): string {
    return 'client_' + Math.random().toString(36).substr(2, 9);
  }

  private async sendInitialFiles(client: ClientConnection) {
    try {
      const files = await storage.getAllFiles();
      const fileList = files.map(file => ({
        id: file.id,
        ownerUid: file.ownerUid,
        username: file.username || 'Anonymous',
        originalFilename: file.originalFilename,
        mimetype: file.mimetype,
        size: file.size,
        timestamp: file.uploadTimestamp
      }));

      client.ws.send(JSON.stringify({
        type: 'initial_files',
        files: fileList
      }));
    } catch (error) {
      console.error('Error sending initial files:', error);
    }
  }

  private async handleMessage(client: ClientConnection, data: any) {
    switch (data.type) {
      case 'auth':
        client.userId = data.userId;
        console.log(`Client ${client.id} authenticated as user ${data.userId}`);
        break;

      case 'upload_file':
        await this.handleFileUpload(client, data);
        break;

      case 'delete_file':
        await this.handleFileDelete(client, data);
        break;

      case 'download_file':
        await this.handleFileDownload(client, data);
        break;

      default:
        client.ws.send(JSON.stringify({ 
          type: 'error', 
          message: 'Unknown message type' 
        }));
    }
  }

  private async handleFileUpload(client: ClientConnection, data: any) {
    try {
      const { ownerUid, username, originalFilename, mimetype, size, fileData } = data;

      const file = await storage.createFile({
        ownerUid,
        username,
        originalFilename,
        mimetype,
        size,
        fileData
      });

      // Broadcast new file to all connected clients
      const fileInfo = {
        id: file.id,
        ownerUid: file.ownerUid,
        username: file.username || 'Anonymous',
        originalFilename: file.originalFilename,
        mimetype: file.mimetype,
        size: file.size,
        timestamp: file.uploadTimestamp
      };

      this.broadcastToAllClients({
        type: 'file_uploaded',
        file: fileInfo
      });

      console.log(`File uploaded: ${originalFilename} by ${username || 'Anonymous'}`);
    } catch (error) {
      console.error('Error handling file upload:', error);
      client.ws.send(JSON.stringify({
        type: 'error',
        message: 'Failed to upload file'
      }));
    }
  }

  private async handleFileDelete(client: ClientConnection, data: any) {
    try {
      const { fileId, userId } = data;

      // Get file to check ownership
      const file = await storage.getFile(fileId);
      if (!file) {
        client.ws.send(JSON.stringify({
          type: 'error',
          message: 'File not found'
        }));
        return;
      }

      // Check if user is owner
      if (file.ownerUid !== userId) {
        client.ws.send(JSON.stringify({
          type: 'error',
          message: 'Unauthorized: You can only delete your own files'
        }));
        return;
      }

      // Delete file
      const deleted = await storage.deleteFile(fileId);
      if (deleted) {
        // Broadcast deletion to all connected clients
        this.broadcastToAllClients({
          type: 'file_deleted',
          fileId: fileId
        });

        console.log(`File deleted: ${file.originalFilename} by ${file.username || 'Anonymous'}`);
      } else {
        client.ws.send(JSON.stringify({
          type: 'error',
          message: 'Failed to delete file'
        }));
      }
    } catch (error) {
      console.error('Error handling file delete:', error);
      client.ws.send(JSON.stringify({
        type: 'error',
        message: 'Failed to delete file'
      }));
    }
  }

  private async handleFileDownload(client: ClientConnection, data: any) {
    try {
      const { fileId } = data;

      const file = await storage.getFile(fileId);
      if (!file) {
        client.ws.send(JSON.stringify({
          type: 'error',
          message: 'File not found'
        }));
        return;
      }

      // Send file data to requesting client
      client.ws.send(JSON.stringify({
        type: 'file_download',
        file: {
          id: file.id,
          originalFilename: file.originalFilename,
          mimetype: file.mimetype,
          size: file.size,
          fileData: file.fileData
        }
      }));

      console.log(`File downloaded: ${file.originalFilename} by client ${client.id}`);
    } catch (error) {
      console.error('Error handling file download:', error);
      client.ws.send(JSON.stringify({
        type: 'error',
        message: 'Failed to download file'
      }));
    }
  }

  private broadcastToAllClients(message: any) {
    const messageStr = JSON.stringify(message);
    this.clients.forEach((client) => {
      if (client.ws.readyState === WebSocket.OPEN) {
        client.ws.send(messageStr);
      }
    });
  }

  public getConnectedClientsCount(): number {
    return this.clients.size;
  }
}

export { FileShareWebSocketServer };
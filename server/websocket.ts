import { WebSocketServer, WebSocket } from 'ws';
import { Server } from 'http';
import { storage } from './storage';
import type { File } from '@shared/schema';

interface ClientConnection {
  id: string;
  ws: WebSocket;
  userId: string; // Server-assigned secure user ID
  isAuthenticated: boolean;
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
      const serverUserId = this.generateSecureUserId();
      const client: ClientConnection = {
        id: clientId,
        ws,
        userId: serverUserId,
        isAuthenticated: false
      };

      this.clients.set(clientId, client);
      console.log(`WebSocket client connected: ${clientId}, assigned userId: ${serverUserId}`);

      // Send authentication response with server-assigned userId
      ws.send(JSON.stringify({
        type: 'auth_response',
        userId: serverUserId,
        clientId: clientId
      }));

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

  private generateSecureUserId(): string {
    return 'user_' + Math.random().toString(36).substr(2, 12) + '_' + Date.now();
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
      case 'auth_confirm':
        // Client confirms they received their userId
        client.isAuthenticated = true;
        console.log(`Client ${client.id} authenticated with userId: ${client.userId}`);
        break;

      case 'upload_file':
        if (!client.isAuthenticated) {
          client.ws.send(JSON.stringify({ 
            type: 'error', 
            message: 'Not authenticated' 
          }));
          return;
        }
        await this.handleFileUpload(client, data);
        break;

      case 'delete_file':
        if (!client.isAuthenticated) {
          client.ws.send(JSON.stringify({ 
            type: 'error', 
            message: 'Not authenticated' 
          }));
          return;
        }
        await this.handleFileDelete(client, data);
        break;

      case 'download_file':
        if (!client.isAuthenticated) {
          client.ws.send(JSON.stringify({ 
            type: 'error', 
            message: 'Not authenticated' 
          }));
          return;
        }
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
      const { username, originalFilename, mimetype, size, encryptedData } = data;

      // Use server-assigned userId as owner
      const file = await storage.createFile({
        ownerUid: client.userId,
        username,
        originalFilename,
        mimetype,
        size,
        encryptedData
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
      const { fileId } = data;

      // Get file to check ownership
      const file = await storage.getFile(fileId);
      if (!file) {
        client.ws.send(JSON.stringify({
          type: 'error',
          message: 'File not found'
        }));
        return;
      }

      // Check if user is owner using server-assigned userId
      if (file.ownerUid !== client.userId) {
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

      // Send encrypted file data to requesting client
      client.ws.send(JSON.stringify({
        type: 'file_download',
        file: {
          id: file.id,
          originalFilename: file.originalFilename,
          mimetype: file.mimetype,
          size: file.size,
          encryptedData: file.encryptedData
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
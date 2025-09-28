interface FileData {
  id: string;
  ownerUid: string;
  username: string;
  originalFilename: string;
  mimetype: string;
  size: number;
  timestamp: Date;
}

interface FileUploadData {
  username?: string;
  originalFilename: string;
  mimetype: string;
  size: number;
  encryptedData: string; // JSON string of encrypted file data
}

interface WebSocketMessage {
  type: string;
  [key: string]: any;
}

type FileUpdateCallback = (files: FileData[]) => void;
type FileUploadCallback = (file: FileData) => void;
type FileDeleteCallback = (fileId: string) => void;
type FileDownloadCallback = (file: { id: string; originalFilename: string; mimetype: string; size: number; encryptedData: string }) => void;
type ErrorCallback = (message: string) => void;

class FileShareWebSocketClient {
  private ws: WebSocket | null = null;
  private files: FileData[] = [];
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private userId: string | null = null;
  private isAuthenticated = false;

  // Callbacks
  private onFilesUpdate: FileUpdateCallback | null = null;
  private onFileUpload: FileUploadCallback | null = null;
  private onFileDelete: FileDeleteCallback | null = null;
  private onFileDownload: FileDownloadCallback | null = null;
  private onError: ErrorCallback | null = null;

  constructor() {
    this.connect();
  }

  private connect() {
    try {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/ws`;
      
      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = () => {
        console.log('WebSocket connected');
        this.reconnectAttempts = 0;
        // Authentication happens automatically when server sends auth_response
      };

      this.ws.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);
          this.handleMessage(message);
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      this.ws.onclose = () => {
        console.log('WebSocket disconnected');
        this.ws = null;
        this.scheduleReconnect();
      };

      this.ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        if (this.onError) {
          this.onError('Connection error');
        }
      };
    } catch (error) {
      console.error('Error connecting to WebSocket:', error);
      this.scheduleReconnect();
    }
  }

  private scheduleReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      setTimeout(() => {
        console.log(`Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
        this.connect();
      }, this.reconnectDelay * this.reconnectAttempts);
    }
  }

  private handleMessage(message: WebSocketMessage) {
    switch (message.type) {
      case 'auth_response':
        // Server assigned us a secure userId
        this.userId = message.userId;
        this.isAuthenticated = false;
        console.log('Received server-assigned userId:', this.userId);
        
        // Confirm authentication
        this.send({
          type: 'auth_confirm'
        });
        this.isAuthenticated = true;
        break;

      case 'initial_files':
        this.files = message.files.map((file: any) => ({
          ...file,
          timestamp: new Date(file.timestamp)
        }));
        if (this.onFilesUpdate) {
          this.onFilesUpdate(this.files);
        }
        break;

      case 'file_uploaded':
        const newFile = {
          ...message.file,
          timestamp: new Date(message.file.timestamp)
        };
        this.files.unshift(newFile);
        if (this.onFilesUpdate) {
          this.onFilesUpdate(this.files);
        }
        if (this.onFileUpload) {
          this.onFileUpload(newFile);
        }
        break;

      case 'file_deleted':
        this.files = this.files.filter(file => file.id !== message.fileId);
        if (this.onFilesUpdate) {
          this.onFilesUpdate(this.files);
        }
        if (this.onFileDelete) {
          this.onFileDelete(message.fileId);
        }
        break;

      case 'file_download':
        if (this.onFileDownload) {
          this.onFileDownload(message.file);
        }
        break;

      case 'error':
        console.error('WebSocket error:', message.message);
        if (this.onError) {
          this.onError(message.message);
        }
        break;

      default:
        console.warn('Unknown WebSocket message type:', message.type);
    }
  }

  private send(message: WebSocketMessage) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
    } else {
      console.error('WebSocket not connected');
      if (this.onError) {
        this.onError('Not connected to server');
      }
    }
  }

  // Public methods
  authenticate(userId: string) {
    this.userId = userId;
    this.send({
      type: 'auth',
      userId
    });
  }

  uploadFile(fileData: FileUploadData) {
    this.send({
      type: 'upload_file',
      ...fileData
    });
  }

  deleteFile(fileId: string, userId: string) {
    this.send({
      type: 'delete_file',
      fileId,
      userId
    });
  }

  downloadFile(fileId: string) {
    this.send({
      type: 'download_file',
      fileId
    });
  }

  // Callback setters
  setOnFilesUpdate(callback: FileUpdateCallback) {
    this.onFilesUpdate = callback;
  }

  setOnFileUpload(callback: FileUploadCallback) {
    this.onFileUpload = callback;
  }

  setOnFileDelete(callback: FileDeleteCallback) {
    this.onFileDelete = callback;
  }

  setOnFileDownload(callback: FileDownloadCallback) {
    this.onFileDownload = callback;
  }

  setOnError(callback: ErrorCallback) {
    this.onError = callback;
  }

  getCurrentFiles(): FileData[] {
    return [...this.files];
  }

  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }

  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }
}

// Export a singleton instance
export const wsClient = new FileShareWebSocketClient();
export type { FileData, FileUploadData };
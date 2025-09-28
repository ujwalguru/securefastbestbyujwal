import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { FileShareWebSocketServer } from "./websocket";

export async function registerRoutes(app: Express): Promise<Server> {
  // API routes for file operations
  
  // Get all files
  app.get("/api/files", async (req, res) => {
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
      res.json(fileList);
    } catch (error) {
      console.error("Error fetching files:", error);
      res.status(500).json({ error: "Failed to fetch files" });
    }
  });

  // Get file by ID (for download)
  app.get("/api/files/:id", async (req, res) => {
    try {
      const file = await storage.getFile(req.params.id);
      if (!file) {
        return res.status(404).json({ error: "File not found" });
      }
      res.json({
        id: file.id,
        originalFilename: file.originalFilename,
        mimetype: file.mimetype,
        size: file.size,
        fileData: file.fileData
      });
    } catch (error) {
      console.error("Error fetching file:", error);
      res.status(500).json({ error: "Failed to fetch file" });
    }
  });

  // Create HTTP server
  const httpServer = createServer(app);

  // Initialize WebSocket server
  const wsServer = new FileShareWebSocketServer(httpServer);
  console.log("WebSocket server initialized");

  return httpServer;
}

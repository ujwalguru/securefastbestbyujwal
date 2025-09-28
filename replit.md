# Replit Configuration for SecureShare

## Overview

SecureShare is a pattern-protected file sharing service that emphasizes security through client-side encryption. The application allows users to upload files that are encrypted using Android-style 3×3 pattern locks or passphrases before being stored. All encryption and decryption happens on the client side, ensuring that sensitive data never travels unencrypted to the server. The service features real-time file sharing capabilities, user authentication, and a modern dark purple-themed UI built with React and TypeScript.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The application uses a modern React + TypeScript + Vite stack with Tailwind CSS for styling. The UI follows a dark purple theme (#4B0082 / #6A0DAD) inspired by security-focused applications like 1Password and Bitwarden. The frontend is organized into a component-based architecture with:

- **Component Library**: Utilizes Radix UI primitives with custom shadcn/ui components for consistent design
- **State Management**: React hooks with TanStack Query for server state management
- **Routing**: File-based routing with support for dynamic routes
- **Styling**: Tailwind CSS with custom design tokens and dark/light theme support

### Client-Side Encryption
The core security feature implements strong encryption entirely on the client side:

- **Pattern Lock Component**: Custom 3×3 grid pattern interface similar to Android unlock patterns
- **Key Derivation**: PBKDF2-HMAC-SHA256 with 16-byte salt and ≥200k iterations, with optional Argon2 fallback
- **Encryption Algorithm**: AES-GCM with 12-byte IV using Web Crypto API
- **File Package Format**: Custom .enc format with 4-byte header length + JSON metadata + encrypted file data
- **Pattern/Passphrase Privacy**: Authentication credentials never leave the client browser

### Backend Architecture
The server follows a lightweight Express.js architecture with TypeScript:

- **API Layer**: RESTful endpoints for file operations (upload, download, list, delete)
- **Storage Interface**: Abstracted storage layer supporting both in-memory and database implementations
- **WebSocket Support**: Real-time file sharing updates using native WebSocket server
- **Authentication**: Session-based authentication with support for both Google Sign-In and anonymous users

### Real-time Communication
WebSocket integration provides live updates across all connected clients:

- **File Upload Notifications**: Immediate updates when new files are shared
- **File List Synchronization**: Real-time file list updates across devices
- **Connection Management**: Automatic reconnection and error handling

### Data Storage
The application uses a flexible storage architecture:

- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Schema Design**: Separate tables for users and files with proper foreign key relationships
- **File Storage**: Base64-encoded encrypted file data stored directly in database
- **Metadata Tracking**: Comprehensive file metadata including ownership, timestamps, and encryption details

### Security Features
Multiple layers of security protect user data:

- **Client-Side Encryption**: All sensitive data encrypted before transmission
- **Pattern Lock Authentication**: Visual pattern-based authentication system
- **Ownership Controls**: File deletion restricted to original uploaders
- **Secure File Packaging**: Custom encryption format prevents data leakage
- **Anonymous Support**: Users can upload files without creating accounts
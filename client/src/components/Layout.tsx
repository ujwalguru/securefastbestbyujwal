import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, Upload, List } from 'lucide-react';
import { cn } from '@/lib/utils';
import AuthButton from './AuthButton';
import { ThemeToggle } from './ThemeToggle';
import Footer from './Footer';
import UploadForm from './UploadForm';
import FileList from './FileList';
import DownloadDialog from './DownloadDialog';
import { wsClient, type FileData } from '@/lib/websocket';
import { useToast } from '@/hooks/use-toast';
import { FileEncryption, type EncryptedFile } from '@/lib/encryption';

interface User {
  uid: string;
  displayName: string;
  email?: string;
  photoURL?: string;
  isAnonymous: boolean;
}

interface LayoutProps {
  className?: string;
}

export default function Layout({ className }: LayoutProps) {
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [files, setFiles] = useState<FileData[]>([]);
  const [downloadDialog, setDownloadDialog] = useState<{
    isOpen: boolean;
    fileId: string;
    filename: string;
  }>({ isOpen: false, fileId: '', filename: '' });
  const { toast } = useToast();

  // Convert FileData to the format expected by FileList component
  const convertedFiles = files.map(file => ({
    ...file,
    isOwner: user?.uid === file.ownerUid
  }));

  useEffect(() => {
    // Set up WebSocket callbacks
    wsClient.setOnFilesUpdate((newFiles) => {
      setFiles(newFiles);
    });

    wsClient.setOnFileUpload((file) => {
      toast({
        title: "File uploaded successfully",
        description: `${file.originalFilename} by ${file.username || 'Anonymous'}`
      });
    });

    wsClient.setOnFileDelete((fileId) => {
      toast({
        title: "File deleted",
        description: "File has been removed from all clients"
      });
    });

    wsClient.setOnError((message) => {
      toast({
        title: "Error",
        description: message,
        variant: "destructive"
      });
    });

    // Authenticate user when they sign in
    if (user) {
      wsClient.authenticate(user.uid);
    }

    return () => {
      // Cleanup if needed
    };
  }, [user, toast]);

  const handleSignIn = async () => {
    console.log('Signing in anonymously');
    
    // Generate unique anonymous user ID
    const uid = 'anon_' + Math.random().toString(36).substr(2, 9);
    setUser({
      uid,
      displayName: '',
      email: undefined,
      photoURL: undefined,
      isAnonymous: true
    });
  };

  const handleSignOut = async () => {
    console.log('Signing out');
    setUser(null);
  };

  const handleFileUpload = async (file: File, pattern: number[], passphrase?: string, username?: string) => {
    if (!user) {
      toast({
        title: "Error",
        description: "Please sign in to upload files",
        variant: "destructive"
      });
      return;
    }

    // Check if encryption is supported
    if (!FileEncryption.isSupported()) {
      toast({
        title: "Error",
        description: "Your browser doesn't support the required encryption features",
        variant: "destructive"
      });
      return;
    }

    try {
      // Encrypt the file using pattern and passphrase
      const encryptedFile = await FileEncryption.encryptFile(file, pattern, passphrase || '');
      
      // Upload encrypted file via WebSocket
      wsClient.uploadFile({
        username: username || (user.isAnonymous ? 'Anonymous' : user.displayName),
        originalFilename: file.name,
        mimetype: file.type || 'application/octet-stream',
        size: file.size,
        encryptedData: JSON.stringify(encryptedFile)
      });

      toast({
        title: "File Encrypted & Uploaded",
        description: `${file.name} has been securely encrypted and uploaded`
      });

      // Switch to dashboard after upload
      setTimeout(() => {
        setActiveTab('dashboard');
      }, 1000);
    } catch (error) {
      console.error('Error uploading file:', error);
      toast({
        title: "Upload Error",
        description: error instanceof Error ? error.message : "Failed to upload file",
        variant: "destructive"
      });
    }
  };

  const handleDownload = (fileId: string) => {
    // Find the file to get its name
    const file = files.find(f => f.id === fileId);
    if (!file) {
      toast({
        title: "Error",
        description: "File not found",
        variant: "destructive"
      });
      return;
    }

    // Open download dialog to get pattern/passphrase
    setDownloadDialog({
      isOpen: true,
      fileId,
      filename: file.originalFilename
    });
  };

  const handleDownloadWithAuth = async (pattern: number[], passphrase?: string) => {
    try {
      // Set up download handler
      wsClient.setOnFileDownload(async (file) => {
        try {
          // Parse the encrypted file data
          const encryptedFile: EncryptedFile = JSON.parse(file.encryptedData);
          
          // Decrypt the file
          const decryptedFile = await FileEncryption.decryptFile(
            encryptedFile,
            pattern,
            passphrase || '',
            file.originalFilename,
            file.mimetype
          );
          
          // Create blob and download
          const blob = new Blob([decryptedFile.data], { type: decryptedFile.mimetype });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = decryptedFile.originalFilename;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);

          toast({
            title: "Download Complete",
            description: `Successfully decrypted and downloaded ${decryptedFile.originalFilename}`
          });
        } catch (error) {
          console.error('Error decrypting file:', error);
          toast({
            title: "Decryption Failed",
            description: "Invalid pattern/passphrase or corrupted file",
            variant: "destructive"
          });
        }
      });

      // Request the file
      wsClient.downloadFile(downloadDialog.fileId);
    } catch (error) {
      console.error('Error downloading file:', error);
      toast({
        title: "Download Error",
        description: "Failed to download file",
        variant: "destructive"
      });
    }
  };

  const handleDelete = (fileId: string) => {
    if (!user) {
      toast({
        title: "Error",
        description: "Please sign in to delete files",
        variant: "destructive"
      });
      return;
    }

    wsClient.deleteFile(fileId, user.uid);
  };

  // Helper function to convert file to base64
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        // Remove the data:type/subtype;base64, prefix
        const base64 = result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = error => reject(error);
    });
  };

  return (
    <div className={cn("min-h-screen flex flex-col bg-background", className)}>
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <Shield className="w-5 h-5 text-primary-foreground" />
              </div>
              <h1 className="text-xl font-bold">SecureShare</h1>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <AuthButton 
              user={user}
              onSignIn={handleSignIn}
              onSignOut={handleSignOut}
            />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container py-8">
        {!user ? (
          // Landing/Welcome Screen
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <div className="space-y-4">
              <h2 className="text-4xl font-bold tracking-tight">
                Secure File Sharing with Pattern Protection
              </h2>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                Share files securely with client-side encryption using pattern locks or passphrases. 
                Your files are encrypted before upload and only you control the decryption keys.
              </p>
            </div>
            
            <Card className="max-w-md mx-auto">
              <CardHeader>
                <CardTitle>Get Started</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-muted-foreground">
                  Start sharing files securely with anonymous access
                </p>
                <div className="flex flex-col gap-2">
                  <AuthButton 
                    user={user}
                    onSignIn={handleSignIn}
                    onSignOut={handleSignOut}
                    className="justify-center"
                  />
                </div>
              </CardContent>
            </Card>
            
            <div className="grid md:grid-cols-3 gap-6 max-w-3xl mx-auto">
              <Card>
                <CardContent className="p-6 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                    <Shield className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-semibold">Client-Side Encryption</h3>
                  <p className="text-sm text-muted-foreground">
                    Files are encrypted in your browser before upload. We never see your data.
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                    <Upload className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-semibold">Easy Sharing</h3>
                  <p className="text-sm text-muted-foreground">
                    Upload any file type with drag & drop. Share securely with pattern or passphrase.
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                    <List className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-semibold">Real-time Sync</h3>
                  <p className="text-sm text-muted-foreground">
                    See shared files instantly across all devices with real-time updates.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        ) : (
          // Authenticated User Interface
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-2 max-w-md">
              <TabsTrigger value="dashboard" data-testid="tab-dashboard">
                <List className="w-4 h-4 mr-2" />
                Dashboard
              </TabsTrigger>
              <TabsTrigger value="upload" data-testid="tab-upload">
                <Upload className="w-4 h-4 mr-2" />
                Upload
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="dashboard" className="space-y-6">
              <div className="text-center space-y-2">
                <h2 className="text-2xl font-bold">File Dashboard</h2>
                <p className="text-muted-foreground">
                  View and manage all shared files. Download requires pattern/passphrase.
                </p>
              </div>
              
              <FileList
                files={convertedFiles}
                currentUserId={user.uid}
                onDownload={handleDownload}
                onDelete={handleDelete}
                className="max-w-4xl mx-auto"
              />
            </TabsContent>
            
            <TabsContent value="upload" className="space-y-6">
              <div className="text-center space-y-2">
                <h2 className="text-2xl font-bold">Upload File</h2>
                <p className="text-muted-foreground">
                  Encrypt and share files securely with pattern or passphrase protection.
                </p>
              </div>
              
              <UploadForm
                onFileUpload={handleFileUpload}
                className="max-w-2xl mx-auto"
              />
            </TabsContent>
          </Tabs>
        )}
      </main>

      <Footer />

      {/* Download Dialog */}
      <DownloadDialog
        isOpen={downloadDialog.isOpen}
        onClose={() => setDownloadDialog({ isOpen: false, fileId: '', filename: '' })}
        onDownload={handleDownloadWithAuth}
        filename={downloadDialog.filename}
      />
    </div>
  );
}
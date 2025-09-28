import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, Upload, List } from 'lucide-react';
import { cn } from '@/lib/utils';
import AuthButton from './AuthButton';
import { ThemeToggle } from './ThemeToggle';
import Footer from './Footer';
import UploadForm from './UploadForm';
import FileList from './FileList';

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

  // Mock data for demonstration
  const mockFiles = [
    {
      id: '1',
      username: 'Alice Johnson',
      originalFilename: 'presentation.pdf',
      mimetype: 'application/pdf',
      size: 2450000,
      timestamp: new Date(Date.now() - 1000 * 60 * 30),
      ownerUid: 'user1',
      isOwner: user?.uid === 'user1'
    },
    {
      id: '2',
      username: 'Bob Smith',
      originalFilename: 'vacation-photos.zip',
      mimetype: 'application/zip',
      size: 15700000,
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
      ownerUid: 'user2',
      isOwner: user?.uid === 'user2'
    },
    {
      id: '3',
      username: user?.displayName || 'You',
      originalFilename: 'demo-video.mp4',
      mimetype: 'video/mp4',
      size: 45200000,
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24),
      ownerUid: user?.uid || 'user1',
      isOwner: true
    }
  ];

  const handleSignIn = async (method: 'google' | 'anonymous') => {
    console.log(`Signing in with ${method}`);
    
    // Simulate sign in
    if (method === 'google') {
      setUser({
        uid: 'user1',
        displayName: 'John Doe',
        email: 'john.doe@example.com',
        photoURL: undefined,
        isAnonymous: false
      });
    } else {
      setUser({
        uid: 'anon123',
        displayName: '',
        email: undefined,
        photoURL: undefined,
        isAnonymous: true
      });
    }
  };

  const handleSignOut = async () => {
    console.log('Signing out');
    setUser(null);
  };

  const handleFileUpload = (file: File, pattern: number[], passphrase?: string, username?: string) => {
    console.log('File upload:', {
      fileName: file.name,
      fileSize: file.size,
      username,
      pattern,
      hasPassphrase: !!passphrase
    });
    
    // After upload simulation, switch to dashboard
    setTimeout(() => {
      setActiveTab('dashboard');
    }, 3000);
  };

  const handleDownload = (fileId: string) => {
    console.log('Download file:', fileId);
    // Simulate pattern/passphrase prompt for decryption
    alert('In a real app, this would prompt for pattern/passphrase to decrypt the file');
  };

  const handleDelete = (fileId: string) => {
    console.log('Delete file:', fileId);
    // In real app, this would delete from Firebase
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
                  Sign in to start sharing files securely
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
                files={mockFiles}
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
    </div>
  );
}
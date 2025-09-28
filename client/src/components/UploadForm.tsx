import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Upload, File, X, Copy, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import PatternLock from './PatternLock';

interface UploadFormProps {
  onFileUpload?: (file: File, pattern: number[], passphrase?: string, username?: string) => void;
  className?: string;
}

export default function UploadForm({ onFileUpload, className }: UploadFormProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [username, setUsername] = useState('');
  const [passphrase, setPassphrase] = useState('');
  const [pattern, setPattern] = useState<number[]>([]);
  const [authMethod, setAuthMethod] = useState<'pattern' | 'passphrase'>('pattern');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadComplete, setUploadComplete] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      setSelectedFile(files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      setSelectedFile(files[0]);
    }
  };

  const handlePatternComplete = (newPattern: number[]) => {
    setPattern(newPattern);
    console.log('Pattern set:', newPattern);
  };

  const simulateUpload = () => {
    setIsUploading(true);
    setUploadProgress(0);
    
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsUploading(false);
          setUploadComplete(true);
          setDownloadUrl('https://secureshare.app/download/abc123def456');
          return 100;
        }
        return prev + 10;
      });
    }, 200);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedFile) {
      console.log('No file selected');
      return;
    }
    
    if (authMethod === 'pattern' && pattern.length < 4) {
      console.log('Pattern too short');
      return;
    }
    
    if (authMethod === 'passphrase' && !passphrase) {
      console.log('Passphrase required');
      return;
    }
    
    console.log('Uploading file:', {
      file: selectedFile.name,
      username,
      authMethod,
      pattern: authMethod === 'pattern' ? pattern : undefined,
      passphrase: authMethod === 'passphrase' ? passphrase : undefined
    });
    
    if (onFileUpload) {
      onFileUpload(selectedFile, pattern, authMethod === 'passphrase' ? passphrase : undefined, username);
    }
    
    simulateUpload();
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(downloadUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const resetForm = () => {
    setSelectedFile(null);
    setUsername('');
    setPassphrase('');
    setPattern([]);
    setUploadProgress(0);
    setIsUploading(false);
    setUploadComplete(false);
    setDownloadUrl('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  if (uploadComplete) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="text-center text-green-600 dark:text-green-400">
            Upload Complete!
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-center space-y-2">
            <p className="text-sm text-muted-foreground">
              Your file has been encrypted and uploaded successfully.
            </p>
            <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
              <Input 
                value={downloadUrl} 
                readOnly 
                className="flex-1 bg-transparent border-0 focus-visible:ring-0"
                data-testid="download-url"
              />
              <Button 
                size="sm" 
                onClick={copyToClipboard}
                data-testid="button-copy-url"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </Button>
            </div>
          </div>
          <Button 
            onClick={resetForm} 
            variant="outline" 
            className="w-full"
            data-testid="button-upload-another"
          >
            Upload Another File
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Upload & Encrypt File</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* File Upload Area */}
        <div
          className={cn(
            "border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer hover-elevate",
            dragActive ? "border-primary bg-primary/5" : "border-border",
            selectedFile && "border-green-500 bg-green-50 dark:bg-green-950/10"
          )}
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          data-testid="file-drop-zone"
        >
          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileSelect}
            className="hidden"
            data-testid="file-input"
          />
          
          {selectedFile ? (
            <div className="space-y-2">
              <File className="w-12 h-12 mx-auto text-green-600" />
              <p className="font-medium">{selectedFile.name}</p>
              <p className="text-sm text-muted-foreground">
                {formatFileSize(selectedFile.size)}
              </p>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedFile(null);
                }}
                data-testid="button-remove-file"
              >
                <X className="w-4 h-4 mr-1" />
                Remove
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              <Upload className="w-12 h-12 mx-auto text-muted-foreground" />
              <p className="text-lg font-medium">Drop file here or click to browse</p>
              <p className="text-sm text-muted-foreground">
                Supports any file type • Max 100MB
              </p>
            </div>
          )}
        </div>

        {/* Username Input */}
        <div className="space-y-2">
          <Label htmlFor="username">Username (Optional)</Label>
          <Input
            id="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter your username"
            data-testid="input-username"
          />
        </div>

        {/* Authentication Method */}
        <Tabs value={authMethod} onValueChange={(value) => setAuthMethod(value as 'pattern' | 'passphrase')}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="pattern" data-testid="tab-pattern">Pattern Lock</TabsTrigger>
            <TabsTrigger value="passphrase" data-testid="tab-passphrase">Passphrase</TabsTrigger>
          </TabsList>
          
          <TabsContent value="pattern" className="space-y-4">
            <div className="text-center">
              <PatternLock 
                onPatternComplete={handlePatternComplete}
                patternStrength={pattern.length >= 6 ? 'strong' : pattern.length >= 4 ? 'medium' : 'weak'}
              />
              {pattern.length > 0 && (
                <Badge variant="outline" className="mt-2">
                  Pattern: {pattern.length} points
                </Badge>
              )}
            </div>
          </TabsContent>
          
          <TabsContent value="passphrase" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="passphrase">Passphrase</Label>
              <Input
                id="passphrase"
                type="password"
                value={passphrase}
                onChange={(e) => setPassphrase(e.target.value)}
                placeholder="Enter a secure passphrase"
                data-testid="input-passphrase"
              />
              <p className="text-xs text-muted-foreground">
                Use a strong passphrase for better security
              </p>
            </div>
          </TabsContent>
        </Tabs>

        {/* Upload Progress */}
        {isUploading && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Encrypting and uploading...</span>
              <span>{uploadProgress}%</span>
            </div>
            <Progress value={uploadProgress} className="w-full" />
          </div>
        )}

        {/* Submit Button */}
        <Button 
          onClick={handleSubmit}
          disabled={!selectedFile || isUploading || (authMethod === 'pattern' && pattern.length < 4) || (authMethod === 'passphrase' && !passphrase)}
          className="w-full"
          data-testid="button-upload"
        >
          {isUploading ? 'Uploading...' : 'Encrypt & Upload'}
        </Button>
      </CardContent>
    </Card>
  );
}
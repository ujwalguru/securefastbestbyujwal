import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Search, Download, Trash2, FileText, Image, Video, Archive, File } from 'lucide-react';
import { cn } from '@/lib/utils';
import DeleteConfirmModal from '@/components/DeleteConfirmModal';

interface FileData {
  id: string;
  username: string;
  originalFilename: string;
  mimetype: string;
  size: number;
  timestamp: Date;
  ownerUid: string;
  isOwner: boolean;
}

interface FileListProps {
  files?: FileData[];
  currentUserId?: string;
  onDownload?: (fileId: string) => void;
  onDelete?: (fileId: string) => void;
  className?: string;
}

export default function FileList({ 
  files = [], 
  currentUserId = 'user1',
  onDownload,
  onDelete,
  className 
}: FileListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [fileToDelete, setFileToDelete] = useState<FileData | null>(null);

  const filteredFiles = files.filter(file => 
    file.originalFilename.toLowerCase().includes(searchTerm.toLowerCase()) ||
    file.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const sortedFiles = filteredFiles.sort((a, b) => 
    new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  const getFileIcon = (mimetype: string) => {
    if (mimetype.startsWith('image/')) return Image;
    if (mimetype.startsWith('video/')) return Video;
    if (mimetype.includes('pdf') || mimetype.includes('document')) return FileText;
    if (mimetype.includes('zip') || mimetype.includes('rar')) return Archive;
    return File;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatTimestamp = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  };

  const handleDownload = (file: FileData) => {
    console.log('Download triggered for file:', file.id);
    if (onDownload) {
      onDownload(file.id);
    }
  };

  const handleDeleteClick = (file: FileData) => {
    setFileToDelete(file);
    setDeleteModalOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (fileToDelete && onDelete) {
      console.log('Delete confirmed for file:', fileToDelete.id);
      onDelete(fileToDelete.id);
    }
    setDeleteModalOpen(false);
    setFileToDelete(null);
  };

  const getUserInitials = (username: string) => {
    return username.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Shared Files</CardTitle>
          <Badge variant="outline">
            {files.length} file{files.length !== 1 ? 's' : ''}
          </Badge>
        </div>
        
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input
            placeholder="Search files or users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
            data-testid="input-search"
          />
        </div>
      </CardHeader>
      
      <CardContent>
        {sortedFiles.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            {searchTerm ? 'No files match your search' : 'No files shared yet'}
          </div>
        ) : (
          <div className="space-y-2">
            {sortedFiles.map((file) => {
              const FileIcon = getFileIcon(file.mimetype);
              
              return (
                <div
                  key={file.id}
                  className={cn(
                    "flex items-center gap-4 p-4 rounded-lg border transition-all hover-elevate",
                    "animate-in fade-in slide-in-from-left-5 duration-300"
                  )}
                  data-testid={`file-row-${file.id}`}
                >
                  {/* File Icon */}
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <FileIcon className="w-5 h-5 text-primary" />
                    </div>
                  </div>
                  
                  {/* User Avatar */}
                  <div className="flex-shrink-0">
                    <Avatar className="w-8 h-8">
                      <AvatarFallback className="text-xs">
                        {getUserInitials(file.username || 'Anonymous')}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                  
                  {/* File Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium truncate">
                        {file.originalFilename}
                      </p>
                      {file.isOwner && (
                        <Badge variant="secondary" className="text-xs">
                          Owner
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span>{file.username || 'Anonymous'}</span>
                      <span>•</span>
                      <span>{formatFileSize(file.size)}</span>
                      <span>•</span>
                      <span>{formatTimestamp(file.timestamp)}</span>
                    </div>
                  </div>
                  
                  {/* File Type Badge */}
                  <div className="flex-shrink-0">
                    <Badge variant="outline" className="text-xs">
                      {file.mimetype.split('/')[0]}
                    </Badge>
                  </div>
                  
                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDownload(file)}
                      data-testid={`button-download-${file.id}`}
                    >
                      <Download className="w-4 h-4" />
                    </Button>
                    
                    {file.isOwner && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDeleteClick(file)}
                        className="text-destructive hover:text-destructive"
                        data-testid={`button-delete-${file.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
      
      <DeleteConfirmModal
        open={deleteModalOpen}
        onOpenChange={setDeleteModalOpen}
        onConfirm={handleDeleteConfirm}
        fileName={fileToDelete?.originalFilename || ''}
      />
    </Card>
  );
}
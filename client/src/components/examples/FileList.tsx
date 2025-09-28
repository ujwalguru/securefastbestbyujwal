import FileList from '../FileList';

// Mock data for demonstration
const mockFiles = [
  {
    id: '1',
    username: 'Alice Johnson',
    originalFilename: 'presentation.pdf',
    mimetype: 'application/pdf',
    size: 2450000,
    timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
    ownerUid: 'user1',
    isOwner: true
  },
  {
    id: '2',
    username: 'Bob Smith',
    originalFilename: 'vacation-photos.zip',
    mimetype: 'application/zip',
    size: 15700000,
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
    ownerUid: 'user2',
    isOwner: false
  },
  {
    id: '3',
    username: 'Carol Davis',
    originalFilename: 'demo-video.mp4',
    mimetype: 'video/mp4',
    size: 45200000,
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
    ownerUid: 'user3',
    isOwner: false
  },
  {
    id: '4',
    username: 'You',
    originalFilename: 'document.docx',
    mimetype: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    size: 890000,
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3), // 3 days ago
    ownerUid: 'user1',
    isOwner: true
  }
];

export default function FileListExample() {
  const handleDownload = (fileId: string) => {
    console.log('Download file:', fileId);
  };

  const handleDelete = (fileId: string) => {
    console.log('Delete file:', fileId);
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <FileList 
        files={mockFiles}
        currentUserId="user1"
        onDownload={handleDownload}
        onDelete={handleDelete}
      />
    </div>
  );
}
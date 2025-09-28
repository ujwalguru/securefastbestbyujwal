import UploadForm from '../UploadForm';

export default function UploadFormExample() {
  const handleFileUpload = (file: File, pattern: number[], passphrase?: string, username?: string) => {
    console.log('File upload triggered:', {
      fileName: file.name,
      fileSize: file.size,
      username,
      pattern,
      hasPassphrase: !!passphrase
    });
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <UploadForm onFileUpload={handleFileUpload} />
    </div>
  );
}
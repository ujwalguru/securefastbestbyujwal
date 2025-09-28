import DeleteConfirmModal from '../DeleteConfirmModal';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

export default function DeleteConfirmModalExample() {
  const [open, setOpen] = useState(false);

  const handleConfirm = () => {
    console.log('Delete confirmed!');
    setOpen(false);
  };

  return (
    <div className="p-8 text-center space-y-4">
      <h3 className="text-lg font-semibold">Delete Confirmation Modal</h3>
      <p className="text-muted-foreground">Click the button to test the modal</p>
      
      <Button onClick={() => setOpen(true)} variant="destructive">
        Delete File
      </Button>
      
      <DeleteConfirmModal
        open={open}
        onOpenChange={setOpen}
        onConfirm={handleConfirm}
        fileName="important-document.pdf"
      />
    </div>
  );
}
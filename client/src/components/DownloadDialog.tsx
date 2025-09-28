import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Shield, Download, X } from 'lucide-react';
import PatternLock from './PatternLock';
import { cn } from '@/lib/utils';

interface DownloadDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onDownload: (pattern: number[], passphrase?: string) => void;
  filename: string;
  className?: string;
}

type AuthMethod = 'pattern' | 'passphrase' | 'both';

export default function DownloadDialog({ 
  isOpen, 
  onClose, 
  onDownload, 
  filename,
  className 
}: DownloadDialogProps) {
  const [authMethod, setAuthMethod] = useState<AuthMethod>('pattern');
  const [pattern, setPattern] = useState<number[]>([]);
  const [passphrase, setPassphrase] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleDownload = async () => {
    if (authMethod === 'pattern' && pattern.length === 0) {
      return;
    }
    
    if (authMethod === 'passphrase' && !passphrase.trim()) {
      return;
    }
    
    if (authMethod === 'both' && (pattern.length === 0 || !passphrase.trim())) {
      return;
    }

    setIsProcessing(true);
    try {
      await onDownload(pattern, authMethod === 'passphrase' ? passphrase : authMethod === 'both' ? passphrase : '');
      onClose();
    } catch (error) {
      console.error('Download failed:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleClose = () => {
    setPattern([]);
    setPassphrase('');
    setIsProcessing(false);
    onClose();
  };

  const isValid = () => {
    switch (authMethod) {
      case 'pattern':
        return pattern.length > 0;
      case 'passphrase':
        return passphrase.trim().length > 0;
      case 'both':
        return pattern.length > 0 && passphrase.trim().length > 0;
      default:
        return false;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className={cn("sm:max-w-md", className)}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            Decrypt & Download File
          </DialogTitle>
          <DialogDescription>
            Enter the pattern and/or passphrase used to encrypt "{filename}"
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Authentication Method Selection */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Authentication Method</Label>
            <div className="grid grid-cols-3 gap-2">
              <Button
                type="button"
                variant={authMethod === 'pattern' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setAuthMethod('pattern')}
                data-testid="button-auth-pattern"
                className="text-xs"
              >
                Pattern Only
              </Button>
              <Button
                type="button"
                variant={authMethod === 'passphrase' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setAuthMethod('passphrase')}
                data-testid="button-auth-passphrase"
                className="text-xs"
              >
                Passphrase Only
              </Button>
              <Button
                type="button"
                variant={authMethod === 'both' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setAuthMethod('both')}
                data-testid="button-auth-both"
                className="text-xs"
              >
                Both
              </Button>
            </div>
          </div>

          {/* Pattern Lock */}
          {(authMethod === 'pattern' || authMethod === 'both') && (
            <div className="space-y-3">
              <Label className="text-sm font-medium">Draw Pattern</Label>
              <div className="flex justify-center">
                <PatternLock
                  onPatternChange={setPattern}
                  size="sm"
                  data-testid="pattern-lock-download"
                />
              </div>
              {pattern.length > 0 && (
                <p className="text-xs text-muted-foreground text-center">
                  Pattern set with {pattern.length} points
                </p>
              )}
            </div>
          )}

          {/* Passphrase Input */}
          {(authMethod === 'passphrase' || authMethod === 'both') && (
            <div className="space-y-3">
              <Label htmlFor="download-passphrase" className="text-sm font-medium">
                Passphrase
              </Label>
              <Input
                id="download-passphrase"
                type="password"
                value={passphrase}
                onChange={(e) => setPassphrase(e.target.value)}
                placeholder="Enter passphrase..."
                data-testid="input-download-passphrase"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && isValid() && !isProcessing) {
                    handleDownload();
                  }
                }}
              />
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              className="flex-1"
              data-testid="button-cancel-download"
              disabled={isProcessing}
            >
              <X className="w-4 h-4 mr-2" />
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleDownload}
              disabled={!isValid() || isProcessing}
              className="flex-1"
              data-testid="button-decrypt-download"
            >
              <Download className="w-4 h-4 mr-2" />
              {isProcessing ? 'Decrypting...' : 'Decrypt & Download'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
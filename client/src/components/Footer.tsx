import { cn } from '@/lib/utils';

interface FooterProps {
  className?: string;
}

export default function Footer({ className }: FooterProps) {
  return (
    <footer className={cn(
      "border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60",
      className
    )}>
      <div className="container flex h-14 items-center justify-center">
        <p className="text-sm text-muted-foreground">
          Made by{' '}
          <span className="font-medium text-primary">
            Ujwal Guru
          </span>
        </p>
      </div>
    </footer>
  );
}
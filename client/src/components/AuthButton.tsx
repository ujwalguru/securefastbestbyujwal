import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LogIn, LogOut, User, UserPlus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface User {
  uid: string;
  displayName: string;
  email?: string;
  photoURL?: string;
  isAnonymous: boolean;
}

interface AuthButtonProps {
  user?: User | null;
  onSignIn?: (method: 'google' | 'anonymous') => void;
  onSignOut?: () => void;
  className?: string;
}

export default function AuthButton({ 
  user, 
  onSignIn, 
  onSignOut, 
  className 
}: AuthButtonProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleSignIn = async (method: 'google' | 'anonymous') => {
    setIsLoading(true);
    console.log(`Signing in with ${method}`);
    
    if (onSignIn) {
      await onSignIn(method);
    }
    
    setIsLoading(false);
  };

  const handleSignOut = async () => {
    setIsLoading(true);
    console.log('Signing out');
    
    if (onSignOut) {
      await onSignOut();
    }
    
    setIsLoading(false);
  };

  const getUserDisplayName = () => {
    if (!user) return '';
    if (user.isAnonymous) return 'Anonymous User';
    return user.displayName || user.email || 'User';
  };

  const getUserInitials = () => {
    if (!user) return '';
    if (user.isAnonymous) return 'AU';
    const name = user.displayName || user.email || 'User';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  if (!user) {
    return (
      <div className={cn("flex items-center gap-2", className)}>
        <Button
          onClick={() => handleSignIn('google')}
          disabled={isLoading}
          data-testid="button-signin-google"
        >
          <LogIn className="w-4 h-4 mr-2" />
          Sign in with Google
        </Button>
        
        <Button
          variant="outline"
          onClick={() => handleSignIn('anonymous')}
          disabled={isLoading}
          data-testid="button-signin-anonymous"
        >
          <UserPlus className="w-4 h-4 mr-2" />
          Continue as Guest
        </Button>
      </div>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className={cn("flex items-center gap-2 px-2", className)} data-testid="button-user-menu">
          <Avatar className="w-8 h-8">
            <AvatarImage src={user.photoURL} />
            <AvatarFallback className="text-xs">
              {getUserInitials()}
            </AvatarFallback>
          </Avatar>
          <span className="hidden md:inline text-sm">
            {getUserDisplayName()}
          </span>
        </Button>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium">{getUserDisplayName()}</p>
            {user.email && (
              <p className="text-xs text-muted-foreground">{user.email}</p>
            )}
            {user.isAnonymous && (
              <p className="text-xs text-muted-foreground">Guest account</p>
            )}
          </div>
        </DropdownMenuLabel>
        
        <DropdownMenuSeparator />
        
        <DropdownMenuItem data-testid="menu-profile">
          <User className="w-4 h-4 mr-2" />
          Profile
        </DropdownMenuItem>
        
        <DropdownMenuSeparator />
        
        <DropdownMenuItem
          onClick={handleSignOut}
          disabled={isLoading}
          data-testid="menu-signout"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
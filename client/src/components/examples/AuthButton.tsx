import AuthButton from '../AuthButton';
import { useState } from 'react';

// Mock user data for demonstration
const mockUser = {
  uid: 'user123',
  displayName: 'John Doe',
  email: 'john.doe@example.com',
  photoURL: undefined,
  isAnonymous: false
};

const mockAnonymousUser = {
  uid: 'anon123',
  displayName: '',
  email: undefined,
  photoURL: undefined,
  isAnonymous: true
};

interface User {
  uid: string;
  displayName: string;
  email?: string;
  photoURL?: string;
  isAnonymous: boolean;
}

export default function AuthButtonExample() {
  const [user, setUser] = useState<User | null>(null);

  const handleSignIn = (method: 'google' | 'anonymous') => {
    console.log(`Signing in with ${method}`);
    if (method === 'google') {
      setUser(mockUser);
    } else {
      setUser(mockAnonymousUser);
    }
  };

  const handleSignOut = () => {
    console.log('Signing out');
    setUser(null);
  };

  return (
    <div className="p-8 space-y-8">
      <div className="text-center space-y-4">
        <h3 className="text-lg font-semibold">Authentication Component</h3>
        <p className="text-muted-foreground">Test sign in and sign out functionality</p>
      </div>
      
      <div className="flex justify-center">
        <AuthButton
          user={user}
          onSignIn={handleSignIn}
          onSignOut={handleSignOut}
        />
      </div>
      
      <div className="text-center text-sm text-muted-foreground">
        Current state: {user ? (user.isAnonymous ? 'Anonymous user' : 'Signed in') : 'Not signed in'}
      </div>
    </div>
  );
}
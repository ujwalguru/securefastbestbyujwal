import { ThemeToggle } from '../ThemeToggle';
import { ThemeProvider } from 'next-themes';

export default function ThemeToggleExample() {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <div className="p-8 space-y-4 text-center">
        <h3 className="text-lg font-semibold">Theme Toggle Component</h3>
        <p className="text-muted-foreground">Click to switch between light and dark themes</p>
        <div className="flex justify-center">
          <ThemeToggle />
        </div>
      </div>
    </ThemeProvider>
  );
}
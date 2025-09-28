import Layout from '../Layout';
import { ThemeProvider } from 'next-themes';

export default function LayoutExample() {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <Layout />
    </ThemeProvider>
  );
}
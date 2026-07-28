// app/layout.jsx
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '@/components/providers/AuthProvider';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import '@/styles/globals.css';

export const metadata = {
  title: 'DevOps Snippets — Code & Command Library',
  description:
    'Store and organize your DevOps code, commands, and configurations in one place.',
  keywords: 'DevOps, Docker, Kubernetes, Linux, CI/CD, commands, snippets',
  icons: {
    icon: { url: '/icon.svg', type: 'image/svg+xml' },
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        <ThemeProvider>
          <AuthProvider>
            {children}
            <Toaster
              position="bottom-right"
              toastOptions={{
                duration: 3000,
                style: {
                  background: 'var(--bg-secondary)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border)',
                  borderRadius: '10px',
                  fontSize: '14px',
                },
                success: {
                  iconTheme: { primary: '#3fb950', secondary: '#fff' },
                },
                error: {
                  iconTheme: { primary: '#ff7b72', secondary: '#fff' },
                },
              }}
            />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

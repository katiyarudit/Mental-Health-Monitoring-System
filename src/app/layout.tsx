import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'MindSafe — Mental Health Monitoring System',
  description:
    'AI-powered dynamic mental health monitoring system supporting victims through legal proceedings.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="h-full">{children}</body>
    </html>
  );
}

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
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Noto+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap"
        />
      </head>
      <body className="h-full font-sans antialiased bg-surface text-[#0A1628]">{children}</body>
    </html>
  );
}

import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'MindSafe — mental health support for survivors',
  description:
    'Daily stress check-ins, calming tools and fast counsellor support for survivors going through legal proceedings.',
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
          href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400..700;1,9..144,400..600&family=Figtree:wght@400;500;600;700;800&family=Noto+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap"
        />
      </head>
      <body className="h-full font-sans antialiased bg-surface text-ink">{children}</body>
    </html>
  );
}

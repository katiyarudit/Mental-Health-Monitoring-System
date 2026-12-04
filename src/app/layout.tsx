import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, Noto_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const notoSans = Noto_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-noto-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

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
    <html
      lang="en"
      className={`h-full ${plusJakarta.variable} ${notoSans.variable} ${jetbrainsMono.variable}`}
    >
      <body className="h-full font-sans antialiased bg-surface text-[#0A1628]">{children}</body>
    </html>
  );
}

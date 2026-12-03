import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './(public)/globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Remote Job Board',
  description: 'Find verified remote jobs from approved sources',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} min-h-screen bg-gray-50 flex flex-col`}>
        {children}
      </body>
    </html>
  );
}
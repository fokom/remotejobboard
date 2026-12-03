import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import '../(public)/globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Admin Sign In - Remote Job Board',
  description: 'Sign in to the admin panel',
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={`${inter.className} min-h-screen bg-gray-50 flex flex-col`}>
      {children}
    </div>
  );
}
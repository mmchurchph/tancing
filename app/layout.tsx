import type { Metadata } from 'next';
import { Poppins } from 'next/font/google';

import '@/styles/globals.scss';
import styles from '@/styles/layout.module.scss';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
});

export const metadata: Metadata = {
  title: 'TANCING',
  description: 'Admin dashboard for Constantina',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${poppins.className} ${styles.app}`}>{children}</body>
    </html>
  );
}

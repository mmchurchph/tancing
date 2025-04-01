import type { Metadata } from 'next';
import { Poppins } from 'next/font/google';

import { ClerkProvider } from '@clerk/nextjs';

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
    <ClerkProvider>
      <html lang="en">
        <body className={`${poppins.className} ${styles.app}`}>
          <main>{children}</main>
        </body>
      </html>
    </ClerkProvider>
  );
}

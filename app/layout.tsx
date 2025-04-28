import type { Metadata } from 'next';
import { Poppins } from 'next/font/google';

import {
  ClerkProvider,
  SignedIn,
  SignedOut,
  SignInButton,
} from '@clerk/nextjs';

import { Footer } from '@/components/Footer';
import { Header } from './components/Header';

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

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className={`${poppins.className} ${styles.app}`}>
          <Header />
          <main>
            <SignedOut>
              <SignInButton />
            </SignedOut>
            <SignedIn>{children}</SignedIn>
          </main>
          <Footer />
        </body>
      </html>
    </ClerkProvider>
  );
}

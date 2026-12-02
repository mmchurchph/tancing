import type { Metadata } from 'next';
import { Poppins } from 'next/font/google';

import { ClerkProvider } from '@clerk/nextjs';
import { auth } from '@clerk/nextjs/server';

import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import '@/styles/globals.scss';
import styles from '@/styles/layout.module.scss';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
});

/** The app's title and description. */
export const metadata: Metadata = {
  title: 'TANCING',
  description: 'Admin dashboard for Constantina',
};

/**
 * Wraps every page with Clerk and the header and footer. Only signed-in users
 * see the page itself.
 */
export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { userId } = await auth();

  return (
    <ClerkProvider>
      <html lang="en">
        <body className={`${poppins.className} ${styles.app}`}>
          <Header />
          <main>
            {!userId && (
              <>
                <h1 className={styles.title}>Welcome!</h1>
                <p className={styles.description}>Please sign in.</p>
              </>
            )}
            {userId && children}
          </main>
          <Footer />
        </body>
      </html>
    </ClerkProvider>
  );
}

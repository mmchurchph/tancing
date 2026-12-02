'use client';

import Link from 'next/link';

import { SignInButton, UserButton, useUser } from '@clerk/nextjs';

import styles from './Header.module.scss';

/**
 * The app header, with the signed-in user's email and account menu, or a
 * sign-in button.
 */
export const Header = () => {
  const { isLoaded, user } = useUser();

  if (!isLoaded) return <div>Loading...</div>;

  const email = user?.primaryEmailAddress?.emailAddress;

  return (
    <header className={styles.header}>
      <h1>
        <Link href="/">TANCING</Link>
      </h1>
      {!user && (
        <div className={styles.user}>
          <SignInButton />
        </div>
      )}
      {user && (
        <div className={styles.user}>
          {email && <p>{email}</p>}
          <UserButton />
        </div>
      )}
    </header>
  );
};

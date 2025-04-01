'use client';

import {
  SignInButton,
  SignedIn,
  SignedOut,
  UserButton,
  useUser,
} from '@clerk/nextjs';

import styles from '@/styles/page.module.scss';

const Home = () => {
  const { isLoaded, user } = useUser();
  const email = user?.primaryEmailAddress?.emailAddress;

  if (!isLoaded) return <div>Loading...</div>;

  return (
    <div className={styles.page}>
      <h1>TANCING</h1>
      <SignedOut>
        <SignInButton />
      </SignedOut>
      <SignedIn>
        <div className={styles.user}>
          {email && <p>{email}</p>}
          <UserButton />
        </div>
      </SignedIn>
    </div>
  );
};

export default Home;

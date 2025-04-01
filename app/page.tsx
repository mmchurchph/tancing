import { SignInButton, SignedIn, SignedOut, UserButton } from '@clerk/nextjs';

import styles from '@/styles/page.module.scss';

const Home = () => {
  return (
    <div className={styles.page}>
      <h1>TANCING</h1>
      <SignedOut>
        <SignInButton />
      </SignedOut>
      <SignedIn>
        <h2>Welcome!</h2>
        <UserButton />
      </SignedIn>
    </div>
  );
};

export default Home;

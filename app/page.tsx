'use client';

import Link from 'next/link';
import styles from '@/styles/page.module.scss';

const Home = () => {
  return (
    <div className={styles.launchpad}>
      <h1>Select One</h1>
      <div className={styles.links}>
        <Link className={styles.link} href="/requests">
          Pending Requests
        </Link>
        <Link className={styles.link} href="/admins">
          Admin Management
        </Link>
        <Link className={styles.link} href="/priests">
          Priest Management
        </Link>
      </div>
    </div>
  );
};

export default Home;

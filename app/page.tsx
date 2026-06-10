import Link from 'next/link';

import styles from '@/styles/page.module.scss';

const Home = () => {
  return (
    <div className={styles.launchpad}>
      <h1>Select One</h1>
      <div className={styles.links}>
        <Link className={styles.link} href="/requests">
          Requests
        </Link>
        <Link className={styles.link} href="/admins">
          Administrators
        </Link>
        <Link className={styles.link} href="/officiants">
          Officiants
        </Link>
        <Link className={styles.link} href="/settings">
          Settings
        </Link>
        <Link className={styles.link} href="/audits">
          Audit Logs
        </Link>
      </div>
    </div>
  );
};

export default Home;

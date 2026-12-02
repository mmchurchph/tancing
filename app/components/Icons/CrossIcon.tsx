import styles from './Icons.module.scss';

/** A cross icon, marking the church minister. */
export const CrossIcon = () => {
  return (
    <svg
      className={styles.icon}
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true">
      <path d="M12 2v20" />
      <path d="M6 8h12" />
    </svg>
  );
};

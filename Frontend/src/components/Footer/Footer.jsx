import styles from './Footer.module.css';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className={styles.footerContainer}>
      <p className={styles.footerLine}>
        <span className={styles.muted}>© {currentYear} KodraX</span>
        <span className={styles.divider}>•</span>
        <span className={styles.muted}>All rights reserved</span>
        <span className={styles.divider}>•</span>
        <span>
          Made with <span className={styles.heart}>♡</span> by{' '}
          <a
            href="https://www.pardeep-shyoran.me"
            target="_blank"
            rel="noreferrer"
            className={styles.link}
          >
            Pardeep Shyoran
          </a>
        </span>
      </p>
    </footer>
  );
};

export default Footer;
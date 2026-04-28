import styles from "./AuthStatusLoader.module.css"

const AuthStatusLoader = () => {
  return (
    <div className={styles.loaderScreen} role="status" aria-live="polite">
      <div className={styles.card}>
        <span className={styles.spinner} aria-hidden="true" />
        <p className={styles.title}>Verifying your session</p>
        <p className={styles.subtitle}>Checking if you are logged in...</p>
      </div>
    </div>
  )
}

export default AuthStatusLoader

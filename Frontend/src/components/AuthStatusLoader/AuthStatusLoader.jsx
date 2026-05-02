import styles from "./AuthStatusLoader.module.css"

const AuthStatusLoader = () => {
  return (
    <div className={styles.loaderScreen} role="status" aria-live="polite">
      <div className={styles.card}>
        <div className={styles.logoContainer} aria-hidden="true">
          <svg
            className={styles.kodraLogo}
            viewBox="0 0 350 350"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="kodraGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" style={{ stopColor: '#FFA500', stopOpacity: 1 }} />
                <stop offset="100%" style={{ stopColor: '#D68910', stopOpacity: 1 }} />
              </linearGradient>
              <filter id="glow">
                <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                <feMerge>
                  <feMergeNode in="coloredBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Left Checkmark - Filled shapes */}
            <g className={styles.checkmarkGroup}>
              {/* Short part of checkmark */}
              <polygon
                points="70,140 110,180 130,160 90,120"
                fill="url(#kodraGradient)"
                className={styles.checkmarkPart1}
              />
              {/* Long part of checkmark */}
              <polygon
                points="110,180 200,80 220,100 130,200"
                fill="url(#kodraGradient)"
                className={styles.checkmarkPart2}
              />
            </g>

            {/* Right X - First diagonal line */}
            <g className={styles.xGroup1}>
              <path
                d="M 200 80 L 300 260"
                stroke="url(#kodraGradient)"
                strokeWidth="32"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={styles.xLine1}
              />
            </g>

            {/* Right X - Second diagonal line */}
            <g className={styles.xGroup2}>
              <path
                d="M 300 80 L 200 260"
                stroke="url(#kodraGradient)"
                strokeWidth="32"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={styles.xLine2}
              />
            </g>

            {/* Background rotation indicator */}
            <g className={styles.rotationGroup} opacity="0.08">
              <circle
                cx="175"
                cy="175"
                r="130"
                fill="none"
                stroke="url(#kodraGradient)"
                strokeWidth="3"
              />
            </g>
          </svg>
        </div>
        <p className={styles.title}>Verifying your session</p>
        <p className={styles.subtitle}>Checking if you are logged in...</p>
      </div>
    </div>
  )
}

export default AuthStatusLoader

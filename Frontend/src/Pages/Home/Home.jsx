import { Link } from "react-router-dom";
import Footer from "../../components/Footer/Footer";
import styles from "./Home.module.css";

const Home = () => {
  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <img className={styles.logo} src="/app-icon6.png" alt="KodraX logo" />

        <p className={styles.badge}>Real-time Collaborative Coding</p>

        <h1 className={styles.heading}>Code together, faster.</h1>

        <p className={styles.subHeading}>
          KodraX helps teams join shared editor rooms and solve problems side by side with a clean,
          focused workflow.
        </p>

        <div className={styles.ctaRow}>
          <Link to="/login" className={styles.primaryButton}>
            Get Started
          </Link>
          <Link to="/room" className={styles.secondaryButton}>
            Join Room
          </Link>
        </div>

        <div className={styles.highlights}>
          <article className={styles.card}>
            <h3>Live Collaboration</h3>
            <p>Work with teammates in the same room with instant updates.</p>
          </article>
          <article className={styles.card}>
            <h3>Room-Based Flow</h3>
            <p>Create or join a room quickly and jump straight into coding.</p>
          </article>
          <article className={styles.card}>
            <h3>Minimal Distraction</h3>
            <p>Stay focused with a clean interface designed for problem-solving.</p>
          </article>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Home;
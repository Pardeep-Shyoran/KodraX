import { Link } from "react-router-dom";
import Footer from "../../components/Footer/Footer";
import UserProfileHeader from "../../components/UserProfileHeader/UserProfileHeader";
import styles from "./Home.module.css";

const Home = () => {
  return (
    <div className={styles.page}>
      <UserProfileHeader />

      <section className={styles.hero}>
        <div className={styles.guestWrap}>
          <div className={styles.heroTop}>
            <img className={styles.logo} src="/app-icon6.png" alt="KodraX logo" />

            <p className={styles.badge}>Real-time Collaborative Code Editor</p>

            <h1 className={styles.heading}>Code together, faster.</h1>

            <p className={styles.subHeading}>
              KodraX helps teams join shared editor rooms and solve problems side by side with a clean,
              focused workflow.
            </p>

            <div className={styles.ctaRow}>
              <Link to="/login" className={styles.primaryButton}>
                Get Started
              </Link>
              <Link to="/register" className={styles.secondaryButton}>
                Create Account
              </Link>
            </div>
          </div>

          <section className={styles.statsGrid}>
            <article className={styles.statCard}>
              <h3>99.9%</h3>
              <p>Room availability for uninterrupted pair and group coding.</p>
            </article>
            <article className={styles.statCard}>
              <h3>8+</h3>
              <p>Languages supported for interview prep and daily practice.</p>
            </article>
            <article className={styles.statCard}>
              <h3>24/7</h3>
              <p>Anytime access for global teams in different time zones.</p>
            </article>
          </section>

          <section className={styles.sectionBlock}>
            <div className={styles.sectionHeader}>
              <p className={styles.sectionTag}>Why KodraX</p>
              <h2>Everything you need to stay in flow</h2>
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
                <h3>Code Execution</h3>
                <p>Run your code quickly and view output in a focused interface.</p>
              </article>
              <article className={styles.card}>
                <h3>Multiple Languages</h3>
                <p>Switch between supported languages and keep momentum while solving.</p>
              </article>
              <article className={styles.card}>
                <h3>Session Continuity</h3>
                <p>Rejoin active rooms and pick up where your team left off.</p>
              </article>
              <article className={styles.card}>
                <h3>Focused Interface</h3>
                <p>Minimal distractions so you can spend more time building ideas.</p>
              </article>
            </div>
          </section>

          <section className={styles.sectionBlock}>
            <div className={styles.sectionHeader}>
              <p className={styles.sectionTag}>How It Works</p>
              <h2>Three simple steps to start coding with your team</h2>
            </div>
            <div className={styles.stepGrid}>
              <article className={styles.stepCard}>
                <span>01</span>
                <h3>Create or Join</h3>
                <p>Open a room in seconds and invite your peers with one code.</p>
              </article>
              <article className={styles.stepCard}>
                <span>02</span>
                <h3>Write Together</h3>
                <p>Watch edits sync live so everyone can contribute without delay.</p>
              </article>
              <article className={styles.stepCard}>
                <span>03</span>
                <h3>Run and Review</h3>
                <p>Execute snippets, inspect output, and discuss solutions instantly.</p>
              </article>
            </div>
          </section>

          <section className={styles.sectionBlock}>
            <div className={styles.sectionHeader}>
              <p className={styles.sectionTag}>Trusted By Learners</p>
              <h2>Built for classes, interview prep, and remote teams</h2>
            </div>
            <div className={styles.testimonialGrid}>
              <article className={styles.testimonialCard}>
                <p>
                  "KodraX helped our study group solve twice as many questions per week because we could code and
                  review together in one place."
                </p>
                <h4>Aryan, Final Year CS Student</h4>
              </article>
              <article className={styles.testimonialCard}>
                <p>
                  "We use it for mock interviews every weekend. The room flow is fast, and nobody has setup
                  issues anymore."
                </p>
                <h4>Naina, Interview Mentor</h4>
              </article>
              <article className={styles.testimonialCard}>
                <p>
                  "As a remote dev team, this became our quick sandbox for debugging ideas before opening formal
                  PRs."
                </p>
                <h4>Rahul, Full Stack Developer</h4>
              </article>
            </div>
          </section>

          <section className={styles.sectionBlock}>
            <div className={styles.sectionHeader}>
              <p className={styles.sectionTag}>FAQ</p>
              <h2>Common questions before you begin</h2>
            </div>
            <div className={styles.faqList}>
              <article className={styles.faqItem}>
                <h3>Do I need to install anything?</h3>
                <p>No. Just sign in, create a room, and start coding directly in your browser.</p>
              </article>
              <article className={styles.faqItem}>
                <h3>Can I use KodraX for interview practice?</h3>
                <p>Yes, it is perfect for collaborative problem solving and mock interview sessions.</p>
              </article>
              <article className={styles.faqItem}>
                <h3>Is it useful for classroom groups?</h3>
                <p>Absolutely. Students can pair in shared rooms and faculty can review approaches live.</p>
              </article>
            </div>
          </section>

          <section className={styles.bottomCta}>
            <h2>Start your next coding session in less than a minute</h2>
            <p>Create your account and bring your team into one shared editor room.</p>
            <div className={styles.ctaRow}>
              <Link to="/register" className={styles.primaryButton}>
                Create Free Account
              </Link>
              <Link to="/login" className={styles.secondaryButton}>
                I Already Have an Account
              </Link>
            </div>
          </section>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Home;
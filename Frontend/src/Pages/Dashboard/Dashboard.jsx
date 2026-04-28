import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Footer from "../../components/Footer/Footer";
import UserProfileHeader from "../../components/UserProfileHeader/UserProfileHeader";
import { getMe, getMyRooms } from "../../api/codeConfig";
import styles from "./Dashboard.module.css";

const Dashboard = () => {
  const [username, setUsername] = useState("Coder");
  const [rooms, setRooms] = useState([]);
  const [isLoadingRooms, setIsLoadingRooms] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const loadDashboardData = async () => {
      try {
        const [meResponse, roomsResponse] = await Promise.all([getMe(), getMyRooms()]);

        if (!isMounted) {
          return;
        }

        const resolvedUsername = meResponse?.user?.username || "Coder";
        setUsername(resolvedUsername);
        setRooms(Array.isArray(roomsResponse?.rooms) ? roomsResponse.rooms : []);
      } catch {
        if (!isMounted) {
          return;
        }

        setUsername("Coder");
        setRooms([]);
      } finally {
        if (isMounted) {
          setIsLoadingRooms(false);
        }
      }
    };

    loadDashboardData();

    return () => {
      isMounted = false;
    };
  }, []);

  const formatDate = (value) => {
    if (!value) {
      return "-";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "-";
    }

    return date.toLocaleDateString();
  };

  return (
    <div className={styles.page}>
      <UserProfileHeader />

      <section className={styles.hero}>
        <div className={styles.loggedInWrap}>
          <img className={styles.logo} src="/app-icon6.png" alt="KodraX logo" />

          <p className={styles.badge}>Real-time Collaborative Code Editor</p>

          <p className={styles.badge}>Welcome back</p>

          <h1 className={styles.heading}>Hi {username}, ready to code?</h1>

          <p className={styles.subHeading}>
            Continue your collaborative session with a clean workspace.
          </p>

          <div className={styles.ctaRow}>
            <Link to="/room/join" className={styles.primaryButton}>
              Join Room
            </Link>
            <Link to="/room/new" className={styles.secondaryButton}>
              Create Room
            </Link>
          </div>
        </div>
      </section>

      <section className={styles.roomsSection}>
        <div className={styles.roomsHeader}>
          <h2>Your Created Rooms</h2>
          <p>{isLoadingRooms ? "Loading..." : `${rooms.length} room(s)`}</p>
        </div>

        {isLoadingRooms ? (
          <div className={styles.roomsLoader} role="status" aria-live="polite">
            <span className={styles.roomsSpinner} aria-hidden="true" />
            <p className={styles.roomsLoaderTitle}>Loading your rooms</p>
            <p className={styles.roomsLoaderSubTitle}>Please wait while we fetch your workspace list...</p>
          </div>
        ) : rooms.length === 0 ? (
          <p className={styles.infoText}>You have not created any rooms yet.</p>
        ) : (
          <div className={styles.roomsGrid}>
            {rooms.map((room) => (
              <article key={room.roomId} className={styles.roomCard}>
                <h3>{room.roomName || "Untitled Room"}</h3>
                <p>
                  <span>Room ID:</span> {room.roomId}
                </p>
                <p>
                  <span>Language:</span> {room.language || "javascript"}
                </p>
                <p>
                  <span>Created:</span> {formatDate(room.createdAt)}
                </p>

                <Link
                  to={`/editor/${room.roomId}`}
                  state={{
                    username,
                    roomId: room.roomId,
                    roomName: room.roomName || "",
                  }}
                  className={styles.openRoomButton}
                >
                  Open Room
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>

      <Footer />
    </div>
  );
};

export default Dashboard;

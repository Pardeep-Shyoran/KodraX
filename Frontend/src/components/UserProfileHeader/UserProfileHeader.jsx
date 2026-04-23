import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { clearAuthSession, getMe, logoutUser, verifyUserSession } from "../../api/codeConfig";
import styles from "./UserProfileHeader.module.css";

const UserProfileHeader = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadUser = async () => {
      try {
        const hasValidSession = await verifyUserSession();

        if (!isMounted) {
          return;
        }

        if (!hasValidSession) {
          setIsAuthenticated(false);
          setUsername("");
          return;
        }

        const response = await getMe();

        if (!isMounted) {
          return;
        }

        setIsAuthenticated(true);
        setUsername(response?.user?.username || "User");
      } catch {
        if (!isMounted) {
          return;
        }
        setIsAuthenticated(false);
        setUsername("");
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadUser();

    return () => {
      isMounted = false;
    };
  }, []);

  const initials = useMemo(() => {
    if (!username) {
      return "U";
    }

    return username.trim().charAt(0).toUpperCase();
  }, [username]);

  const logoutHandler = async () => {
    try {
      setIsLoggingOut(true);
      await logoutUser();
      clearAuthSession();
      toast.success("Logged out successfully");
      navigate("/login", { replace: true });
    } catch {
      toast.error("Logout failed. Please try again.");
    } finally {
      setIsLoggingOut(false);
    }
  };

  if (isLoading) {
    return null;
  }

  return (
    <section className={styles.profilePanel} aria-label="User profile section">
      <div className={styles.avatar}>{initials}</div>

      <div className={styles.meta}>
        <p className={styles.title}>{isAuthenticated ? username : "Guest user"}</p>
        <p className={styles.subtitle}>{isAuthenticated ? "Signed in" : "Not signed in"}</p>
      </div>

      {isAuthenticated ? (
        <button className={styles.actionButton} type="button" onClick={logoutHandler} disabled={isLoggingOut}>
          {isLoggingOut ? "Logging out..." : "Logout"}
        </button>
      ) : (
        <Link to="/login" className={styles.actionButton}>
          Login
        </Link>
      )}
    </section>
  );
};

export default UserProfileHeader;

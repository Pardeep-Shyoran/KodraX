import Styles from "./Client.module.css";

const Client = ({ clients = [] }) => {
  const getAvatarInitials = (name = "") => {
    const trimmedName = name.trim();
    if (!trimmedName) return "--";

    const words = trimmedName.split(/\s+/);
    if (words.length >= 2) {
      return `${words[0][0]}${words[1][0]}`.toUpperCase();
    }

    return trimmedName.slice(0, 2).toUpperCase();
  };

  return (
    <div className={Styles.section}>
      <div className={Styles.sectionHeader}>
        <h3 className={Styles.sectionTitle}>Connected People</h3>
        <span className={Styles.peopleCount}>{clients.length}</span>
      </div>
      {clients.length === 0 ? (
        <p className={Styles.emptyState}>No one else is here yet.</p>
      ) : (
        <ul className={Styles.userList}>
          {clients.map((client) => (
            <li key={client.socketId} className={Styles.userItem}>
              <span className={Styles.avatar}>{getAvatarInitials(client.username)}</span>
              <div className={Styles.userMeta}>
                <p className={Styles.userName}>{client.username}</p>
                <div className={Styles.userFoot}>
                  <span className={Styles.statusDot} aria-hidden="true" />
                  <p className={Styles.userRole}>{client.role || "Member"}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default Client;
import Styles from "./Output.module.css";

const Output = ({
  status = "ready",
  lines = [],
  language,
  badgeLabel: apiBadgeLabel,
  badgeType: apiBadgeType,
}) => {
  const badgeLabel =
    apiBadgeLabel ||
    (status === "running"
      ? "Running"
      : status === "success"
      ? "Success"
      : status === "error"
      ? "Error"
      : "Ready");

  const badgeType =
    apiBadgeType ||
    (status === "running"
      ? "Running"
      : status === "success"
      ? "Success"
      : status === "error"
      ? "Error"
      : "Idle");

  return (
    <section className={Styles.outputPanel}>
      <div className={Styles.outputHeader}>
        <div>
          <h2 className={Styles.outputTitle}>Program Output</h2>
          <p className={Styles.outputSubtitle}>
            Runtime logs and execution response.
          </p>
        </div>
        <div className={Styles.outputBadges}>
          <span className={Styles.outputBadge}>Status: {badgeLabel}</span>
          <span className={Styles.outputBadge}>Type: {badgeType}</span>
        </div>
      </div>

      <div className={Styles.outputBody}>
        {!lines.length ? (
          <p>
            <span className={Styles.info}>$</span> Click Run to execute {language} code.
          </p>
        ) : (
          lines.map((line, index) => (
            <p
              key={`${line}-${index}`}
              className={line.startsWith("Main Issue:") ? Styles.metaLine : ""}
            >
              <span className={Styles.info}>
                {status === "error" ? "✖" : "→"}
              </span>{" "}
              {line}
            </p>
          ))
        )}
      </div>
    </section>
  );
};

export default Output;
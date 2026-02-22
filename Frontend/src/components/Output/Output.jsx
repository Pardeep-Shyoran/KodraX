import Styles from "./Output.module.css";

const Output = ({ status = "ready", lines = [], language}) => {
  const badgeLabel =
    status === "running"
      ? "Running"
      : status === "success"
      ? "Success"
      : status === "error"
      ? "Error"
      : "Ready";

  return (
    <section className={Styles.outputPanel}>
      <div className={Styles.outputHeader}>
        <div>
          <h2 className={Styles.outputTitle}>Program Output</h2>
          <p className={Styles.outputSubtitle}>
            Runtime logs and execution response.
          </p>
        </div>
        <span className={Styles.outputBadge}>{badgeLabel}</span>
      </div>

      <div className={Styles.outputBody}>
        {!lines.length ? (
          <p>
            <span className={Styles.info}>$</span> Click Run to execute {language} code.
          </p>
        ) : (
          lines.map((line, index) => (
            <p key={`${line}-${index}`}>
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
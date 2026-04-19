import Styles from "./EditorPage.module.css";
import Editor from "../../components/Editor/Editor";
import Client from "../../components/Client/Client";
import { useRef, useState } from "react";
import Output from "../../components/Output/Output";
import { CODE_SNIPPETS } from "../../Constants/Snippets.constant";
import { executeCode } from "../../api/codeConfig";

const getReadableOutputLines = ({
  hasError,
  compileOutput,
  stderr,
  message,
  stdout,
}) => {
  const rawOutput = hasError
    ? compileOutput || stderr || message || "Execution failed."
    : stdout || message || stderr || compileOutput || "Program executed with no output.";

  const normalizedLines = rawOutput
    .split("\n")
    .map((line) => line.trimEnd())
    .filter((line) => line.length > 0);

  if (!hasError) {
    return normalizedLines;
  }

  const resultLines = [];

  const keyIssueLine = normalizedLines.find(
    (line) =>
      line.toLowerCase().includes("error:") ||
      line.toLowerCase().includes("exception") ||
      line.toLowerCase().includes("traceback")
  );

  if (keyIssueLine) {
    resultLines.push(`Main Issue: ${keyIssueLine}`);
  }

  const details = normalizedLines.slice(0, 10);
  if (details.length) {
    resultLines.push("Details:");
    resultLines.push(...details);
  }

  return resultLines;
};

const EditorPage = () => {
  const editorRef = useRef(null);
  const [clients] = useState([
    { socketId: "1", username: "Pardeep Shyoran", role: "Owner" },
    { socketId: "2", username: "Alice doe", role: "Editor" },
    { socketId: "3", username: "Bob", role: "Viewer" },
  ]);
  const [language, setLanguage] = useState("javascript");
  const [value, setValue] = useState(CODE_SNIPPETS.javascript);
  const [runState, setRunState] = useState({
    status: "ready",
    lines: [],
    badgeLabel: "Ready",
    badgeType: "Idle",
  });

  const handleSelectLanguage = (nextLanguage) => {
    setLanguage(nextLanguage);
    setValue(CODE_SNIPPETS[nextLanguage] || "");
    setRunState({
      status: "ready",
      lines: [],
      badgeLabel: "Ready",
      badgeType: "Idle",
    });
  };

  const runCode = async () => {
    const sourceCode = editorRef.current?.getValue() ?? value;

    if (!sourceCode.trim()) {
      setRunState({
        status: "error",
        lines: ["No code to run."],
        badgeLabel: "Error",
        badgeType: "Error",
      });
      return;
    }

    try {
      setRunState({
        status: "running",
        lines: ["Executing code..."],
        badgeLabel: "Running",
        badgeType: "Running",
      });

      const response = await executeCode(language, sourceCode);

      const compileOutput = response.compile_output?.trim();
      const stderr = response.stderr?.trim();
      const message = response.message?.trim();
      const stdout = response.stdout?.trim();
      const statusId = response.status?.id;
      const statusDescription = response.status?.description || "Unknown";

      const hasError = [6, 11, 12, 13].includes(statusId);

      const resultLines = getReadableOutputLines({
        hasError,
        compileOutput,
        stderr,
        message,
        stdout,
      });

      setRunState({
        status: hasError ? "error" : "success",
        lines: resultLines,
        badgeLabel: statusDescription,
        badgeType: hasError ? "Error" : "Success",
      });
    } catch (error) {
      const apiErrorMessage =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error.message;

      setRunState({
        status: "error",
        lines: ["Error executing code: " + apiErrorMessage],
        badgeLabel: "Execution Error",
        badgeType: "Error",
      });
    }
  };


  return (
    <>
      <div className={Styles.editorPage}>
        <aside className={Styles.aside}>
          <div className={Styles.asideTop}>
            <div className={Styles.asideHeader}>
              <img
                className={Styles.logo}
                src="/app-icon6.png"
                alt="KodraX Logo"
              />
              <div>
                <p className={Styles.brand}>KodraX</p>
                <p className={Styles.roomMeta}>Room: gjghhjhg</p>
              </div>
            </div>
            <div className={Styles.connectionBadge}>
              <span className={Styles.statusDot} /> Connected
            </div>
            <Client clients={clients} />
          </div>

          <div className={Styles.asideActions}>
            <button className={Styles.primaryBtn} type="button">
              Copy Room Id
            </button>
            <button className={Styles.ghostBtn} type="button">
              Invite People
            </button>
            <button className={Styles.dangerBtn} type="button">
              Leave Room
            </button>
          </div>
        </aside>
        <div className={Styles.mainContent}>
          <Editor
            language={language}
            value={value}
            onSelectLanguage={handleSelectLanguage}
            onRun={runCode}
            onEditorMount={(editor) => {
              editorRef.current = editor;
            }}
            onCodeChange={setValue}
          />
          <Output
            status={runState.status}
            lines={runState.lines}
            language={language}
            badgeLabel={runState.badgeLabel}
            badgeType={runState.badgeType}
          />
        </div>
      </div>
    </>
  );
};

export default EditorPage;

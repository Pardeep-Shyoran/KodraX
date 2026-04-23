import CodeEditor from "../CodeEditor/CodeEditor";
import LanguageSelector from "../LanguageSelector/LanguageSelector";
import Styles from "./Editor.module.css";

const Editor = ({
  language,
  value,
  onSelectLanguage,
  onRun,
  onFormat,
  onShare,
  onDownload,
  onEditorMount,
  onCodeChange,
}) => {

  return (
    <section className={Styles.main}>
      <div className={Styles.mainHeader}>
        <div>
          <h1 className={Styles.mainTitle}>Realtime Workspace</h1>
          <p className={Styles.mainSubtitle}>
            Pair coding with your team in one shared space.
          </p>
        </div>
        <div className={Styles.headerActions}>
          <LanguageSelector language={language} onSelect={onSelectLanguage} />
          <button
            className={`${Styles.ghostBtn} ${Styles.runBtn}`}
            type="button"
            onClick={onRun}
            aria-label="Run code"
            title="Run code"
          >
            <svg
              className={Styles.runIcon}
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M8 6.5V17.5L17 12L8 6.5Z"
                fill="currentColor"
              />
            </svg>
          </button>
          <button
            className={`${Styles.ghostBtn} ${Styles.formatBtn}`}
            type="button"
            onClick={onFormat}
            aria-label="Format code"
            title="Format code"
          >
            <svg
              className={Styles.formatIcon}
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M5 7H15M5 12H19M5 17H13"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle cx="17.5" cy="7" r="1.5" fill="currentColor" />
              <circle cx="15.5" cy="17" r="1.5" fill="currentColor" />
            </svg>
            Format
          </button>
          <button
            className={`${Styles.accentBtn} ${Styles.shareBtn}`}
            type="button"
            onClick={onShare}
            aria-label="Share code"
            title="Share code"
          >
            <svg
              className={Styles.shareIcon}
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M12 14V4"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M8 8L12 4L16 8"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M5 12.5V17C5 18.1 5.9 19 7 19H17C18.1 19 19 18.1 19 17V12.5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <button
            className={`${Styles.ghostBtn} ${Styles.downloadBtn}`}
            type="button"
            onClick={onDownload}
            aria-label="Download code"
            title="Download code"
          >
            <svg
              className={Styles.downloadIcon}
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M12 4V14"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M8 10L12 14L16 10"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M5 18H19"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
      </div>

      <div className={Styles.workspace}>
        <CodeEditor
          language={language}
          value={value}
          onEditorMount={onEditorMount}
          onCodeChange={onCodeChange}
        />
      </div>
    </section>
  );
};

export default Editor;

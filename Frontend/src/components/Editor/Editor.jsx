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
          <button className={Styles.ghostBtn} type="button" onClick={onRun}>
            Run
          </button>
          <button className={Styles.ghostBtn} type="button" onClick={onFormat}>
            Format
          </button>
          <button className={Styles.accentBtn} type="button" onClick={onShare}>
            Share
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

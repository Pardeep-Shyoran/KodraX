import Styles from "./LanguageSelector.module.css";
import {
  LANGUAGE_LABELS,
  LANGUAGE_VERSIONS,
} from "../../Constants/Language.constant.js";

const languages = Object.entries(LANGUAGE_VERSIONS);

const LanguageSelector = ({ language, onSelect }) => {
  return (
    <div className={Styles.languageSelector}>
      <label className={Styles.label} htmlFor="language-selector">
        Language
      </label>
      <div className={Styles.selectWrapper}>
        <select
          className={Styles.select}
          id="language-selector"
          defaultValue={language}
          onChange={(e) => onSelect(e.target.value)}
        >
          {languages.map(([language, version]) => (
            <option key={language} value={language}>
              {(LANGUAGE_LABELS[language] || language)} ({version})
            </option>
          ))}
        </select>
        <span className={Styles.caret} aria-hidden="true">
          ▾
        </span>
      </div>
    </div>
  );
};

export default LanguageSelector;
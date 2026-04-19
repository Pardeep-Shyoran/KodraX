export const JUDGE0_LANGUAGES = {
    javascript: { id: 63, label: "JavaScript", version: "18.17.1" },
    python: { id: 71, label: "Python", version: "3.12.6" },
    java: { id: 62, label: "Java", version: "17.0.8" },
    cpp: { id: 54, label: "C++", version: "20.0.0" },
    c: { id: 50, label: "C", version: "11.0.0" },
    typescript: { id: 74, label: "TypeScript", version: "5.2.2" },
    php: { id: 68, label: "PHP", version: "8.3.11" },
    csharp: { id: 51, label: "C#", version: "10.0.0" },
    ruby: { id: 72, label: "Ruby", version: "3.2.2" },
    go: { id: 60, label: "Go", version: "1.23.5" },
    swift: { id: 83, label: "Swift", version: "5.10.1" },
    kotlin: { id: 78, label: "Kotlin", version: "1.9.10" },
    rust: { id: 73, label: "Rust", version: "1.40.0" },
    r: { id: 80, label: "R", version: "4.0.0" },
};

export const LANGUAGE_VERSIONS = Object.fromEntries(
    Object.entries(JUDGE0_LANGUAGES).map(([language, config]) => [
        language,
        config.version,
    ])
);

export const LANGUAGE_LABELS = Object.fromEntries(
    Object.entries(JUDGE0_LANGUAGES).map(([language, config]) => [
        language,
        config.label,
    ])
);
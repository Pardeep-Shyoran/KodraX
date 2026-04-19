import axios from "axios";
import { JUDGE0_LANGUAGES } from "../Constants/Language.constant";

const API = axios.create({
  baseURL: import.meta.env.VITE_CODE_EXECUTION_API_URL || "https://ce.judge0.com",
});

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

const encodeBase64Utf8 = (value = "") => {
  const bytes = textEncoder.encode(value);
  let binary = "";

  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });

  return btoa(binary);
};

const decodeBase64Utf8 = (value) => {
  if (!value) {
    return value;
  }

  try {
    const binary = atob(value);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return textDecoder.decode(bytes);
  } catch {
    return value;
  }
};

export const executeCode = async (language, sourceCode) => {
  const languageId = JUDGE0_LANGUAGES[language]?.id;

  if (!languageId) {
    throw new Error(`Language '${language}' is not supported yet.`);
  }

  const response = await API.post("/submissions?base64_encoded=true&wait=true", {
    source_code: encodeBase64Utf8(sourceCode),
    language_id: languageId,
  });

  const data = response.data;
  console.log(data);

  return {
    ...data,
    stdout: decodeBase64Utf8(data.stdout),
    stderr: decodeBase64Utf8(data.stderr),
    compile_output: decodeBase64Utf8(data.compile_output),
    message: decodeBase64Utf8(data.message),
  };
};

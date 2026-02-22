import axios from "axios";
import { LANGUAGE_VERSIONS } from "../Constants/Language.constant.js";

const API = axios.create({
  baseURL: import.meta.env.VITE_CODE_EXECUTION_API_URL,
});

export const executeCode = async (language, sourceCode) => {
  const response = await API.post("/execute", {
    language,
    version: LANGUAGE_VERSIONS[language],
    files: [
      {
        content: sourceCode,
      },
    ],
  });
  return response.data;
};

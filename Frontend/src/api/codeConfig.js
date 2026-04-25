import axios from "axios";
import { JUDGE0_LANGUAGES } from "../Constants/Language.constant";

const API = axios.create({
  baseURL: import.meta.env.VITE_CODE_EXECUTION_API_URL || "https://ce.judge0.com",
});

const AUTH_API = axios.create({
  baseURL: import.meta.env.VITE_CODE_EXECUTION_BACKEND_URL || "http://localhost:3000",
  withCredentials: true,
});
let accessToken = "";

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

export const executeCode = async (language, sourceCode, stdin = "") => {
  const languageId = JUDGE0_LANGUAGES[language]?.id;

  if (!languageId) {
    throw new Error(`Language '${language}' is not supported yet.`);
  }

  const response = await API.post("/submissions?base64_encoded=true&wait=true", {
    source_code: encodeBase64Utf8(sourceCode),
    stdin: encodeBase64Utf8(stdin),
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

export const registerUser = async (payload) => {
  const response = await AUTH_API.post("/api/auth/register", payload);
  if (response?.data?.accessToken) {
    accessToken = response.data.accessToken;
  }
  return response.data;
};

export const loginUser = async (payload) => {
  const response = await AUTH_API.post("/api/auth/login", payload);
  if (response?.data?.accessToken) {
    accessToken = response.data.accessToken;
  }
  return response.data;
};

export const logoutUser = async () => {
  const response = await AUTH_API.post("/api/auth/logout");
  accessToken = "";
  return response.data;
};

const getAuthorizationHeader = () => {
  return accessToken ? { Authorization: `Bearer ${accessToken}` } : {};
};

export const refreshAccessToken = async () => {
  const response = await AUTH_API.get("/api/auth/refresh-token");
  if (response?.data?.accessToken) {
    accessToken = response.data.accessToken;
  }
  return response.data;
};

export const getMe = async () => {
  const response = await AUTH_API.get("/api/auth/get-me", {
    headers: getAuthorizationHeader(),
  });
  return response.data;
};

export const verifyUserSession = async () => {
  try {
    if (!accessToken) {
      await refreshAccessToken();
    }
    await getMe();
    return true;
  } catch {
    try {
      await refreshAccessToken();
      await getMe();
      return true;
    } catch {
      accessToken = "";
      return false;
    }
  }
};

export const clearAuthSession = () => {
  accessToken = "";
};

export const createRoom = async (payload) => {
  try {
    const response = await AUTH_API.post("/api/room/create", payload, {
      headers: getAuthorizationHeader(),
    });
    return response.data;
  } catch {
    await refreshAccessToken();
    const retryResponse = await AUTH_API.post("/api/room/create", payload, {
      headers: getAuthorizationHeader(),
    });
    return retryResponse.data;
  }
};

export const getMyRooms = async () => {
  try {
    const response = await AUTH_API.get("/api/room/mine", {
      headers: getAuthorizationHeader(),
    });
    return response.data;
  } catch {
    await refreshAccessToken();
    const retryResponse = await AUTH_API.get("/api/room/mine", {
      headers: getAuthorizationHeader(),
    });
    return retryResponse.data;
  }
};

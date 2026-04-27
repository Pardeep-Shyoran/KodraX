import Styles from "./EditorPage.module.css";
import Editor from "../../components/Editor/Editor";
import Client from "../../components/Client/Client";
import { useEffect, useRef, useState } from "react";
import Output from "../../components/Output/Output";
import { CODE_SNIPPETS } from "../../Constants/Snippets.constant";
import { executeCode } from "../../api/codeConfig";
import { initSocket } from "../../socket";
import { ACTIONS } from "../../Constants/Socket.constant";
import { useLocation, useNavigate, Navigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";

const LANGUAGE_FILE_EXTENSIONS = {
  javascript: "js",
  python: "py",
  java: "java",
  cpp: "cpp",
  c: "c",
  typescript: "ts",
  php: "php",
  csharp: "cs",
  ruby: "rb",
  go: "go",
  swift: "swift",
  kotlin: "kt",
  rust: "rs",
  r: "r",
};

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

  const lowerLines = normalizedLines.map((line) => line.toLowerCase());
  const hasMissingInputError = lowerLines.some(
    (line) =>
      line.includes("eoferror: eof when reading a line") ||
      line.includes("unexpected end of input") ||
      line.includes("no line found")
  );

  if (!hasError) {
    return normalizedLines;
  }

  if (hasMissingInputError) {
    const errorLine =
      normalizedLines.find((line) => line.toLowerCase().includes("eoferror")) ||
      normalizedLines.find((line) => line.toLowerCase().includes("unexpected end of input")) ||
      normalizedLines.find((line) => line.toLowerCase().includes("no line found"));

    return [
      "Main Issue: Runtime input is missing or incomplete.",
      errorLine ? `Error: ${errorLine}` : "Error: Input stream ended unexpectedly.",
      "Fix: Fill Program Input (stdin) with all required values before running.",
      "Tip: Provide input in the exact order and format your program expects.",
    ];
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
  const codeRef = useRef(CODE_SNIPPETS.javascript);
  const languageRef = useRef("javascript");
  const isApplyingRemoteChangeRef = useRef(false);
  const copyIconTimerRef = useRef(null);
  const inviteIconTimerRef = useRef(null);
  const location = useLocation();
  const { roomId } = useParams();
  const username = location.state?.username || location.state?.userName;
  const roomName = location.state?.roomName;

  const reactNavigator = useNavigate();
  const [clients, setClients] = useState([]);
  const [isRoomIdCopied, setIsRoomIdCopied] = useState(false);
  const [isInviteCopied, setIsInviteCopied] = useState(false);

  const socketRef = useRef(null);

  const emitLeaveAndDisconnect = () => {
    const activeSocket = socketRef.current;
    if (!activeSocket) {
      return;
    }

    activeSocket.emit(ACTIONS.LEAVE, {
      roomId,
      roomName,
      code: codeRef.current,
      language: languageRef.current,
    });

    activeSocket.disconnect();
    socketRef.current = null;
  };

  useEffect(() => {
    return () => {
      if (copyIconTimerRef.current) {
        clearTimeout(copyIconTimerRef.current);
      }
      if (inviteIconTimerRef.current) {
        clearTimeout(inviteIconTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!roomId || !username) {
      return;
    }

    const init = async () => {
      socketRef.current = await initSocket();

      socketRef.current.on('connect_error', (err) => handleErrors(err));
      socketRef.current.on('connect_failed', (err) => handleErrors(err));

      function handleErrors(e) {
        console.log("Socket connection error:", e);
        toast.error("Failed to connect to the server. Please try again later.");
        reactNavigator("/");
        // Optionally, you can implement retry logic here
      }

      socketRef.current.emit(ACTIONS.JOIN, {
        roomId,
        username,
        roomName,
      })

      // Listen for the JOINED event to update the clients list and show notifications
      socketRef.current.on(ACTIONS.JOINED, ({ clients, username, socketId }) => {
        if (username !== location.state.username) {
          toast.success(`${username} joined the room.`);
          console.log(`${username} joined the room.`);
        }
        setClients(clients);

        // Share current editor code with the newly joined peer.
        socketRef.current.emit(ACTIONS.SYNC_CODE, {
          socketId,
          code: codeRef.current,
          language: languageRef.current,
        });
        // Optionally, you can update the clients state here to reflect the current users in the room
      });

      socketRef.current.on(ACTIONS.CODE_CHANGE, ({ code, language }) => {
        isApplyingRemoteChangeRef.current = true;
        if (language && language !== languageRef.current) {
          setLanguage(language);
          languageRef.current = language;
        }
        setValue(code || "");
        codeRef.current = code || "";
      });

      socketRef.current.on(ACTIONS.EXECUTION_START, ({ username: runnerName }) => {
        setRunState({
          status: "running",
          lines: [
            runnerName
              ? `${runnerName} is executing the current code...`
              : "Executing code...",
          ],
          badgeLabel: runnerName ? `Running by ${runnerName}` : "Running",
          badgeType: "Running",
        });
      });

      socketRef.current.on(ACTIONS.EXECUTION_RESULT, (payload) => {
        setRunState(payload);
      });

      // Listen for the DISCONNECTED event to update the clients list and show notifications
      socketRef.current.on(ACTIONS.DISCONNECTED, ({ socketId, username }) => {
        toast.info(`${username} left the room.`);
        console.log(`${username} left the room.`);
        setClients((prevClients) =>
          prevClients.filter((client) => client.socketId !== socketId)
        );
      });

    };

    init();

      const handleWindowUnload = () => {
        emitLeaveAndDisconnect();
      };

      window.addEventListener("beforeunload", handleWindowUnload);

      return () => {
        window.removeEventListener("beforeunload", handleWindowUnload);

        const activeSocket = socketRef.current;
        if (activeSocket) {
          activeSocket.off('connect_error');
          activeSocket.off('connect_failed');
          activeSocket.off(ACTIONS.JOINED);
          activeSocket.off(ACTIONS.DISCONNECTED);
          activeSocket.off(ACTIONS.CODE_CHANGE);
          activeSocket.off(ACTIONS.EXECUTION_START);
          activeSocket.off(ACTIONS.EXECUTION_RESULT);
        }

        emitLeaveAndDisconnect();
      };

  }, [location.state, reactNavigator, roomId]);

  
  const [language, setLanguage] = useState("javascript");
  const [value, setValue] = useState(CODE_SNIPPETS.javascript);
  const [runtimeInput, setRuntimeInput] = useState("");
  const [runState, setRunState] = useState({
    status: "ready",
    lines: [],
    badgeLabel: "Ready",
    badgeType: "Idle",
  });

  const roomInviteLink = `${window.location.origin}/room/join?roomId=${roomId}`;

  const copyToClipboard = async (text) => {
    if (!navigator.clipboard?.writeText) {
      throw new Error("Clipboard API is not available.");
    }

    await navigator.clipboard.writeText(text);
  };

  const handleCopyRoomId = async () => {
    try {
      await copyToClipboard(roomId);
      setIsRoomIdCopied(true);
      if (copyIconTimerRef.current) {
        clearTimeout(copyIconTimerRef.current);
      }
      copyIconTimerRef.current = setTimeout(() => {
        setIsRoomIdCopied(false);
      }, 4500);
      toast.success("Room ID copied to clipboard.");
    } catch {
      toast.error("Unable to copy the room ID.");
    }
  };

  const handleInvitePeople = async () => {
    try {
      await copyToClipboard(roomInviteLink);
      setIsInviteCopied(true);
      if (inviteIconTimerRef.current) {
        clearTimeout(inviteIconTimerRef.current);
      }
      inviteIconTimerRef.current = setTimeout(() => {
        setIsInviteCopied(false);
      }, 4500);
      toast.success("Invite link copied to clipboard.");
    } catch {
      toast.error("Unable to copy the invite link.");
    }
  };

  const handleFormatCode = async () => {
    const defaultCode = CODE_SNIPPETS[languageRef.current] || "";

    if (value === defaultCode) {
      toast.info("Code is already in default format.");
      return;
    }

    const shouldReset = window.confirm(
      "Formatting will replace your current code with the default template. Continue?"
    );

    if (!shouldReset) {
      return;
    }

    setValue(defaultCode);
    codeRef.current = defaultCode;

    socketRef.current?.emit(ACTIONS.CODE_CHANGE, {
      roomId,
      code: defaultCode,
      language: languageRef.current,
    });

    setRunState({
      status: "ready",
      lines: [],
      badgeLabel: "Ready",
      badgeType: "Idle",
    });

    toast.success("Code reset to default template.");
  };

  const handleShareRoom = async () => {
    const sharePayload = {
      title: "Join my KodraX room",
      text: `Join me in room ${roomId}`,
      url: roomInviteLink,
    };

    if (navigator.share) {
      try {
        await navigator.share(sharePayload);
        return;
      } catch (error) {
        if (error?.name === "AbortError") {
          return;
        }
      }
    }

    await handleInvitePeople();
  };

  const handleDownloadCode = () => {
    const sourceCode = editorRef.current?.getValue() ?? value ?? "";
    const fileExtension = LANGUAGE_FILE_EXTENSIONS[languageRef.current] || "txt";
    const roomFileBaseName = (roomName || roomId || "room-code")
      .trim()
      .replace(/[<>:"/\\|?*\x00-\x1F]/g, "_")
      .replace(/\s+/g, "_") || "room-code";
    const filename = `${roomFileBaseName}.${fileExtension}`;

    const blob = new Blob([sourceCode], { type: "text/plain;charset=utf-8" });
    const downloadUrl = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = downloadUrl;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(downloadUrl);

    toast.success(`Downloaded ${filename}`);
  };

  const handleLeaveRoom = () => {
    emitLeaveAndDisconnect();
    toast.info("You left the room.");
    reactNavigator("/", { replace: true });
  };

  const handleSelectLanguage = (nextLanguage) => {
    if (nextLanguage === languageRef.current) {
      return;
    }

    if (value.trim().length > 0) {
      const shouldSwitchLanguage = window.confirm(
        "Changing language will replace current editor content with a default template. Continue?"
      );

      if (!shouldSwitchLanguage) {
        return;
      }
    }

    setLanguage(nextLanguage);
    languageRef.current = nextLanguage;
    const nextCode = CODE_SNIPPETS[nextLanguage] || "";
    setValue(nextCode);
    codeRef.current = nextCode;

    socketRef.current?.emit(ACTIONS.CODE_CHANGE, {
      roomId,
      code: nextCode,
      language: nextLanguage,
    });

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
      socketRef.current?.emit(ACTIONS.EXECUTION_RESULT, {
        roomId,
        payload: {
          status: "error",
          lines: ["No code to run."],
          badgeLabel: "Error",
          badgeType: "Error",
        },
      });
      return;
    }

    try {
      socketRef.current?.emit(ACTIONS.EXECUTION_START, {
        roomId,
        username,
      });

      setRunState({
        status: "running",
        lines: ["Executing code..."],
        badgeLabel: "Running",
        badgeType: "Running",
      });

      const response = await executeCode(language, sourceCode, runtimeInput);

      const compileOutput = response.compile_output?.trim();
      const stderr = response.stderr?.trim();
      const message = response.message?.trim();
      const stdout = response.stdout?.trim();
      const statusId = response.status?.id;
      const statusDescription = response.status?.description || "Unknown";

      const hasError = Boolean(statusId && statusId !== 3);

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

      socketRef.current?.emit(ACTIONS.EXECUTION_RESULT, {
        roomId,
        payload: {
          status: hasError ? "error" : "success",
          lines: resultLines,
          badgeLabel: statusDescription,
          badgeType: hasError ? "Error" : "Success",
        },
      });
    } catch (error) {
      const apiErrorMessage =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error.message;

      const nextRunState = {
        status: "error",
        lines: ["Error executing code: " + apiErrorMessage],
        badgeLabel: "Execution Error",
        badgeType: "Error",
      };

      setRunState(nextRunState);

      socketRef.current?.emit(ACTIONS.EXECUTION_RESULT, {
        roomId,
        payload: nextRunState,
      });
    }
  };

  if(!location.state){
    return <Navigate to="/" />;
  }

  const handleCodeChange = (nextCode) => {
    setValue(nextCode);
    codeRef.current = nextCode;

    if (isApplyingRemoteChangeRef.current) {
      isApplyingRemoteChangeRef.current = false;
      return;
    }

    socketRef.current?.emit(ACTIONS.CODE_CHANGE, {
      roomId,
      code: nextCode,
      language: languageRef.current,
    });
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
                <p className={Styles.roomMeta}>Room: {roomId}</p>
              </div>
            </div>
            <div className={Styles.connectionBadge}>
              <span className={Styles.statusDot} /> Connected
            </div>
            <Client clients={clients} />
          </div>

          <div className={Styles.asideActions}>
            <button
              className={`${Styles.iconBtn} ${isRoomIdCopied ? Styles.copySuccess : ""}`}
              type="button"
              onClick={handleCopyRoomId}
              title="Copy Room ID"
              aria-label={isRoomIdCopied ? "Room ID copied" : "Copy Room ID"}
            >
              {isRoomIdCopied ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
                  <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
                </svg>
              )}
            </button>
            <button
              className={`${Styles.iconBtn} ${isInviteCopied ? Styles.inviteSuccess : ""}`}
              type="button"
              onClick={handleInvitePeople}
              title="Invite Friends"
              aria-label={isInviteCopied ? "Invite link copied" : "Invite Friends"}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="8.5" cy="7" r="4" />
                {isInviteCopied ? (
                  <path d="M17 11l2.2 2.2L23 9.6" />
                ) : (
                  <>
                    <line x1="20" y1="8" x2="20" y2="14" />
                    <line x1="17" y1="11" x2="23" y2="11" />
                  </>
                )}
              </svg>
            </button>
            <button
              className={`${Styles.iconBtn} ${Styles.leaveBtn}`}
              type="button"
              onClick={handleLeaveRoom}
              title="Leave Room"
              aria-label="Leave Room"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </button>
          </div>
        </aside>
        <div className={Styles.mainContent}>
          <Editor
            language={language}
            value={value}
            onSelectLanguage={handleSelectLanguage}
            onRun={runCode}
            onFormat={handleFormatCode}
            onShare={handleShareRoom}
            onDownload={handleDownloadCode}
            onEditorMount={(editor) => {
              editorRef.current = editor;
            }}
            onCodeChange={handleCodeChange}
          />
          <Output
            status={runState.status}
            lines={runState.lines}
            language={language}
            badgeLabel={runState.badgeLabel}
            badgeType={runState.badgeType}
            runtimeInput={runtimeInput}
            onRuntimeInputChange={setRuntimeInput}
            isRunning={runState.status === "running"}
          />
        </div>
      </div>
    </>
  );
};

export default EditorPage;

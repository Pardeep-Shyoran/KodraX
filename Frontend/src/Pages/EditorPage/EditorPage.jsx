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
  const codeRef = useRef(CODE_SNIPPETS.javascript);
  const languageRef = useRef("javascript");
  const isApplyingRemoteChangeRef = useRef(false);
  const location = useLocation();
  const { roomId } = useParams();
  const username = location.state?.username || location.state?.userName;

  const reactNavigator = useNavigate();
  const [clients, setClients] = useState([]);

  const socketRef = useRef(null);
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

      return () => {
        socketRef.current.disconnect();
        socketRef.current.off('connect_error');
        socketRef.current.off('connect_failed');
        socketRef.current.off(ACTIONS.JOINED);
        socketRef.current.off(ACTIONS.DISCONNECTED);
        socketRef.current.off(ACTIONS.CODE_CHANGE);
        socketRef.current.off(ACTIONS.EXECUTION_START);
        socketRef.current.off(ACTIONS.EXECUTION_RESULT);
      };

  }, [location.state, reactNavigator, roomId]);

  
  const [language, setLanguage] = useState("javascript");
  const [value, setValue] = useState(CODE_SNIPPETS.javascript);
  const [runState, setRunState] = useState({
    status: "ready",
    lines: [],
    badgeLabel: "Ready",
    badgeType: "Idle",
  });

  const roomInviteLink = `${window.location.origin}/room?roomId=${roomId}`;

  const copyToClipboard = async (text) => {
    if (!navigator.clipboard?.writeText) {
      throw new Error("Clipboard API is not available.");
    }

    await navigator.clipboard.writeText(text);
  };

  const handleCopyRoomId = async () => {
    try {
      await copyToClipboard(roomId);
      toast.success("Room ID copied to clipboard.");
    } catch {
      toast.error("Unable to copy the room ID.");
    }
  };

  const handleInvitePeople = async () => {
    try {
      await copyToClipboard(roomInviteLink);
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

  const handleLeaveRoom = () => {
    socketRef.current?.disconnect();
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
              className={Styles.primaryBtn}
              type="button"
              onClick={handleCopyRoomId}
            >
              Copy Room Id
            </button>
            <button
              className={Styles.ghostBtn}
              type="button"
              onClick={handleInvitePeople}
            >
              Invite People
            </button>
            <button
              className={Styles.dangerBtn}
              type="button"
              onClick={handleLeaveRoom}
            >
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
            onFormat={handleFormatCode}
            onShare={handleShareRoom}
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
          />
        </div>
      </div>
    </>
  );
};

export default EditorPage;

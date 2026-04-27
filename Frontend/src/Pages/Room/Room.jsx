import styles from "./Room.module.css";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useLocation, useNavigate } from "react-router-dom";
import { v4 as uuidv4 } from "uuid";
import { toast } from "react-toastify";
import Footer from "../../components/Footer/Footer";
import UserProfileHeader from "../../components/UserProfileHeader/UserProfileHeader";
import { createRoom, getMe } from "../../api/codeConfig";

const Room = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isCreateMode = location.pathname.endsWith("/new");

  const { 
    register, 
    handleSubmit, 
    setValue,
    getValues,
    formState: { errors, isSubmitting }
   } = useForm();
  const [isCreatingRoom, setIsCreatingRoom] = useState(false);
  const [profileUsername, setProfileUsername] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const roomIdFromQuery = params.get("roomId")?.trim() || "";

    if (isCreateMode) {
      const existingRoomId = getValues("roomId")?.trim();
      setValue("roomId", roomIdFromQuery || existingRoomId || uuidv4());
      return;
    }

    // In join mode, clear stale room IDs when there is no invite query param.
    setValue("roomId", roomIdFromQuery);
  }, [getValues, isCreateMode, location.search, setValue]);

   useEffect(() => {
    let isMounted = true;

    const loadProfile = async () => {
      try {
        const response = await getMe();
        const resolvedUsername = response?.user?.username || "";

        if (!isMounted || !resolvedUsername) {
          return;
        }

        setProfileUsername(resolvedUsername);
        setValue("userName", resolvedUsername);
      } catch {
        // Keep manual fallback when profile load fails.
      }
    };

    loadProfile();

    return () => {
      isMounted = false;
    };
   }, [setValue]);

  const roomHandler = async (data) => {
    const resolvedUsername = profileUsername || data.userName?.trim();
    const roomId = data.roomId?.trim();

    if (!roomId || !resolvedUsername) {
      toast.error("Room ID and User Name are required!");
      return;
    }

    if (isCreateMode) {
      const roomName = data.roomName?.trim();

      if (!roomName) {
        toast.error("Please enter Room Name.");
        return;
      }

      try {
        setIsCreatingRoom(true);
        await createRoom({
          roomId,
          roomName,
          username: resolvedUsername,
        });

        toast.success("Room created successfully. You are the owner.");
        navigate(`/editor/${roomId}`, {
          state: { username: resolvedUsername, roomId, roomName },
        });
      } catch (error) {
        const message =
          error?.response?.data?.message ||
          "Unable to create room right now. Please try again.";
        toast.error(message);
      } finally {
        setIsCreatingRoom(false);
      }
      return;
    }

    toast.success("Joining room...");
    navigate(`/editor/${roomId}`, {
      state: { username: resolvedUsername, roomId },
    });
  };

  const switchModePath = isCreateMode ? "/room/join" : "/room/new";
  const switchModeLabel = isCreateMode ? "Join an existing room" : "Create a new room";

  return (
    <div className={styles.homeContainer}>
      <UserProfileHeader />

      <div className={styles.roomContent}>
        <div className={styles.logoWrapper}>
          <img
            className={styles.logo}
            src="/app-icon6.png"
            alt="App logo"
          />
        </div>

        <form className={styles.formCard} onSubmit={handleSubmit(roomHandler)}>
          <div className={styles.cardHeader}>
            <p className={styles.formKicker}>{isCreateMode ? "Create room" : "Join room"}</p>
            <h1 className={styles.formTitle}>
              {isCreateMode ? "Start a new collaborative room" : "Join a shared room"}
            </h1>
          </div>

          <p className={styles.helperText}>
            {isCreateMode
              ? "Room name is required only when you are creating a new room."
              : "For joining, only the room ID and your username are required."}
          </p>

          <div>
            <input
              className={`${styles.formInput} ${errors.roomId ? styles["input-error"] : ""}`}
              {...register("roomId", { required: "Room ID is required" })}
              type="text"
              placeholder="Enter Room ID"
            />
            {errors.roomId && <p className={styles.errorText}>{errors.roomId.message}</p>}
          </div>

          {isCreateMode && (
            <div>
              <input
                className={`${styles.formInput} ${errors.roomName ? styles["input-error"] : ""}`}
                {...register("roomName", { required: "Room Name is required" })}
                type="text"
                placeholder="Enter Room Name"
              />
              {errors.roomName && <p className={styles.errorText}>{errors.roomName.message}</p>}
            </div>
          )}

          <div>
            <input
              className={`${styles.formInput} ${errors.userName ? styles["input-error"] : ""}`}
              {...register("userName", { required: "User Name is required" })}
              type="text"
              placeholder="Enter User Name"
              readOnly={Boolean(profileUsername)}
            />
            {errors.userName && <p className={styles.errorText}>{errors.userName.message}</p>}
          </div>

          <button className={styles.joinButton} type="submit" disabled={isSubmitting}>
            {isCreateMode ? (isCreatingRoom ? "Creating..." : "Create Room") : isSubmitting ? "Joining..." : "Join Room"}
          </button>

          <p className={styles.helperText}>
            {isCreateMode ? "Already have a room ID?" : "Need a fresh room for your team?"}{" "}
            <button
              className={styles.createLink}
              type="button"
              onClick={() => navigate(switchModePath)}
            >
              {switchModeLabel}
            </button>
          </p>
        </form>
      </div>
      <div className={styles.footerWrap}>
        <Footer />
      </div>
    </div>
  );
};

export default Room;

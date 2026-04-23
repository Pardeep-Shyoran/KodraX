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
  const { 
    register, 
    handleSubmit, 
    setValue,
    getValues,
    formState: { errors, isSubmitting }
   } = useForm();
  const [isCreatingRoom, setIsCreatingRoom] = useState(false);
  const [profileUsername, setProfileUsername] = useState("");

   const navigate = useNavigate();
   const location = useLocation();

   useEffect(() => {
    const params = new URLSearchParams(location.search);
    const roomIdFromQuery = params.get("roomId");

    if (roomIdFromQuery) {
      setValue("roomId", roomIdFromQuery);
    }
   }, [location.search, setValue]);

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

    if (!data.roomId || !data.roomName || !resolvedUsername) {
      toast.error("Room ID, Room Name and User Name are required!");
      return;
    }

    try {
      await createRoom({
        roomId: data.roomId,
        roomName: data.roomName,
        username: resolvedUsername,
      });
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        "Unable to verify/create room right now. Please try again.";
      toast.error(message);
      return;
    }

    toast.success("Room joined successfully!");
    navigate(`/editor/${data.roomId}`, {
      state: { username: resolvedUsername, roomId: data.roomId, roomName: data.roomName || "" },
    });
  };

  const createRoomHandler = async () => {
    if (isCreatingRoom) {
      return;
    }

    const newRoomId = uuidv4();
    setValue("roomId", newRoomId);

    const userName = profileUsername || getValues("userName")?.trim();
    const roomName = getValues("roomName")?.trim();

    if (!roomName) {
      toast.error("Please enter Room Name.");
      return;
    }

    if (!userName) {
      toast.success("New Room ID generated.");
      return;
    }

    try {
      setIsCreatingRoom(true);
      await createRoom({
        roomId: newRoomId,
        roomName,
        username: userName,
      });

      setValue("roomId", newRoomId);
      toast.success("Room created successfully. You are the owner.");
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        "Unable to create room right now. Please try again.";
      toast.error(message);
    } finally {
      setIsCreatingRoom(false);
    }
  };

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
          <p className={styles.formTitle}>Paste Invitation Room ID</p>

          <div>
            <input
              className={`${styles.formInput} ${errors.roomId ? styles["input-error"] : ""}`}
              {...register("roomId", { required: "Room ID is required" })}
              type="text"
              placeholder="Enter Room ID"
            />
            {errors.roomId && <p className={styles.errorText}>{errors.roomId.message}</p>}
          </div>

          <div>
            <input
              className={`${styles.formInput} ${errors.roomName ? styles["input-error"] : ""}`}
              {...register("roomName", { required: "Room Name is required" })}
              type="text"
              placeholder="Enter Room Name"
            />
            {errors.roomName && <p className={styles.errorText}>{errors.roomName.message}</p>}
          </div>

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
            {isSubmitting ? "Joining..." : "Join"}
          </button>

          <p className={styles.helperText}>
            If you don't have a room ID, create{" "}
            <button
              className={styles.createLink}
              type="button"
              onClick={createRoomHandler}
              disabled={isCreatingRoom}
            >
              {isCreatingRoom ? "creating..." : "new room"}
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

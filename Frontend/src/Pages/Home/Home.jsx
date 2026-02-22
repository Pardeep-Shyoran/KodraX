import styles from "./Home.module.css";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { v4 as uuidv4 } from "uuid";
import { toast } from "react-toastify";
import Footer from "../../components/Footer/Footer";

const Home = () => {
  const { 
    register, 
    handleSubmit, 
    setValue,
    formState: { errors, isSubmitting }
   } = useForm();

   const navigate = useNavigate();

  const roomHandler = (data) => {
    // console.log(data);
    if (!data.roomId || !data.userName) {
      toast.error("Both Room ID and User Name are required!");
      return;
    }
    toast.success("Room joined successfully!");
    navigate(`/editor/${data.roomId}`, { state: { userName: data.userName, roomId: data.roomId } });
  };

  const createRoomHandler = () => {
    const newRoomId = uuidv4();
    setValue("roomId", newRoomId);
  };

  return (
    <div className={styles.homeContainer}>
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
            className={`${styles.formInput} ${errors.userName ? styles["input-error"] : ""}`}
            {...register("userName", { required: "User Name is required" })}
            type="text"
            placeholder="Enter User Name"
          />
          {errors.userName && <p className={styles.errorText}>{errors.userName.message}</p>}
        </div>

        <button className={styles.joinButton} type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Joining..." : "Join"}
        </button>

        <p className={styles.helperText}>
          If you don't have a room ID, create{" "}
          <Link className={styles.createLink} onClick={createRoomHandler}>
            new room
          </Link>
        </p>
      </form>
      <Footer />
    </div>
  );
};

export default Home;

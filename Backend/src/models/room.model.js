import mongoose from "mongoose";

const roomSchema = new mongoose.Schema(
  {
    roomId: {
      type: String,
      required: [true, "Room ID is required"],
      unique: [true, "Room ID must be unique"],
      index: true,
      trim: true,
    },
    roomName: {
      type: String,
      required: [true, "Room Name is required"],
      trim: true,
    },
    code: {
      type: String,
      default: "",
    },
    language: {
      type: String,
      default: "javascript",
      trim: true,
    },
    createdBy: {
      type: String,
      default: "",
      trim: true,
    },
    createdByUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
      default: null,
      index: true,
    },
    createdByEmail: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

const roomModel = mongoose.model("rooms", roomSchema);

export default roomModel;
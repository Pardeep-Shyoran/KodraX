import roomModel from "../models/room.model.js";
import userModel from "../models/user.model.js";
import jwt from "jsonwebtoken";
import config from "../config/config.js";

const getUserFromToken = async (req) => {
  const accessToken = req.headers.authorization?.split(" ")[1];
  const refreshToken = req.cookies?.refreshToken;

  let decoded = null;

  if (accessToken) {
    try {
      decoded = jwt.verify(accessToken, config.JWT_SECRET);
    } catch {
      decoded = null;
    }
  }

  if (!decoded && refreshToken) {
    try {
      decoded = jwt.verify(refreshToken, config.JWT_SECRET);
    } catch {
      decoded = null;
    }
  }

  if (!decoded?.id) {
    return null;
  }

  const user = await userModel.findById(decoded.id).select("username email");
  return user || null;
};

const escapeRegex = (value = "") => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const findUserByUsernameInsensitive = async (username = "") => {
  if (!username?.trim()) {
    return null;
  }

  const usernamePattern = `^${escapeRegex(username.trim())}$`;
  return userModel
    .findOne({
      username: {
        $regex: usernamePattern,
        $options: "i",
      },
    })
    .select("username email");
};

export async function createRoom(req, res) {
  try {
    const { roomId, roomName, username, code, language } = req.body;

    if (!roomId) {
      return res.status(400).json({
        success: false,
        message: "Room ID is required",
      });
    }

    if (!roomName || !roomName.trim()) {
      return res.status(400).json({
        success: false,
        message: "Room name is required",
      });
    }

    let ownerUsername = username?.trim() || "";
    let ownerUserId = null;
    let ownerEmail = "";

    try {
      const authUser = await getUserFromToken(req);
      if (authUser?._id && authUser?.username) {
        ownerUsername = authUser.username;
        ownerUserId = authUser._id;
        ownerEmail = authUser.email || "";
      }
    } catch {
      // Fall back to provided username when token is absent/invalid.
    }

    if (!ownerUserId && ownerUsername) {
      const fallbackUser = await findUserByUsernameInsensitive(ownerUsername);

      if (fallbackUser?._id) {
        ownerUsername = fallbackUser.username;
        ownerUserId = fallbackUser._id;
        ownerEmail = fallbackUser.email || "";
      }
    }

    if (!ownerUsername) {
      return res.status(400).json({
        success: false,
        message: "Username is required to create room owner",
      });
    }

    const existingRoom = await roomModel.findOne({ roomId });

    if (existingRoom) {
      if (!existingRoom.createdByUserId && ownerUserId) {
        existingRoom.createdBy = ownerUsername;
        existingRoom.createdByUserId = ownerUserId;
        existingRoom.createdByEmail = ownerEmail;
        await existingRoom.save();
      }

      return res.status(200).json({
        success: true,
        message: "Room already exists",
        room: existingRoom,
      });
    }

    const room = await roomModel.create({
      roomId,
      roomName: roomName.trim(),
      createdBy: ownerUsername,
      createdByUserId: ownerUserId,
      createdByEmail: ownerEmail,
      code: code || "",
      language: language || "javascript",
    });

    return res.status(201).json({
      success: true,
      message: "Room created successfully",
      room,
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Room ID already exists",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create room",
      error: error.message,
    });
  }
}

export async function getMyCreatedRooms(req, res) {
  try {
    const user = await getUserFromToken(req);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized access, login required",
      });
    }

    const usernamePattern = `^${escapeRegex(user.username.trim())}$`;

    await roomModel.updateMany(
      {
        createdByUserId: null,
        createdBy: {
          $regex: usernamePattern,
          $options: "i",
        },
      },
      {
        $set: {
          createdByUserId: user._id,
          createdByEmail: user.email || "",
          createdBy: user.username,
        },
      }
    );

    const rooms = await roomModel
      .find({
        $or: [
          { createdByUserId: user._id },
          {
            createdBy: {
              $regex: usernamePattern,
              $options: "i",
            },
          },
        ],
      })
      .select("roomId roomName language createdBy createdByUserId createdAt updatedAt")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Rooms fetched successfully",
      rooms,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch user rooms",
      error: error.message,
    });
  }
}

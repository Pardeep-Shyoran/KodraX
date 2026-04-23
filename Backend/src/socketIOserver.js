import express from "express";
import { Server } from "socket.io";
import morgan from "morgan";
import http from "http";
import app from "./app.js";
import { ACTIONS } from "../../Frontend/src/Constants/Socket.constant.js";
import roomModel from "./models/room.model.js";
import userModel from "./models/user.model.js";

const escapeRegex = (value = "") => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const server = http.createServer(app);

app.use(express.json());
app.use(morgan("dev"));


const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

const userSocketMap = {};
const roomStateMap = {};

const persistRoomState = async ({ roomId, code, language, roomName }) => {
  if (!roomId) {
    return;
  }

  const updatePayload = {
    $set: {},
    $setOnInsert: {
      roomName: roomName?.trim() || "Untitled Room",
    },
  };

  if (typeof code === "string") {
    updatePayload.$set.code = code;
  }

  if (typeof language === "string" && language.trim()) {
    updatePayload.$set.language = language;
  }

  if (!Object.keys(updatePayload.$set).length) {
    delete updatePayload.$set;
  }

  await roomModel.findOneAndUpdate({ roomId }, updatePayload, { upsert: true });
};

function getAllConnectedClients(roomId, ownerUsername = "") {
  const normalizedOwner = ownerUsername?.trim().toLowerCase();

  return Array.from(io.sockets.adapter.rooms.get(roomId) || []).map((socketId) => {
    const username = userSocketMap[socketId];
    const normalizedUsername = username?.trim().toLowerCase();

    return {
      socketId,
      username,
      role:
        normalizedUsername && normalizedOwner && normalizedUsername === normalizedOwner
          ? "Owner"
          : "Member",
    };
  });
}

io.on("connection", (socket) => {
  // console.log("a user connected", socket.id);

  socket.on(ACTIONS.JOIN, async ({ roomId, username, roomName }) => {
    if (!roomId || !username) {
      return;
    }

    userSocketMap[socket.id] = username;
    socket.join(roomId);
    let ownerUsername = "";

    try {
      const usernamePattern = `^${escapeRegex(username.trim())}$`;
      const owner = await userModel
        .findOne({
          username: {
            $regex: usernamePattern,
            $options: "i",
          },
        })
        .select("_id email username");

      let room = await roomModel.findOne({ roomId });

      if (!room) {
        room = await roomModel.create({
          roomId,
          roomName: roomName?.trim() || "Untitled Room",
          createdBy: owner?.username || username,
          createdByUserId: owner?._id || null,
          createdByEmail: owner?.email || "",
        });
      } else {
        const hasOwner = Boolean(room.createdByUserId || room.createdBy?.trim());

        // Keep the original owner intact. Only backfill owner fields if missing.
        if (!hasOwner) {
          room.createdBy = owner?.username || username;
          room.createdByUserId = owner?._id || null;
          room.createdByEmail = owner?.email || "";
          await room.save();
        }
      }

      io.to(socket.id).emit(ACTIONS.CODE_CHANGE, {
        code: room?.code || "",
        language: room?.language || "javascript",
      });
      roomStateMap[roomId] = {
        code: room?.code || "",
        language: room?.language || "javascript",
      };
      ownerUsername = room?.createdBy || "";
    } catch (error) {
      console.error("Failed to load room state:", error);
    }

    const clients = getAllConnectedClients(roomId, ownerUsername);
    clients.forEach(({ socketId }) => {
      io.to(socketId).emit(ACTIONS.JOINED, {
        clients,
        username,
        socketId: socket.id,
      });
    }); 
  });

  socket.on(ACTIONS.CODE_CHANGE, async ({ roomId, code, language }) => {
    if (!roomId) {
      return;
    }

    roomStateMap[roomId] = {
      code: typeof code === "string" ? code : "",
      language: language || "javascript",
    };

    try {
      await persistRoomState({
        roomId,
        code: code || "",
        language: language || "javascript",
      });
    } catch (error) {
      console.error("Failed to persist room code:", error);
    }

    socket.to(roomId).emit(ACTIONS.CODE_CHANGE, { code, language });
  });

  socket.on(ACTIONS.SYNC_CODE, ({ socketId, code, language }) => {
    io.to(socketId).emit(ACTIONS.CODE_CHANGE, { code, language });
  });

  socket.on(ACTIONS.LEAVE, async ({ roomId, code, language, roomName }) => {
    if (!roomId) {
      return;
    }

    roomStateMap[roomId] = {
      code: typeof code === "string" ? code : roomStateMap[roomId]?.code || "",
      language: language || roomStateMap[roomId]?.language || "javascript",
    };

    try {
      await persistRoomState({
        roomId,
        code: roomStateMap[roomId].code,
        language: roomStateMap[roomId].language,
        roomName,
      });
    } catch (error) {
      console.error("Failed to persist room code on leave:", error);
    }
  });

  socket.on(ACTIONS.EXECUTION_START, ({ roomId, username }) => {
    socket.to(roomId).emit(ACTIONS.EXECUTION_START, { username });
  });

  socket.on(ACTIONS.EXECUTION_RESULT, ({ roomId, payload }) => {
    socket.to(roomId).emit(ACTIONS.EXECUTION_RESULT, payload);
  });

  socket.on('disconnecting', async () => {
    const rooms = [...socket.rooms];

    await Promise.all(
      rooms
        .filter((roomID) => roomID !== socket.id)
        .map(async (roomID) => {
          try {
            const roomState = roomStateMap[roomID] || {};
            await persistRoomState({
              roomId: roomID,
              code: roomState.code,
              language: roomState.language,
            });
          } catch (error) {
            console.error("Failed to persist room code on disconnect:", error);
          }

          socket.to(roomID).emit(ACTIONS.DISCONNECTED, {
            socketId: socket.id,
            username: userSocketMap[socket.id],
          });
        })
    );

    delete userSocketMap[socket.id];
    socket.leave();
  });

});

export default server;
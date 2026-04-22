import express from "express";
import { Server } from "socket.io";
import http from "http";
import app from "./app.js";
import { ACTIONS } from "../../Frontend/src/Constants/Socket.constant.js";

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

const userSocketMap = {};
function getAllConnectedClients(roomId) {
  return Array.from(io.sockets.adapter.rooms.get(roomId) || []).map((socketId) => {
    const username = userSocketMap[socketId];
    return { socketId, username };
  });
}

io.on("connection", (socket) => {
  // console.log("a user connected", socket.id);

  socket.on(ACTIONS.JOIN, ({ roomId, username }) => {
    userSocketMap[socket.id] = username;
    socket.join(roomId);
    const clients = getAllConnectedClients(roomId);
    clients.forEach(({ socketId }) => {
      io.to(socketId).emit(ACTIONS.JOINED, {
        clients,
        username,
        socketId: socket.id,
      });
    }); 
  });

  socket.on(ACTIONS.CODE_CHANGE, ({ roomId, code, language }) => {
    socket.to(roomId).emit(ACTIONS.CODE_CHANGE, { code, language });
  });

  socket.on(ACTIONS.SYNC_CODE, ({ socketId, code, language }) => {
    io.to(socketId).emit(ACTIONS.CODE_CHANGE, { code, language });
  });

  socket.on(ACTIONS.EXECUTION_START, ({ roomId, username }) => {
    socket.to(roomId).emit(ACTIONS.EXECUTION_START, { username });
  });

  socket.on(ACTIONS.EXECUTION_RESULT, ({ roomId, payload }) => {
    socket.to(roomId).emit(ACTIONS.EXECUTION_RESULT, payload);
  });

  socket.on('disconnecting', () => {
    const rooms = [...socket.rooms];
    rooms.forEach((roomID) => {
      socket.to(roomID).emit(ACTIONS.DISCONNECTED, {
        socketId: socket.id,
        username: userSocketMap[socket.id],
      });
    });
    delete userSocketMap[socket.id];
    socket.leave();
  });

});

export default server;
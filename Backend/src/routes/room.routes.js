import { Router } from "express";
import * as roomController from "../controllers/room.controller.js";

const roomRouter = Router();

// /api/room/create -> POST -> Create a room and save it in DB
roomRouter.post("/create", roomController.createRoom);

// /api/room/mine -> GET -> Fetch all rooms created by logged in user
roomRouter.get("/mine", roomController.getMyCreatedRooms);

export default roomRouter;

import { Router } from "express";
import * as authController from "../controllers/auth.controller.js";


const authRouter = Router();


// /api/auth/get-me -> GET -> Get the currently logged in user details API endpoint
authRouter.get("/get-me", authController.getMe);

// /api/auth/refresh-token -> GET -> Refresh access token API endpoint
authRouter.get("/refresh-token", authController.refreshToken);

// /api/auth/register -> POST -> Register a new user API endpoint
authRouter.post("/register", authController.register);

// /api/auth/login -> POST -> Login user API endpoint
authRouter.post("/login", authController.login);

// /api/auth/logout -> POST -> Logout user API endpoint
authRouter.post("/logout", authController.logout);

export default authRouter;
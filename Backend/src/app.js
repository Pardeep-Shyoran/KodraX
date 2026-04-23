import express from 'express';
import morgan from 'morgan';
import authRouter from './routes/auth.routes.js';
import roomRouter from './routes/room.routes.js';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import config from './config/config.js';

const app = express();


app.use(express.json());
app.use(cookieParser());
app.use(morgan("dev"));
app.use(cors({
	origin: true,
	credentials: true,
}));



app.use("/api/auth", authRouter);
app.use("/api/room", roomRouter);


export default app;
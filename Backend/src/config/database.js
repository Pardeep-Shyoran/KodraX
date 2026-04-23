import mongoose from "mongoose";
import config from "./config.js";
import userModel from "../models/user.model.js";


async function connectDB() {
    await mongoose.connect(config.MONGO_URI);
    await userModel.syncIndexes();

    console.log("Connected to DB");
}


export default connectDB;
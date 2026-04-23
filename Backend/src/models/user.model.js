import mongoose from "mongoose";


const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: [ true, "Username is required" ],
        unique: [ true, "Username must be unique" ]
    },
    email: {
        type: String,
        required: [ true, "Email is required" ],
        unique: [ true, "Email must be unique" ]
    },
    phone: {
        type: String,
        required: function () {
            return this.authProvider === "local";
        },
        unique: [ true, "Phone number must be unique" ],
        sparse: true,
    },
    github_username: {
        type: String,
        required: function () {
            return this.authProvider === "local";
        },
        unique: [ true, "GitHub username must be unique" ],
        sparse: true,
    },
    password: {
        type: String,
        required: function () {
            return this.authProvider === "local";
        }
    },
    authProvider: {
        type: String,
        enum: ["local", "google"],
        default: "local",
    },
    googleId: {
        type: String,
        unique: true,
        sparse: true,
    },
})


const userModel = mongoose.model("users", userSchema);

export default userModel;
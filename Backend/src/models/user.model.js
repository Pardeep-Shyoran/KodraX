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
        trim: true,
        default: undefined,
    },
    github_username: {
        type: String,
        required: function () {
            return this.authProvider === "local";
        },
        trim: true,
        default: undefined,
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

userSchema.index(
    { phone: 1 },
    {
        unique: true,
        partialFilterExpression: {
            authProvider: "local",
            phone: { $exists: true, $type: "string", $ne: "" },
        },
    }
);

userSchema.index(
    { github_username: 1 },
    {
        unique: true,
        partialFilterExpression: {
            authProvider: "local",
            github_username: { $exists: true, $type: "string", $ne: "" },
        },
    }
);


const userModel = mongoose.model("users", userSchema);

export default userModel;
import userModel from "../models/user.model.js";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import config from "../config/config.js";

const refreshTokenCookieOptions = {
    httpOnly: true,
    secure: config.NODE_ENV === "production",
    sameSite: config.NODE_ENV === "production" ? "none" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
};


export async function getMe(req, res) {

    const token = req.headers.authorization?.split(" ")[1];

    if(!token){
        return res.status(401).json({
            success: false,
            message: "Unauthorized access, Login to get access"
        })
    }

    const decoded = jwt.verify(token, config.JWT_SECRET);

    // console.log(decoded);

    const user = await userModel.findById(decoded.id);
    
    if(!user){
        return res.status(404).json({
            success: false,
            message: "User not found"
        })
    }

    res.status(200).json({
        success: true,
        message: "User fetched successfully",
        user:{
            username: user.username,
            email: user.email
        }
    })

}

export async function refreshToken(req, res) {

    const refreshToken = req.cookies.refreshToken;

    if(!refreshToken){
        return res.status(401).json({
            success: false,
            message: "Unauthorized access, Login to get access"
        })
    }

    const decoded = jwt.verify(refreshToken, config.JWT_SECRET);

    const accessToken = jwt.sign({
        id: decoded.id,
    }, config.JWT_SECRET, {
        expiresIn: "15m"
    })

    const newRefreshToken = jwt.sign({
        id: decoded.id,
    }, config.JWT_SECRET, {
        expiresIn: "7d"
    })

    res.cookie("refreshToken", newRefreshToken, refreshTokenCookieOptions)

    res.status(200).json({
        success: true,
        message: "Access token refreshed successfully",
        accessToken,
    })

}

export async function register(req, res) {

    const { username, email, phone, github_username, password, confirmPassword } = req.body;

    if (!username || !email || !phone || !github_username || !password || !confirmPassword) {
        return res.status(400).json({
            success: false,
            message: "All registration fields are required"
        });
    }

    if (password !== confirmPassword) {
        return res.status(400).json({
            success: false,
            message: "Passwords do not match"
        });
    }

    const isAlreadyRegistered = await userModel.findOne({
        $or:[
            {username},
            {email},
            {phone},
            {github_username}
        ]
    })

    if(isAlreadyRegistered){
        return res.status(400).json({
            success: false,
            message: "Username, email, phone, or GitHub username already exists"
        })
    }

    const hashedPassword = crypto.createHash("sha256").update(password).digest("hex");

    const user = await userModel.create({
        username,
        email,
        phone,
        github_username,
        password: hashedPassword
    })

    const accessToken = jwt.sign({
        id: user._id,
    }, config.JWT_SECRET, {
        expiresIn: "15m"
    })

    const refreshToken = jwt.sign({
        id: user._id,
    }, config.JWT_SECRET, {
        expiresIn: "7d"
    })

    res.cookie("refreshToken", refreshToken, refreshTokenCookieOptions)

    res.status(201).json({
        success: true,
        message: "User registered successfully",
        user: {
            username: user.username,
            email: user.email,
            phone: user.phone,
            github_username: user.github_username
        },
        accessToken,
    })

}

export async function login(req, res) {

    const { identifier, password } = req.body;

    if (!identifier || !password) {
        return res.status(400).json({
            success: false,
            message: "Email/username and password are required"
        })
    }

    const user = await userModel.findOne({
        $or: [
            { email: identifier },
            { username: identifier }
        ]
    })

    if(!user){
        return res.status(404).json({
            success: false,
            message: "Please register before logging in or check your credentials and try again"
        })
    }

    const isPasswordValid = crypto.createHash("sha256").update(password).digest("hex") === user.password;

    if(!isPasswordValid){
        return res.status(400).json({
            success: false,
            message: "Please check your credentials and try again"
        })
    }

    const accessToken = jwt.sign({
        id: user._id,
    }, config.JWT_SECRET, {
        expiresIn: "15m"
    })

    const refreshToken = jwt.sign({
        id: user._id,
    }, config.JWT_SECRET, {
        expiresIn: "7d"
    })

    res.cookie("refreshToken", refreshToken, refreshTokenCookieOptions)

    res.status(200).json({
        success: true,
        message: "User logged in successfully",
        user: {
            username: user.username,
            email: user.email
        },
        accessToken,
    })

}

export async function logout(req, res) {

    res.clearCookie("refreshToken", {
        httpOnly: true,
        secure: config.NODE_ENV === "production",
        sameSite: config.NODE_ENV === "production" ? "none" : "lax",
    });

    res.status(200).json({
        success: true,
        message: "User logged out successfully",
    })

}
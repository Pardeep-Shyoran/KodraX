import express from 'express';
import morgan from 'morgan';
import authRouter from './routes/auth.routes.js';
import roomRouter from './routes/room.routes.js';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import passport from 'passport';
import {Strategy as GoogleStrategy} from 'passport-google-oauth20';
import jwt from 'jsonwebtoken';
import config from './config/config.js';
import userModel from './models/user.model.js';

const app = express();
app.use(passport.initialize());

const refreshTokenCookieOptions = {
  httpOnly: true,
  secure: config.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

const sanitizeUsername = (value = '') => {
  const normalized = value.toLowerCase().replace(/[^a-z0-9_]+/g, '_').replace(/^_+|_+$/g, '');
  return normalized || 'kodrax_user';
};

const buildUniqueUsername = async (seedValue) => {
  const base = sanitizeUsername(seedValue);

  for (let attempt = 0; attempt < 10; attempt += 1) {
    const suffix = attempt === 0 ? '' : `_${Math.floor(1000 + Math.random() * 9000)}`;
    const candidate = `${base}${suffix}`;
    const exists = await userModel.exists({ username: candidate });

    if (!exists) {
      return candidate;
    }
  }

  return `${base}_${Date.now()}`;
};


app.use(express.json());
app.use(cookieParser());
app.use(morgan("dev"));
app.use(cors({
	origin: true,
	credentials: true,
}));



app.use("/api/auth", authRouter);
app.use("/api/room", roomRouter);

const normalizedBackendUrl = config.BACKEND_URL.replace(/\/+$/, '');
const googleCallbackUrl = `${normalizedBackendUrl}/api/auth/google/callback`;


// Configure Passport to use Google OAuth 2.0 strategy
passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: googleCallbackUrl,
}, async (accessToken, refreshToken, profile, done) => {
  try {
    const googleId = profile?.id;
    const email = profile?.emails?.[0]?.value?.toLowerCase();

    if (!googleId || !email) {
      return done(new Error('Google account email is required for login'), null);
    }

    let user = await userModel.findOne({
      $or: [
        { googleId },
        { email },
      ],
    });

    if (!user) {
      const seedUsername = profile?.displayName || email.split('@')[0];
      const username = await buildUniqueUsername(seedUsername);

      user = await userModel.create({
        username,
        email,
        authProvider: 'google',
        googleId,
      });
    } else if (!user.googleId) {
      user.googleId = googleId;
      await user.save();
    }

    return done(null, user);
  } catch (error) {
    return done(error, null);
  }
}));

// Route to initiate Google OAuth flow
app.get('/api/auth/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
);

// Callback route that Google will redirect to after authentication
app.get('/api/auth/google/callback',
  (req, res, next) => {
    // If callback is opened directly, restart OAuth flow from the proper entry route.
    if (!req.query.code) {
      return res.redirect('/api/auth/google');
    }
    return next();
  },
  passport.authenticate('google', { session: false, failureRedirect: `${config.FRONTEND_URL}/login?googleAuth=failed` }),
  (req, res) => {
    const userId = req.user?._id;

    if (!userId) {
      return res.redirect(`${config.FRONTEND_URL}/login?googleAuth=failed`);
    }

    const refreshToken = jwt.sign({ id: userId }, config.JWT_SECRET, { expiresIn: '7d' });

    res.cookie('refreshToken', refreshToken, refreshTokenCookieOptions);

    return res.redirect(`${config.FRONTEND_URL}/dashboard?googleAuth=success`);
  }
);


export default app;
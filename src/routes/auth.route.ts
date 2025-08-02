import express from "express";
import passport from "passport";
import { login, signup } from "../controller/auth.controller";
import { authLimiter } from "../utils/rateLimiter";
import { User } from "../models/User";

const authRouter = express.Router();

// Local auth
authRouter.post("/signup", authLimiter, signup);
authRouter.post("/login", authLimiter, login);

authRouter.get(
  "/google",
  (req, res, next) => {
    console.log("➡️ Redirecting to Google OAuth");
    next();
  },
  passport.authenticate("google", {
    scope: ["profile", "email"],
  })
);

authRouter.get(
  "/google/callback",
  (req, res, next) => {
    console.log("⬅️ Google Callback Hit");
    next();
  },
  passport.authenticate("google", {
    failureRedirect: process.env.CLIENT_URL + "/login",
    successRedirect: process.env.CLIENT_URL + "/",
    session: true,
  })
);

passport.serializeUser((user: any, done) => {
  console.log("🔒 Serializing user:", user.id);
  done(null, user.id);
});

passport.deserializeUser(async (id: string, done) => {
  try {
    const user = await User.findById(id);
    console.log("🔓 Deserializing user:", user?.email);
    done(null, user);
  } catch (err) {
    console.error("❌ Deserialization failed:", err);
    done(err as Error);
  }
});

export default authRouter;

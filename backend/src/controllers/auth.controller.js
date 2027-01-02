import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../config/db.js";

const SALT_ROUNDS = 10;
export const AUTH_COOKIE_NAME = "plansmart_token";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

const setAuthCookie = (res, token) => {
  res.cookie(AUTH_COOKIE_NAME, token, cookieOptions);
};

const clearAuthCookie = (res) => {
  const { maxAge, ...clearOpts } = cookieOptions;
  res.clearCookie(AUTH_COOKIE_NAME, clearOpts);
};

const publicUserSelect = {
  id: true,
  name: true,
  email: true,
  avatarUrl: true,
  createdAt: true,
};

const signToken = (userId) =>
  jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "7d" });

export const register = async (req, res) => {
  try {
    const { name, email, password } = req.validatedBody;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({ error: "Email is already registered" });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await prisma.user.create({
      data: { name, email, passwordHash },
      select: publicUserSelect,
    });

    const token = signToken(user.id);
    setAuthCookie(res, token);

    return res.status(201).json({ status: "success", token, user });
  } catch (error) {
    console.error("Register error:", error);
    return res.status(500).json({ error: "Failed to register user" });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.validatedBody;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const token = signToken(user.id);
    setAuthCookie(res, token);

    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      avatarUrl: user.avatarUrl,
      createdAt: user.createdAt,
    };

    return res.status(200).json({ status: "success", token, user: safeUser });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ error: "Failed to sign in" });
  }
};

export const logout = (req, res) => {
  clearAuthCookie(res);
  return res.status(200).json({ status: "success", message: "Signed out" });
};

export const getMe = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: publicUserSelect,
    });

    if (!user) {
      clearAuthCookie(res);
      return res.status(401).json({ error: "User account no longer exists" });
    }

    return res.status(200).json({ status: "success", user });
  } catch (error) {
    console.error("GetMe error:", error);
    return res.status(500).json({ error: "Failed to load user profile" });
  }
};
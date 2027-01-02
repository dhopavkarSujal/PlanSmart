import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import authRoutes from "./routes/auth.routes.js";
import cookieParser from "cookie-parser";

if (!process.env.JWT_SECRET) {
  throw new Error("Missing JWT_SECRET in backend/.env");
}

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());
// Check if the server is running
app.get('/api/plansmart', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'PlanSmart API' });
});

// Routes
app.use("/api/auth", authRoutes);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
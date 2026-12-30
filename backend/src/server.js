import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  })
);
app.use(express.json());

// Check Route
app.get('/api/plansmart', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'PlanSmart API' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
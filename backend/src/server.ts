import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import pigRoutes from "./routes";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve uploaded images publicly
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Health check route
app.get("/api/ping", (_req, res) => {
  res.json({ status: "ok", message: "Pig Farm API is running 🐖" });
});

// All main routes
app.use("/api", pigRoutes);

// Listen on 0.0.0.0 to allow connections from other devices (like your phone) on the same Wi-Fi
app.listen(Number(PORT), "0.0.0.0", () => {
  console.log(`🐖 Server running on http://localhost:${PORT}`);
});
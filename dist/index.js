import express from "express";
import * as dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";
import authRoutes from "./routes/auth.routes.js";
import taskRoutes from "./routes/task.routes.js";
// configures dotenv to work in your application
dotenv.config();
// Connect to Database
connectDB();
const app = express();
// Middleware
app.use(cors());
app.use(express.json());
const PORT = process.env.PORT || 4000;
// Routes
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.get("/", (req, res) => {
    res.send("API is running...");
});
app.listen(PORT, () => {
    console.log(`Server running at PORT: ${PORT}`);
}).on("error", (error) => {
    // gracefully handle error
    throw new Error(error.message);
});
//# sourceMappingURL=index.js.map
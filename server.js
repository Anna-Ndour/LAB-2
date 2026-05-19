const express = require("express");
const authMiddleware = require("./middleware/auth");
const tasksRouter = require("./routes/tasks");

const app = express();
const PORT = process.env.PORT || 4000;

app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "Tasks API is running", version: "1.0.0" });
});

app.use("/api", authMiddleware);
app.use("/api/tasks", tasksRouter);

app.use((req, res) => {
  res.status(404).json({ error: "Not found", message: `Route ${req.method} ${req.path} does not exist` });
});

app.use((err, req, res, next) => {
  console.error("[Server Error]", err);
  res.status(500).json({ error: "Internal server error", message: err.message });
});

app.listen(PORT, () => {
  console.log(`Tasks API running on http://localhost:${PORT}`);
  console.log(`API Token: ${process.env.API_TOKEN || "lab2-secret-token"}`);
});
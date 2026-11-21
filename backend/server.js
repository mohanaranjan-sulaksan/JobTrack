
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const applicationRoutes = require("./routes/applications");
const authRoutes = require("./routes/auth");
require("./config/db");

const app = express();

app.use(cors());
app.use(express.json());

// Welcome route
app.get("/", (req, res) => {
  res.send("Welcome to JobTrack Backend!");
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/applications", applicationRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`JobTrack server running on port ${PORT}`);
});

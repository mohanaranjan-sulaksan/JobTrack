
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const applicationRoutes = require("./routes/applications");
const authRoutes = require("./routes/auth");
const interviewRoutes = require("./routes/interviews");

require("./config/db");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("Welcome to JobTrack Backend!");
});

app.use("/api/auth", authRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/interviews", interviewRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`JobTrack server running on port ${PORT}`);
});

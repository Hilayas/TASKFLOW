const PORT = process.env.PORT || 3000;
const express = require("express");
const logger = require("./src/middleware/logger");
const taskRoutes = require("./src/routes/taskRoutes");

const app = express();

app.use(express.json());
app.use(logger);

app.get("/", (req, res) => res.send("TASKFLOW API çalışıyor!"));
app.use("/tasks", taskRoutes);

app.listen(PORT, () => console.log(`Sunucu http://localhost:${PORT} adresinde çalışıyor`));
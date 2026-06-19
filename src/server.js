const express = require("express");
const path = require("path");

const usageRoutes = require("./routes/usageRoutes");
const legistarRoutes = require("./routes/legistarRoutes");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname, "..", "public")));

app.use("/api", usageRoutes);
app.use("/api/legistar/:client", legistarRoutes);

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});

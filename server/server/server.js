import "dotenv/config";

import app from "./app.js";

const PORT = Number(process.env.PORT) || 5000;

// ==================================================
// START SERVER
// ==================================================

app.listen(PORT, "0.0.0.0", () => {
  console.log("----------------------------------------");
  console.log("       DAILY LIFE TRACK API");
  console.log("----------------------------------------");
  console.log(`Server running on port: ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
  console.log(`Local URL: http://localhost:${PORT}`);
  console.log(`Network URL: http://192.168.0.113:${PORT}`);
  console.log("----------------------------------------");
});

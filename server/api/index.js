let app;
let bootError;

try {
  ({ default: app } = await import("../app.js"));
} catch (error) {
  bootError = error;
  console.error("BOOT ERROR:", error);
}

export default function handler(req, res) {
  if (bootError) {
    res.setHeader(
      "Access-Control-Allow-Origin",
      "https://daily-works-client.vercel.app",
    );
    res.setHeader(
      "Access-Control-Allow-Headers",
      "Content-Type, Authorization",
    );
    res.setHeader(
      "Access-Control-Allow-Methods",
      "GET,POST,PUT,PATCH,DELETE,OPTIONS",
    );
    if (req.method === "OPTIONS") return res.status(204).end();

    return res.status(500).json({
      success: false,
      bootError: bootError.message,
      code: bootError.code,
    });
  }

  return app(req, res);
}

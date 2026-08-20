import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({
      status: "ok",
      service: "SportsHub India API Engine",
      timestamp: new Date().toISOString()
    });
  });

  app.get("/api/analytics/summary", (req, res) => {
    res.json({
      activeUsers: 1450,
      activeEvents: 28,
      totalRegistrations: 3820,
      totalPrizePoolINR: 2500000,
      supportedSportsCount: 11,
      citiesActive: 14
    });
  });

  // Vite middleware in development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`SportsHub India server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

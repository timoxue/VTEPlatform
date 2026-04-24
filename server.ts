import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // Mock data for Digital Employees
  app.get("/api/agents", (req, res) => {
    res.json([
      { id: 1, name: "绘图专员", role: "Diagram Specialist", status: "online", tasks: 12, efficiency: "98%" },
      { id: 2, name: "解决方案编写员", role: "Solution Writer", status: "busy", tasks: 5, efficiency: "95%" },
      { id: 3, name: "PPT 制作员", role: "Presentation Creator", status: "online", tasks: 8, efficiency: "92%" },
      { id: 4, name: "合同评审员", role: "Contract Reviewer", status: "offline", tasks: 0, efficiency: "99%" },
      { id: 5, name: "计划管理员", role: "Project Schedule Manager", status: "online", tasks: 3, efficiency: "96%" },
    ]);
  });

  // Mock data for Gateway Health
  app.get("/api/gateway/health", (req, res) => {
    res.json({
      status: "connected",
      configured: 1,
      connected: 1,
      unavailable: 0,
      issues: 2,
      throughput: "0.0/天",
      errorRate: "0.0%",
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

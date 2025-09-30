import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import { dbStorage } from "./db-storage";
import { testConnection } from "./db";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  const server = await registerRoutes(app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // Test database connection before starting the server
  const dbConnected = await testConnection();
  if (!dbConnected) {
    log('Failed to connect to the database. Please check your DATABASE_URL in .env');
    process.exit(1);
  }

  // Set the storage implementation
  app.set('storage', dbStorage);

  // ALWAYS serve the app on the port specified in the environment variable PORT
  // Default to 3000 if not specified.
  const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
  const host = '127.0.0.1'; // Local development
  
  server.listen(port, host, () => {
    log(`Server is running on http://${host}:${port}`);
    log('Database connection successful');
  }).on('error', (err: NodeJS.ErrnoException) => {
    if (err.code === 'EADDRINUSE') {
      log(`Port ${port} is already in use. Please use a different port by setting the PORT environment variable.`);
    } else {
      log(`Failed to start server: ${err.message}`);
    }
    process.exit(1);
  });
})();

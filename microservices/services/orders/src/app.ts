import { config } from "./config";
import { checkDatabaseReady } from "./db/client";

export function handleRequest(req: Request): Response {
  const url = new URL(req.url);

  if (req.method === "GET" && url.pathname === "/health") {
    try {
      const dbReady = checkDatabaseReady();
      return Response.json(
        {
          status: dbReady ? "ok" : "error",
          service: config.serviceName,
          database: config.databasePath,
        },
        { status: dbReady ? 200 : 503 }
      );
    } catch {
      return Response.json(
        {
          status: "error",
          service: config.serviceName,
        },
        { status: 503 }
      );
    }
  }

  return new Response("Not Found", { status: 404 });
}

import { config } from "./config";
import { handleRequest } from "./app";

const server = Bun.serve({
  port: config.port,
  fetch: handleRequest,
});

console.log(`${config.serviceName} running on http://localhost:${server.port}`);

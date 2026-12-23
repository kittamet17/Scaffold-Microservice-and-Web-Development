import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./services/orders/src/db/schema.ts",
  out: "./services/orders/drizzle",
  dialect: "sqlite",
  dbCredentials: {
    url: "./services/orders/data/orders.sqlite",
  },
});

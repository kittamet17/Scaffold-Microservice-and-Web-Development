import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./services/catalog/src/db/schema.ts",
  out: "./services/catalog/drizzle",
  dialect: "sqlite",
  dbCredentials: {
    url: "./services/catalog/data/catalog.sqlite",
  },
});

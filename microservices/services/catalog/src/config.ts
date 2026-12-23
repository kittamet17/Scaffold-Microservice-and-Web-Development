export const config = {
  serviceName: "catalog",
  port: Number(process.env.CATALOG_PORT ?? 3101),
  databasePath:
    process.env.CATALOG_DATABASE_PATH ??
    "services/catalog/data/catalog.sqlite",
};

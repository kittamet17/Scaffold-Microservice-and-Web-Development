export const config = {
  serviceName: "orders",
  port: Number(process.env.ORDERS_PORT ?? 3102),
  databasePath:
    process.env.ORDERS_DATABASE_PATH ??
    "services/orders/data/orders.sqlite",
};

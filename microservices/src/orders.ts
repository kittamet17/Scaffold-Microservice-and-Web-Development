import { and, eq } from "drizzle-orm";
import type { BunSQLiteDatabase } from "drizzle-orm/bun-sqlite";
import { randomUUID } from "node:crypto";
import * as schema from "./db/schema";
import { orderItems, orders, products } from "./db/schema";

export type OrdersDb = BunSQLiteDatabase<typeof schema>;

export type CreateOrderInput = {
  productId: string;
  quantity: number;
};

export type CreateOrderResult =
  | {
      status: "created";
      order: {
        id: string;
        ownerId: string;
        status: "pending" | "confirmed" | "cancelled";
        createdAt: Date;
      };
      item: {
        id: string;
        orderId: string;
        productId: string;
        productNameSnapshot: string;
        unitPriceCents: number;
        quantity: number;
      };
    }
  | { status: "invalid_input" }
  | { status: "product_not_found" };

export type CancelOrderResult =
  | { status: "cancelled" }
  | { status: "order_not_found" }
  | { status: "invalid_transition" };

export function createOrder(
  db: OrdersDb,
  actorId: string,
  input: CreateOrderInput
): CreateOrderResult {
  const { productId, quantity } = input;

  if (
    typeof productId !== "string" ||
    productId.trim() === "" ||
    typeof quantity !== "number" ||
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > 5
  ) {
    return { status: "invalid_input" };
  }

  try {
    return db.transaction((tx) => {
      const [order] = tx
        .insert(orders)
        .values({
          id: randomUUID(),
          ownerId: actorId,
          status: "pending",
          createdAt: new Date(),
        })
        .returning()
        .all();

      if (!order) {
        throw new Error("ORDER_INSERT_FAILED");
      }

      const product = tx
        .select()
        .from(products)
        .where(eq(products.id, productId))
        .get();

      if (!product) {
        throw new Error("PRODUCT_NOT_FOUND");
      }

      const [item] = tx
        .insert(orderItems)
        .values({
          id: randomUUID(),
          orderId: order.id,
          productId: product.id,
          productNameSnapshot: product.name,
          unitPriceCents: product.priceCents,
          quantity,
        })
        .returning()
        .all();

      if (!item) {
        throw new Error("ORDER_ITEM_INSERT_FAILED");
      }

      return { status: "created" as const, order, item };
    });
  } catch (err) {
    if (err instanceof Error && err.message === "PRODUCT_NOT_FOUND") {
      return { status: "product_not_found" };
    }
    throw err;
  }
}

export function cancelOrder(
  db: OrdersDb,
  actorId: string,
  orderId: string
): CancelOrderResult {
  return db.transaction((tx) => {
    const order = tx
      .select()
      .from(orders)
      .where(and(eq(orders.id, orderId), eq(orders.ownerId, actorId)))
      .get();

    if (!order) {
      return { status: "order_not_found" };
    }

    if (order.status !== "pending") {
      return { status: "invalid_transition" };
    }

    tx.update(orders)
      .set({ status: "cancelled" })
      .where(and(eq(orders.id, orderId), eq(orders.ownerId, actorId)))
      .run();

    return { status: "cancelled" };
  });
}
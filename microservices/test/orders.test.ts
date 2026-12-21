import { Database } from "bun:sqlite";
import { beforeEach, describe, expect, test } from "bun:test";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { eq } from "drizzle-orm";
import * as schema from "../src/db/schema";
import { cancelOrder, createOrder } from "../src/orders";

function setupTestDb() {
  const sqlite = new Database(":memory:");
  sqlite.exec("PRAGMA foreign_keys = ON;");
  sqlite.exec(`
    CREATE TABLE products (
      id TEXT PRIMARY KEY NOT NULL,
      sku TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      price_cents INTEGER NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE orders (
      id TEXT PRIMARY KEY NOT NULL,
      owner_id TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at INTEGER NOT NULL
    );
    CREATE TABLE order_items (
      id TEXT PRIMARY KEY NOT NULL,
      order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id TEXT NOT NULL,
      product_name_snapshot TEXT NOT NULL,
      unit_price_cents INTEGER NOT NULL,
      quantity INTEGER NOT NULL
    );
  `);

  const db = drizzle(sqlite, { schema });
  db.insert(schema.products)
    .values([
      {
        id: "NoteBook-01",
        sku: "SKU-NB-01",
        name: "NoteBook",
        priceCents: 12900,
        createdAt: new Date(),
      },
      {
        id: "Pen0-2",
        sku: "SKU-PEN-02",
        name: "Pen",
        priceCents: 2500,
        createdAt: new Date(),
      },
    ])
    .run();

  return { db, sqlite };
}

describe("Week 8 Orders Service", () => {
  let db: ReturnType<typeof setupTestDb>["db"];
  let sqlite: Database;

  beforeEach(() => {
    const setup = setupTestDb();
    db = setup.db;
    sqlite = setup.sqlite;
  });

  test("Case 1: creates a pending order for NoteBook-01 with snapshot price 12900", () => {
    const res = createOrder(db, "buyer-a", {
      productId: "NoteBook-01",
      quantity: 2,
    });
    expect(res.status).toBe("created");
    if (res.status === "created") {
      expect(res.order.ownerId).toBe("buyer-a");
      expect(res.order.status).toBe("pending");
      expect(res.item.productNameSnapshot).toBe("NoteBook");
      expect(res.item.unitPriceCents).toBe(12900);
      expect(res.item.quantity).toBe(2);
    }
  });

  test("Case 2: creates a pending order for Pen0-2 with snapshot price 2500", () => {
    const res = createOrder(db, "buyer-a", {
      productId: "Pen0-2",
      quantity: 2,
    });
    expect(res.status).toBe("created");
    if (res.status === "created") {
      expect(res.order.ownerId).toBe("buyer-a");
      expect(res.order.status).toBe("pending");
      expect(res.item.productNameSnapshot).toBe("Pen");
      expect(res.item.unitPriceCents).toBe(2500);
      expect(res.item.quantity).toBe(2);
    }
  });

  test("Case 3: accepts minimum and maximum quantities (1 and 5)", () => {
    expect(
      createOrder(db, "buyer-a", { productId: "NoteBook-01", quantity: 1 })
        .status
    ).toBe("created");
    expect(
      createOrder(db, "buyer-a", { productId: "NoteBook-01", quantity: 5 })
        .status
    ).toBe("created");
  });

  test("Case 4: rejects invalid quantities (0, 6, -1, 1.5) without saving", () => {
    for (const badQty of [0, 6, -1, 1.5]) {
      const res = createOrder(db, "buyer-a", {
        productId: "NoteBook-01",
        quantity: badQty,
      });
      expect(res.status).toBe("invalid_input");
    }
    expect(db.select().from(schema.orders).all().length).toBe(0);
    expect(db.select().from(schema.orderItems).all().length).toBe(0);
  });

  test("Case 5: returns product_not_found and rolls back when product does not exist", () => {
    const res = createOrder(db, "buyer-a", {
      productId: "unknown-99",
      quantity: 1,
    });
    expect(res.status).toBe("product_not_found");
    expect(db.select().from(schema.orders).all().length).toBe(0);
    expect(db.select().from(schema.orderItems).all().length).toBe(0);
  });

  test("Case 6: ignores client-supplied price/owner/name and preserves price snapshot", () => {
    const fakeInput = {
      productId: "NoteBook-01",
      quantity: 2,
      priceCents: 1,
      ownerId: "hacker",
      productName: "Fake",
    } as { productId: string; quantity: number };

    const res = createOrder(db, "buyer-a", fakeInput);
    expect(res.status).toBe("created");
    if (res.status === "created") {
      expect(res.order.ownerId).toBe("buyer-a");
      expect(res.item.productNameSnapshot).toBe("NoteBook");
      expect(res.item.unitPriceCents).toBe(12900);
    }

    db.update(schema.products)
      .set({ priceCents: 14900, name: "NoteBook V2" })
      .where(eq(schema.products.id, "NoteBook-01"))
      .run();

    const items = db.select().from(schema.orderItems).all();
    expect(items[0]?.unitPriceCents).toBe(12900);
    expect(items[0]?.productNameSnapshot).toBe("NoteBook");
  });

  test("Case 7: allows owner to cancel pending order without modifying items", () => {
    const created = createOrder(db, "buyer-a", {
      productId: "NoteBook-01",
      quantity: 1,
    });
    if (created.status !== "created") throw new Error("setup failed");

    const cancelRes = cancelOrder(db, "buyer-a", created.order.id);
    expect(cancelRes.status).toBe("cancelled");

    const order = db
      .select()
      .from(schema.orders)
      .where(eq(schema.orders.id, created.order.id))
      .get();
    expect(order?.status).toBe("cancelled");

    const items = db.select().from(schema.orderItems).all();
    expect(items.length).toBe(1);
    expect(items[0]?.unitPriceCents).toBe(12900);
  });

  test("Case 8: prevents another actor from cancelling someone else's order", () => {
    const created = createOrder(db, "buyer-a", {
      productId: "NoteBook-01",
      quantity: 1,
    });
    if (created.status !== "created") throw new Error("setup failed");

    const cancelRes = cancelOrder(db, "buyer-b", created.order.id);
    expect(cancelRes.status).toBe("order_not_found");

    const order = db
      .select()
      .from(schema.orders)
      .where(eq(schema.orders.id, created.order.id))
      .get();
    expect(order?.status).toBe("pending");
  });

  test("Case 9: rejects cancelling confirmed or already cancelled orders", () => {
    const created = createOrder(db, "buyer-a", {
      productId: "Pen0-2",
      quantity: 1,
    });
    if (created.status !== "created") throw new Error("setup failed");

    db.update(schema.orders)
      .set({ status: "confirmed" })
      .where(eq(schema.orders.id, created.order.id))
      .run();
    expect(cancelOrder(db, "buyer-a", created.order.id).status).toBe(
      "invalid_transition"
    );

    db.update(schema.orders)
      .set({ status: "cancelled" })
      .where(eq(schema.orders.id, created.order.id))
      .run();
    expect(cancelOrder(db, "buyer-a", created.order.id).status).toBe(
      "invalid_transition"
    );
  });

  test("Case 10: rolls back order when order_items insert fails", () => {
    sqlite.exec(`
      CREATE TRIGGER fail_order_item_insert
      BEFORE INSERT ON order_items
      BEGIN
        SELECT RAISE(ABORT, 'simulated insert failure');
      END;
    `);

    expect(() =>
      createOrder(db, "buyer-a", { productId: "NoteBook-01", quantity: 2 })
    ).toThrow("simulated insert failure");

    expect(db.select().from(schema.orders).all().length).toBe(0);
    expect(db.select().from(schema.orderItems).all().length).toBe(0);
  });
});
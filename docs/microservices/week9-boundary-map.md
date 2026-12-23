# Week 9: Service boundary map

## Catalog Service
- หน้าที่และตาราง/fields: ดูแลข้อมูลสินค้าและราคาปัจจุบัน — ตาราง `products` (`id`, `sku`, `name`, `priceCents`, `createdAt`)
- Entry point: `microservices/services/catalog/src/index.ts`
- Config: `microservices/services/catalog/src/config.ts`
- Schema: `microservices/services/catalog/src/db/schema.ts`
- Migration folder: `microservices/services/catalog/drizzle/`
- SQLite path: `microservices/services/catalog/data/catalog.sqlite`
- Port และ health URL: `3101`, `http://localhost:3101/health`

## Order Service
- หน้าที่และตาราง/fields: ดูแลคำสั่งซื้อและรายการสินค้า — ตาราง `orders` (`id`, `ownerId`, `status`), `order_items` (`orderId`, `productId`, `productNameSnapshot`, `unitPriceCents`, `quantity`)
- Entry point: `microservices/services/orders/src/index.ts`
- Config: `microservices/services/orders/src/config.ts`
- Schema: `microservices/services/orders/src/db/schema.ts`
- Migration folder: `microservices/services/orders/drizzle/`
- SQLite path: `microservices/services/orders/data/orders.sqlite`
- Port และ health URL: `3102`, `http://localhost:3102/health`

## Dependency ที่อนุญาตและที่ห้าม
- อนุญาต/แผน Week 10: Web เรียก API ตาม contract; การเรียก HTTP ระหว่าง Service เป็นแผนในอนาคต ยังไม่สร้างในสัปดาห์นี้
- ห้าม: import schema/client หรือเปิดฐานข้อมูลของอีก Service โดยตรง

## Trade-off
- ประโยชน์: แยกการเปลี่ยนแปลงตามเจ้าของข้อมูลได้ และสามารถ deploy/ขยายทรัพยากรแยกตาม Service ได้; ต้นทุน: ต้องดูแล process, config และการเชื่อมต่อระหว่าง Service เพิ่มขึ้น

## Acceptance cases (สำหรับตรวจใน Action ถัดไป)
| กรณีที่ตรวจ | ผลที่คาด | ผลจริง | สถานะ |
| :--- | :--- | :--- | :--- |
| ฐานข้อมูล | คนละไฟล์ (`catalog.sqlite` และ `orders.sqlite`) | Catalog ใช้ `services/catalog/data/catalog.sqlite`, Order ใช้ `services/orders/data/orders.sqlite` | ผ่าน |
| Port | Catalog `3101` และ Order `3102` | รันแยก process บน port `3101` และ `3102` | ผ่าน |
| Health | แต่ละ Service ตอบ HTTP `200` และระบุชื่อ Service กับฐานข้อมูลตรงกับ config | Catalog (`3101`) และ Order (`3102`) ตอบ `HTTP/1.1 200 OK` พร้อม `status: "ok"`, `service` และ `database` ตรงกับ config | ผ่าน |
| ขอบเขต | ไม่เปิด DB หรือ import schema/client ข้าม Service | ตรวจ `git diff` และโค้ดแล้ว ไม่มีการ import schema/client หรือเปิด DB ข้าม Service | ผ่าน |

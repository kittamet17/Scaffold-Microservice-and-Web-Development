# Week 9: Checkpoint record

## Environment
- Branch: `week9-microservice`
- OS / Runtime: Windows (PowerShell) / Bun (`bun test v1.2.16`)
- วันที่ตรวจ: 23 December 2026

## Verification Results

| กรณีที่ตรวจ | ผลที่คาด | ผลจริง | สถานะ |
| :--- | :--- | :--- | :--- |
| ฐานข้อมูลแยกไฟล์ | คนละไฟล์ (`catalog.sqlite` และ `orders.sqlite`) | Catalog ใช้ `services/catalog/data/catalog.sqlite`, Order ใช้ `services/orders/data/orders.sqlite` | ผ่าน |
| Port แยกกัน | Catalog `3101` และ Order `3102` | รันแยก process บน port `3101` และ `3102` | ผ่าน |
| Health check (Catalog) | HTTP `200` และระบุชื่อ Service กับ DB ตรง config | `HTTP/1.1 200 OK` `{"status":"ok","service":"catalog","database":"services/catalog/data/catalog.sqlite"}` | ผ่าน |
| Health check (Order) | HTTP `200` และระบุชื่อ Service กับ DB ตรง config | `HTTP/1.1 200 OK` `{"status":"ok","service":"orders","database":"services/orders/data/orders.sqlite"}` | ผ่าน |
| ขอบเขตข้อมูล (Imports/Path) | ไม่เปิด DB หรือ import schema/client ข้าม Service | ไม่มีการ import schema/client หรือเปิด DB ข้าม Service | ผ่าน |
| Migration | สร้างและ apply ตารางลง DB ของแต่ละ Service | `drizzle-kit generate` ผ่านทั้งคู่; apply SQL ลง SQLite ด้วย `bun:sqlite` (`catalog migrated`, `orders migrated`) | ผ่าน |
| `bun run check` | คำสั่งสำเร็จและไม่รายงานข้อผิดพลาด | `eslint .`, `tsc --noEmit`, `bun test` (`bun test v1.2.16`): 33 pass, 0 fail, 77 expect() calls | ผ่าน |
| `git status --short` / `git diff --check` | ไม่มีปัญหาช่องว่าง และไม่ stage ไฟล์ `.sqlite` | ไม่มี error ช่องว่าง (มีเฉพาะ warning LF/CRLF) และไม่มีไฟล์ `.sqlite` ถูก stage | ผ่าน |

## สิ่งที่ยังไม่ได้ตรวจ / ข้อจำกัด
- ยังไม่ได้สร้าง endpoint สำหรับสั่งซื้อสินค้า
- ยังไม่ได้ตรวจการสื่อสารผ่าน HTTP ระหว่าง Order และ Catalog (เป็นแผนสำหรับ Week 10)
- `drizzle-kit migrate` CLI บนเครื่องแจ้งให้ติดตั้ง `better-sqlite3` หรือ `@libsql/client` จึงใช้ `bun:sqlite` รันไฟล์ SQL migration โดยตรงเพื่อไม่แก้ไข `package.json`

## คำตอบตรวจความเข้าใจรายบุคคล
- ชื่อ / เลขที่: [กรอกชื่อเล่น / เลขที่ของคุณ]
- **Action 1 (ทำไม Order จึงเก็บชื่อและราคา ณ เวลาสั่งซื้อ):** เพื่อเป็น snapshot ป้องกันไม่ให้ประวัติคำสั่งซื้อเปลี่ยนตามเมื่อ Catalog แก้ไขราคาหรือชื่อสินค้าในอนาคต
- **Action 2 (หาก Order นำ schema สินค้าของ Catalog มาใช้โดยตรงจะกระทบอย่างไร):** ทำให้เกิด coupling ข้ามขอบเขตบริการ หาก Catalog เปลี่ยนโครงสร้างตาราง Order จะพังตาม และเสียอิสระในการดูแลข้อมูลกับ deploy แยกกัน
- **Action 3 (health check ตอบ 200 บอกอะไรได้ และยังไม่พิสูจน์อะไร):** บอกได้ว่า process ทำงานอยู่และเปิดเชื่อมต่อฐานข้อมูลของตนเองได้ (`SELECT 1`) แต่ยังไม่พิสูจน์ว่า workflow การสั่งซื้อหรือการสื่อสารข้าม Service ทำงานได้
- Feedback จากผู้สอน: [เว้นไว้ให้ผู้สอน]

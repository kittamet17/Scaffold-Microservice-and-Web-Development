# Week 9 Checkpoint Record

- **ชื่อผู้เรียน / Week:** เดียว / 7 / Week 9
- **branch:** `week9` | **browser / OS:** Chrome / Windows 11
- **คำสั่งที่รัน:**
  - `bun run check`
  - `bunx playwright test` (รวม `e2e/week9-api-client.spec.ts` และ `e2e/week8-order-flow.spec.ts`)
  - `Select-String -Path web/src/lib/api/week9OrdersClient.ts, web/src/routes/week8/+page.svelte -Pattern "bun:sqlite|drizzle-orm|microservices/"` (ใช้แทน `rg` เนื่องจากไม่มี ripgrep ในเครื่อง)
  - `bun run dev` (ทดสอบจริงที่ `http://localhost:5173/week8`)
- **output จริง:**
  - `bun run check`: 0 errors, 0 warnings
  - E2E tests: 35 passed
  - Dependency check (`Select-String`): 0 matches (ไม่พบ `bun:sqlite`, `drizzle-orm`, หรือ `microservices/`)
  - Dev server: ทำงานได้ปกติทั้งกรณี 201, client validation, pending และ network error (Offline)

## รายการกรณีตรวจ

| กรณีตรวจ | ผลที่คาด | ผลจริง | สถานะ | หลักฐานหรือ trace path | ข้อจำกัด |
| :--- | :--- | :--- | :--- | :--- | :--- |
| ข้อมูลถูกต้อง (Notebook 12900 satang, จำนวน 2 / Pen 2500 satang) | ส่ง `POST /api/week8/orders` พร้อม `productId` และ `quantity` ผ่าน API client; หน้าแสดงผลสำเร็จ | ส่งผ่าน `week9OrdersClient.ts:43` ได้ HTTP `201` และหน้าแสดง "สั่งซื้อสำเร็จ" (เช่น `ORD-438604 (CREATED)`, รวม 25800 satang) | ผ่าน | DevTools Network screenshot (`image_ece99a.png`), `e2e/week9-api-client.spec.ts` | ทดสอบกับ mock handler ยังไม่ได้ตรวจ service จริง |
| ข้อมูลไม่ผ่าน client validation (เช่น กรอก `1000`) | ไม่ส่ง request และแสดงข้อความให้แก้ไข | แสดงข้อความ "กรุณาระบุจำนวนตั้งแต่ 1 ถึง 99" และไม่มี request `orders` ถูกส่งในแท็บ Network | ผ่าน | DevTools Network screenshot (`image_ece5d5.png`), `e2e/week9-api-client.spec.ts` | - |
| HTTP 422 / 500 | หน้าแสดง HTTP error และเปิดให้ลองใหม่ได้ | แสดงข้อความ HTTP error และเปิดให้ผู้ใช้ลองส่งใหม่ได้ | ผ่าน | `e2e/week9-api-client.spec.ts` (Playwright mock response) | เป็น response จำลอง ยังไม่ได้ตรวจ service จริง |
| `route.abort` / Network error (Offline) | หน้าแสดง network error แยกจาก HTTP 500 | แสดงข้อความ "เชื่อมต่อไม่สำเร็จ (network error) กรุณาตรวจสอบการเชื่อมต่อแล้วลองใหม่" แยกจาก HTTP 500 และปุ่มกลับมาใช้งานได้ (`(failed) net::E...`) | ผ่าน | DevTools Offline screenshot (`image_ecddde.png`), `e2e/week9-api-client.spec.ts` | - |
| ระหว่างรอ response (pending) | แสดงสถานะ pending และ disable UI ป้องกันกดซ้ำ | ช่องเลือกสินค้า, จำนวน และปุ่มถูก `disabled` เปลี่ยนข้อความเป็น "กำลังส่งคำสั่งซื้อ..." และ Network ค้างสถานะ `(pending)` | ผ่าน | DevTools Slow 4G screenshot (`image_ece1be.png`) | - |

- **Mock target:** `/api/week8/orders` (mock handler เดิมใน `+server.ts` ไม่ได้แก้ไข)
- **real target และ owner/acceptance ที่ยังขาด:** ยังไม่ทราบ (รอการเชื่อมต่อและยืนยัน contract จากฝั่ง backend service จริง)
- **เหตุผลที่ยังไม่ switch:** ยังไม่มี real backend endpoint ที่พร้อมใช้งานในสัปดาห์นี้ จึงยังคงทดสอบผ่าน mock handler และ API client layer ตามขอบเขตของ Week 9
- **User flow โครงงาน (นัดหมายซ่อม: เลือกประเภทบริการ เช่น เปลี่ยนแบตเตอรี่):**
  - **Page:** หน้าสำหรับนัดหมายซ่อม (เช่น `web/src/routes/repair-appointments/+page.svelte` หรือหน้าที่ใช้สร้างการนัดหมาย)
  - **Component (ถ้ามี):** ฟอร์มเลือกประเภทบริการซ่อม (เช่น `BatteryReplacementForm` / dropdown เลือกบริการ เช่น เปลี่ยนแบตเตอรี่) และส่วนแสดงสถานะการนัดหมาย
  - **State owner:** `+page.svelte` (ดูแล state ของการเลือกบริการ, validation ฟอร์ม, สถานะ pending, และข้อความแจ้งผลสำเร็จ/ข้อผิดพลาด)
  - **Client:** API client module แยกเฉพาะสำหรับการนัดหมายซ่อม (เช่น `web/src/lib/api/repairAppointmentsClient.ts`) เพื่อรับผิดชอบการเรียก `fetch` ไปยัง endpoint
  - **Mock/contract readiness:** พร้อมใช้งานระดับแนวคิด/mock สำหรับการเลือก resources ประเภทบริการ (เช่น เปลี่ยนแบตเตอรี่) แต่ยังรอการยืนยัน schema/contract และ endpoint จริงจากฝั่ง backend service ก่อน switch จาก mock
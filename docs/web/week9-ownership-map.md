# Ownership map
Page และ state: `web/src/routes/week8/+page.svelte` ดูแล form, client validation, state ของ UI (`idle`, `submitting`, `success`, `error`) และเรียกใช้ API client แทนการเรียก Fetch โดยตรง
API client: `web/src/lib/api/week9OrdersClient.ts` ส่ง request ด้วย POST ไปที่ Web mock และแปลงผลลัพธ์เป็น success, HTTP error หรือ network error โดยไม่เก็บ form state และไม่ยุ่งกับ DOM
Web mock: `web/src/routes/api/week8/orders/+server.ts` เป็น Web-owned mock endpoint (`POST /api/week8/orders`) ตรวจ input ฝั่ง server และตอบกลับตาม contract เดิม (`week8-web-mock-v1`) โดยไม่อ่าน SQLite และไม่แก้ไฟล์นี้
Component: ยังไม่แยกในแบบฝึกนี้ เพราะ form ใช้ในหน้าเดียว การแยกโดยไม่มีเหตุผลจะทำให้กระจาย state
Request body: `{ productId, quantity }` โดย `productId` เป็น `string` และ `quantity` เป็น `number` เท่านั้น (ไม่ส่ง `price`, `total`, `ownerId` หรือ `status`)
Response และข้อผิดพลาด:
- success: mock ตอบ `201` พร้อมข้อมูล (`orderId`, `orderStatus`, `productName`, `unitPriceSatang`, `quantity`, `totalPriceSatang`) แล้ว page แสดงผลสำเร็จ
- HTTP error: mock ตอบ `422` หรือ `500` client ส่ง status และรายละเอียดให้ page แสดงข้อผิดพลาด HTTP error
- network error: ไม่ได้รับ HTTP response เช่น การเชื่อมต่อล้มเหลว (`route.abort`) client ส่งผล network error ให้ page แสดงข้อผิดพลาดเครือข่าย

# Acceptance cases
กรณี | ข้อมูลเข้า | ส่ง request หรือไม่ | ผลที่คาดบนหน้าจอ
ข้อมูลถูกต้อง (Notebook) | `Notebook` (12900 satang), `quantity` = 2 | ส่ง request | mock ตอบ 201 และหน้าแสดงผลสำเร็จ (รวม 25800 satang)
ข้อมูลถูกต้อง (Pen) | `Pen` (2500 satang), `quantity` = 3 | ส่ง request | mock ตอบ 201 และหน้าแสดงผลสำเร็จ (รวม 7500 satang)
ข้อมูลไม่ผ่าน client validation | `quantity` ว่าง หรือไม่อยู่ในช่วง 1–99 | ไม่ส่ง request | หน้าแสดงข้อความให้แก้ไขข้อมูล
ข้อมูลไม่ผ่าน mock validation | ผ่าน client validation แต่ mock ตอบ 422 | ส่ง request | หน้าแสดงข้อความ HTTP error
mock ตอบ 500 | ข้อมูลถูกต้อง แต่ mock ตอบ 500 | ส่ง request | หน้าแสดงข้อความ HTTP error และให้ลองใหม่ได้
การเชื่อมต่อล้มเหลว | ข้อมูลถูกต้อง แต่เกิด `route.abort` | ส่ง request (ไม่ได้รับ response) | หน้าแสดงข้อความ network error แยกจาก HTTP 500

# Contract และ changeover
ปลายทาง mock: `POST /api/week8/orders` (`week8-web-mock-v1`) | contract จริง: ยังไม่ accepted | หลักฐานที่ต้องมี: เจ้าของ service และผู้ใช้บริการตรวจและยอมรับ URL, รูปแบบข้อมูล (request/response schema), error status และผลทดสอบ integration จริงร่วมกันก่อนเปลี่ยนจาก mock ไปยัง Microservice

Template ตรวจงาน Action 2:
- ไฟล์ที่สร้างหรือแก้:
  - `web/src/lib/api/week9OrdersClient.ts` (สร้างใหม่)
  - `web/src/routes/week8/+page.svelte` (แก้ไข)
  - `web/e2e/week9-api-client.spec.ts` (สร้างใหม่)
- หน้าที่ page และ UI state: `web/src/routes/week8/+page.svelte` ดูแล form, client validation (จำนวน 1–99), และ UI state (`idle`, `submitting`, `success`, `error`) โดยเรียกใช้ `createWeek8Order` แทนการเรียก `fetch` โดยตรง
- หน้าที่ client และ request body: `web/src/lib/api/week9OrdersClient.ts` ส่ง `POST /api/week8/orders` ด้วย body เฉพาะ `productId` (string) และ `quantity` (number) และแปลงผลตอบกลับเป็น success, HTTP error (พร้อม `status` และ `body`) หรือ network error
- ผลที่คาด: success `201` แสดงผลสำเร็จพร้อมยอดรวม (Notebook 12900 satang x 2 = 25800 satang, Pen 2500 satang x 3 = 7500 satang); HTTP error `422`/`500` แสดงข้อความผิดพลาดตาม status; network error (`route.abort`) แสดงข้อความเครือข่ายแยกจาก HTTP 500
- ขอบเขต mock/contract: ไม่มีการแก้ไข mock handler (`web/src/routes/api/week8/orders/+server.ts`), contract เดิม (`week8-web-mock-v1`), dependencies, lockfiles หรือเพิ่ม Microservice/SQLite
- ผลการตรวจ diff: [ใส่ผลจริงที่ได้จากการรัน `git diff` และ `git status --short`]

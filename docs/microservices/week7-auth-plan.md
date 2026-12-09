# Week 7 Authentication Plan

สถานะ: PROPOSED — local teaching fixture only

| Endpoint | Cookie / session | ผู้ใช้ / role | Status ที่คาด | Response body ที่คาด | ข้อมูลที่ห้ามคืน | เหตุผล |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GET /api/v1/week7/demo/product` | ไม่มี cookie | ไม่มี | 401 | `{"error":{"code":"UNAUTHENTICATED"}}` | รายการสินค้า | ยืนยันตัวตนไม่ได้ |
| `GET /api/v1/week7/demo/product` | `unknown` | ไม่มี | 401 | `{"error":{"code":"UNAUTHENTICATED"}}` | รายการสินค้า | ไม่พบ session |
| `GET /api/v1/week7/demo/product` | `week7-test-buyer` | `buyer-01` / `buyer` | 200 | `{"data":[{"id":"notebook","name":"สมุดบันทึก","priceSatang":12900,"available":true},{"id":"pen","name":"ปากกาสีน้ำเงิน","priceSatang":2500,"available":false}]}` | ข้อมูล admin audit | มีสิทธิ์ดูรายการสินค้า |
| `GET /api/v1/week7/demo/product` | `week7-test-admin` | `admin-01` / `admin` | 200 | `{"data":[{"id":"notebook","name":"สมุดบันทึก","priceSatang":12900,"available":true},{"id":"pen","name":"ปากกาสีน้ำเงิน","priceSatang":2500,"available":false}]}` | ข้อมูล admin audit จาก endpoint นี้ | มีสิทธิ์ดูรายการสินค้า |
| `GET /api/v1/week7/demo/admin/audit` | ไม่มี cookie | ไม่มี | 401 | `{"error":{"code":"UNAUTHENTICATED"}}` | ข้อมูล admin audit | ยืนยันตัวตนไม่ได้ |
| `GET /api/v1/week7/demo/admin/audit` | `unknown` | ไม่มี | 401 | `{"error":{"code":"UNAUTHENTICATED"}}` | ข้อมูล admin audit | ไม่พบ session |
| `GET /api/v1/week7/demo/admin/audit` | `week7-test-buyer` | `buyer-01` / `buyer` | 403 | `{"error":{"code":"FORBIDDEN"}}` | ข้อมูล admin audit | รู้ตัวตนแล้วแต่ไม่มีสิทธิ์ |
| `GET /api/v1/week7/demo/admin/audit` | `week7-test-admin` | `admin-01` / `admin` | 200 | `{"data":{"allowed":true}}` | ข้อมูลอื่นนอกขอบเขต | มีสิทธิ์ |

## คำอธิบายรายบุคคล: เหตุใด `buyer` ที่มี session ถูกต้องจึงได้ `403` ที่หน้า `/admin/audit`
* **ยืนยันตัวตน (Authentication):** เมื่อส่ง `Cookie: demo_session=week7-test-buyer` ระบบค้นพบข้อมูลผู้ใช้ `buyer-01` จึงรู้ตัวตนผู้เรียกและไม่ตอบกลับ `401 UNAUTHENTICATED`
* **ตรวจสอบสิทธิ์ (Authorization):** Endpoint `GET /api/v1/week7/demo/admin/audit` กำหนดสิทธิ์เฉพาะ `role: "admin"` เท่านั้น เมื่อระบบตรวจสอบพบว่า `currentUser.role` เป็น `buyer` จึงปฏิเสธคำขอด้วย `403 FORBIDDEN` โดยไม่เปิดเผยข้อมูลภายใน
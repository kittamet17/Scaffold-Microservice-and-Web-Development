# Week 7 Authentication Demo Contract (v1)

สถานะ: `PROPOSED — local teaching fixture only`

## Endpoint: `GET /api/v1/week7/demo/product`

| Cookie / session | ผู้ใช้ / role | Status ที่คาด | Response body ที่คาด | ข้อมูลที่ห้ามคืน |
| :--- | :--- | :--- | :--- | :--- |
| ไม่มี cookie | ไม่มี | 401 | `{"error":{"code":"UNAUTHENTICATED"}}` | รายการสินค้า |
| unknown | ไม่มี | 401 | `{"error":{"code":"UNAUTHENTICATED"}}` | รายการสินค้า |
| session ถูกต้อง (`week7-test-buyer`) | `buyer-01` / `buyer` | 200 | `{"data":[{"id":"notebook","name":"สมุดบันทึก","priceSatang":12900,"available":true},{"id":"pen","name":"ปากกาสีน้ำเงิน","priceSatang":2500,"available":false}]}` | ข้อมูล admin audit |
| session ถูกต้อง (`week7-test-admin`) | `admin-01` / `admin` | 200 | `{"data":[{"id":"notebook","name":"สมุดบันทึก","priceSatang":12900,"available":true},{"id":"pen","name":"ปากกาสีน้ำเงิน","priceSatang":2500,"available":false}]}` | ข้อมูล admin audit จาก endpoint นี้ |

## Endpoint: `GET /api/v1/week7/demo/admin/audit`

| Cookie / session | ผู้ใช้ / role | Status ที่คาด | Response body ที่คาด | ข้อมูลที่ห้ามคืน |
| :--- | :--- | :--- | :--- | :--- |
| ไม่มี cookie | ไม่มี | 401 | `{"error":{"code":"UNAUTHENTICATED"}}` | ข้อมูล admin audit |
| unknown | ไม่มี | 401 | `{"error":{"code":"UNAUTHENTICATED"}}` | ข้อมูล admin audit |
| session ถูกต้อง (`week7-test-buyer`) | `buyer-01` / `buyer` | 403 | `{"error":{"code":"FORBIDDEN"}}` | ข้อมูล admin audit |
| session ถูกต้อง (`week7-test-admin`) | `admin-01` / `admin` | 200 | `{"data":{"allowed":true}}` | ข้อมูลอื่นนอกขอบเขต |

**ข้อจำกัด:** เป็นข้อเสนอ demo เท่านั้น ยังไม่ได้รับรอง ไม่ใช่ระบบ login จริง และไม่มีการส่ง contract นี้ให้ Web ใช้

---

### อธิบายได้ว่าทำไม `buyer` ที่มี session จึงได้ `403` จาก `admin audit`

เพราะระบบยืนยันตัวตน (Authentication) ได้แล้วว่าผู้ส่งคำขอคือ `buyer` จึงไม่ตอบ `401 Unauthorized` แต่เมื่อตรวจสิทธิ์ (Authorization) ของ route `admin audit` พบว่ากำหนดให้เข้าถึงได้เฉพาะบทบาท `admin` เท่านั้น `buyer` จึงไม่มีสิทธิ์และถูกปฏิเสธด้วย `403 Forbidden`
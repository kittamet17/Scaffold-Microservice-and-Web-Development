# Week 7 Authentication Plan

สถานะ: PROPOSED — local teaching fixture only

| Endpoint | Cookie / session | ผู้ใช้ / role | Status ที่คาด | Response body ที่คาด | ข้อมูลที่ห้ามคืน | เหตุผล |
| :--- | :--- | :--- | :---: | :--- | :--- | :--- |
| GET /api/v1/week7/demo/resources | ไม่มี cookie | ไม่มี | 401 | `{"error":{"code":"UNAUTHENTICATED"}}` | รายการสินค้า | ยืนยันตัวตนไม่ได้ |
| GET /api/v1/week7/demo/resources | unknown | ไม่มี | 401 | `{"error":{"code":"UNAUTHENTICATED"}}` | รายการสินค้า | ระบบไม่รู้จัก session ไม่รู้ว่าเป็นใคร |
| GET /api/v1/week7/demo/resources | session ถูกต้อง | buyer | 200 | `{"data":[{"id":"res-201","code":"ADP-USB-C-01","name":"USB-C Adapter"},{"id":"res-202","code":"KBD-WL-02","name":"Wireless Keyboard"}]}` | ข้อมูล admin audit | ยืนยันตัวตนแล้ว ดูสินค้าได้ |
| GET /api/v1/week7/demo/resources | session ถูกต้อง | admin | 200 | `{"data":[{"id":"res-201","code":"ADP-USB-C-01","name":"USB-C Adapter"},{"id":"res-202","code":"KBD-WL-02","name":"Wireless Keyboard"}]}` | ข้อมูล admin audit จาก endpoint นี้ | ยืนยันตัวตนแล้ว ดูสินค้าได้ |
| GET /api/v1/week7/demo/admin/audit | ไม่มี cookie | ไม่มี | 401 | `{"error":{"code":"UNAUTHENTICATED"}}` | ข้อมูล admin audit | ยืนยันตัวตนไม่ได้ |
| GET /api/v1/week7/demo/admin/audit | unknown | ไม่มี | 401 | `{"error":{"code":"UNAUTHENTICATED"}}` | ข้อมูล admin audit | ระบบไม่รู้ว่าเป็นใคร |
| GET /api/v1/week7/demo/admin/audit | session ถูกต้อง | buyer | 403 | `{"error":{"code":"FORBIDDEN"}}` | ข้อมูล admin audit | ยืนยันตัวตนแล้วแต่ไม่มีสิทธิ์ (ไม่ใช่ admin) |
| GET /api/v1/week7/demo/admin/audit | session ถูกต้อง | admin | 200 | `{"data":{"allowed":true}}` | ข้อมูลอื่นนอกขอบเขต | มีสิทธิ์ admin |
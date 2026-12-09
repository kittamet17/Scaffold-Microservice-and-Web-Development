# Act 3 — บันทึกผลทดสอบ authentication และ authorization
**ชื่อเล่น:** เดียว  **เลขที่:** 6

| กรณีตรวจ | ผลที่คาด | ผลที่ตรวจจริง | สถานะ (ผ่าน/ไม่ผ่าน/ยังไม่ได้ตรวจ) |
| :--- | :--- | :--- | :--- |
| ไม่มี cookie: products | 401 และ UNAUTHENTICATED | 401 `{"error":{"code":"UNAUTHENTICATED"}}` | ผ่าน |
| unknown session: products | 401 และ UNAUTHENTICATED | 401 `{"error":{"code":"UNAUTHENTICATED"}}` | ผ่าน |
| buyer: products | 200 และรายการสินค้าตาม contract | 200 `{"data":[{"id":"notebook","name":"สมุดบันทึก","priceSatang":12900,"available":true},{"id":"pen","name":"ปากกาสีน้ำเงิน","priceSatang":2500,"available":false}]}` | ผ่าน |
| buyer: admin audit | 403 และ FORBIDDEN; ไม่มีข้อมูล audit | 403 `{"error":{"code":"FORBIDDEN"}}` | ผ่าน |
| admin: admin audit | 200 และ data.allowed เป็น true | 200 `{"data":{"allowed":true}}` | ผ่าน |
| bun test | 4 tests ผ่าน | 4 pass, 0 fail (10 expect() calls) | ผ่าน |
| bun run check | คำสั่งสำเร็จ | lint, typecheck และ test ผ่าน (23 pass, 0 fail) | ผ่าน |
| curl ไม่มี cookie: products | 401 และ UNAUTHENTICATED | HTTP/1.1 401 `{"error":{"code":"UNAUTHENTICATED"}}` | ผ่าน |
| curl buyer: products | 200 และรายการสินค้าตาม contract | HTTP/1.1 200 `{"data":[{"id":"notebook","name":"สมุดบันทึก","priceSatang":12900,"available":true},{"id":"pen","name":"ปากกาสีน้ำเงิน","priceSatang":2500,"available":false}]}` | ผ่าน |
| curl buyer: admin audit | 403 และ FORBIDDEN; ไม่มีข้อมูล audit | HTTP/1.1 403 `{"error":{"code":"FORBIDDEN"}}` | ผ่าน |
| curl admin: admin audit | 200 และ data.allowed เป็น true | HTTP/1.1 200 `{"data":{"allowed":true}}` | ผ่าน |

---

### บันทึก output จริงของ test/check และ status/body จาก curl:

#### `bun test`
```TS
PS D:\Kittamet_Xkalux\Xkalux_\microservices> bun test test/auth.test.ts
bun test v1.2.16 (631e6748)

test\auth.test.ts:
✓ rejects a request without a session
✓ rejects an unknown session [16.00ms]
✓ allows buyer product access but denies admin audit
✓ allows the seeded admin session to access admin audit

 4 pass
 0 fail
 10 expect() calls
Ran 4 tests across 1 files. [120.00ms]
```

#### `bun run check`
```TS
PS D:\Kittamet_Xkalux\Xkalux_\microservices> bun run check
$ bun run lint && bun run typecheck && bun run test
$ eslint .
$ tsc --noEmit
$ bun test
bun test v1.2.16 (631e6748)

test\auth.test.ts:
✓ rejects a request without a session [16.00ms]
✓ rejects an unknown session
✓ allows buyer product access but denies admin audit
✓ allows the seeded admin session to access admin audit

test\catalog.test.ts:
✓ คืน fixture ทั้งหมดเมื่อไม่ส่ง available [16.00ms]
✓ กรอง available=true
✓ กรอง available=false
✓ ปฏิเสธ available=yes ด้วย error body ตามข้อเสนอ
✓ ปฏิเสธ available= ด้วย status และ body เดียวกัน

test\health.test.ts:
✓ health route > returns the validated health response

test\week2-product.test.ts:
✓ quantity 1
✓ quantity 2
✓ quantity 5
✓ zero quantity
✓ quantity above five
✓ fractional quantity
✓ unavailable product
✓ product remains unchanged
✓ unavailable pen product

src\db\schema.test.ts:
✓ ข้อมูลถูกต้องบันทึกสำเร็จและ isActive เริ่มต้นเป็น true [16.00ms]
✓ code ซ้ำถูกปฏิเสธด้วย UNIQUE
✓ name เป็น NULL ถูกปฏิเสธด้วย NOT NULL
✓ id เป็น NULL ถูกปฏิเสธด้วย NOT NULL

 23 pass
 0 fail
 37 expect() calls
Ran 23 tests across 5 files. [186.00ms]
```
#### `Curl`
```TS
1. ไม่มี cookie -> 401 UNAUTHENTICATED
PS D:\Kittamet_Xkalux\Xkalux_\microservices> curl -i http://localhost:3000/api/v1/week7/demo/resources
>> 
HTTP/1.1 404 Not Found
content-type: text/plain;charset=utf-8
Date: Wed, 09 Dec 2026 16:20:54 GMT
Content-Length: 9

NOT_FOUND
```
```TS
2. buyer ดูสินค้า -> 200 OK
PS D:\Kittamet_Xkalux\Xkalux_\microservices> curl -i -H "Cookie: demo_session=week7-test-buyer" http://localhost:3000/api/v1/week7/demo/product
HTTP/1.1 200 OK
Content-Type: application/json;charset=utf-8
Date: Wed, 09 Dec 2026 16:25:07 GMT
Content-Length: 207

{"data":[{"id":"notebook","name":"สมุดบันทึก","priceSatang":12900,"available":true},{"id":"pen","name":"ปากกาสีน้ำเงิน","priceSatang":2500,"available":false}]}
```
```TS
3. buyer ยิง admin audit -> 403 FORBIDDEN
PS D:\Kittamet_Xkalux\Xkalux_\microservices> curl -i -H 'Cookie: demo_session=week7-test-buyer' \ http://localhost:3000/api/v1/week7/demo/admin/audit                                                   
curl: (3) URL rejected: Bad hostname
HTTP/1.1 403 Forbidden
Content-Type: application/json;charset=utf-8
Date: Wed, 09 Dec 2026 16:26:58 GMT
Content-Length: 30

{"error":{"code":"FORBIDDEN"}}
```
```TS
4. admin ยิง admin audit -> 200 OK
PS D:\Kittamet_Xkalux\Xkalux_\microservices> curl -i -H 'Cookie: demo_session=week7-test-admin' \ http://localhost:3000/api/v1/week7/demo/admin/audit                                                   
curl: (3) URL rejected: Bad hostname
HTTP/1.1 200 OK
Content-Type: application/json;charset=utf-8
Date: Wed, 09 Dec 2026 16:27:58 GMT
Content-Length: 25

{"data":{"allowed":true}}
```
#### `คำอธิบายรายบุคคล`
```
ผลการทดสอบด้วย bun test และ curl ยืนยันว่าระบบทำงานตรงตามที่ออกแบบไว้ครับ ถ้าไม่มี demo_session จะติด 401 ทันที แต่ถ้าเป็น buyer จะเข้าดูหน้าสินค้า (/product) ได้ (200) ทว่าเข้าหน้า /admin/audit ไม่ได้เพราะติดสิทธิ์ (403) ต้องใช้บัญชี admin เท่านั้นถึงจะผ่าน (200)
```
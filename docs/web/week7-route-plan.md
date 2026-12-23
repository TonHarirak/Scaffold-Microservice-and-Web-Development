# Week 7 Route Plan

## Action 1

### Route plan

| URL | ไฟล์หน้า | แหล่งข้อมูล | เมนูร่วม | ผลที่คาดว่าจะเห็น |
|---|---|---|---|---|
| `/week7` | `web/src/routes/week7/+page.svelte` | `web/static/week7/resources.json` โหลดผ่าน `+page.ts` | `web/src/routes/week7/+layout.svelte` | เห็นเมนู รายการ USB-C Adapter และ Wireless Keyboard สถานะ และปุ่มเข้า/ออกจากระบบตัวอย่าง |
| `/week7/account` | `web/src/routes/week7/account/+page.svelte` | ไม่มี | `web/src/routes/week7/+layout.svelte` | เห็นเมนูเดียวกัน และข้อความว่าเป็นหน้าบัญชีตัวอย่างที่ยังไม่ตรวจสิทธิ์ |

### Page outline

**`/week7`**
1. เมนูร่วม มีลิงก์ไปหน้าทรัพยากรและหน้าบัญชี
2. หัวข้อหน้า
3. ข้อความสถานะ และปุ่มเข้าสู่ระบบ/ออกจากระบบตัวอย่าง
4. รายการ resources หรือข้อความเมื่อไม่มีข้อมูลหรือโหลดไม่สำเร็จ

**`/week7/account`**
1. เมนูร่วมเหมือนหน้าแรก
2. หัวข้อหน้าบัญชีตัวอย่าง
3. ข้อความว่าเปิด URL นี้ได้โดยตรงแม้ยังไม่ได้กด login

### DOM map

| ส่วนของหน้า | HTML element | อยู่ในไฟล์ |
|---|---|---|
| เมนูร่วม | `<nav>` และ `<a>` | `week7/+layout.svelte` |
| หัวข้อหน้า | `<h1>` | `+page.svelte` ของแต่ละหน้า |
| รายการ resources | `<ul>` และ `<li>` | `week7/+page.svelte` |
| ข้อความสถานะและข้อผิดพลาด | `<p>` | `week7/+page.svelte` |
| ปุ่มเข้า/ออกจากระบบตัวอย่าง | `<button>` | `week7/+page.svelte` |
| คำอธิบายหน้าบัญชี | `<p>` | `week7/account/+page.svelte` |

### คำอธิบายแผน

- `/week7/account` มาจากโฟลเดอร์ `web/src/routes/week7/account` เพราะ SvelteKit ใช้ชื่อโฟลเดอร์ใต้ `src/routes` เป็น URL และใช้ `+page.svelte` เป็นหน้าเว็บ
- เมนูอยู่ใน `+layout.svelte` เพราะทั้งสองหน้าใช้ร่วมกัน เขียนครั้งเดียวแก้ที่เดียว

## Action 2 — ผลการตรวจ

| กรณีที่ตรวจ | ผลที่คาด | ผลที่ตรวจจริง | สถานะ |
|---|---|---|---|
| หน้า `/week7` | เห็นเมนูและรายการสินค้า | เห็น USB-C Adapter และ Wireless Keyboard | ผ่าน |
| ปุ่มเข้า/ออกจากระบบตัวอย่าง | ข้อความสถานะเปลี่ยน | ข้อความและปุ่มเปลี่ยนทั้งสองครั้ง | ผ่าน |
| ข้อมูลว่าง `[]` | แจ้งว่าไม่มีรายการ | ไม่พบ resources ใน mock | ผ่าน |
| `isActive` เป็น `"true"` | แจ้งข้อผิดพลาด | ข้อมูลตัวอย่างไม่ตรงรูปแบบ | ผ่าน |
| JSON ขาด `]` | แจ้งข้อผิดพลาด | โหลดข้อมูลตัวอย่างไม่สำเร็จ | ผ่าน |
| เปิด `/week7/account` โดยตรง | เห็นหน้าบัญชีตัวอย่าง | เปิดได้โดยไม่ต้อง login | ผ่าน |

- **load:** `+page.ts` ใช้ `fetch` อ่าน `/week7/resources.json` ซึ่งเป็น mock ของเว็บเอง แล้วส่ง `state`, `resources`, `message` ให้หน้าเว็บ
- **การตรวจข้อมูล:** `isResourceList` เช็กว่าเป็น array และทุกรายการมี `id`, `code`, `name` เป็นข้อความ และ `isActive` เป็น boolean
- **ข้อจำกัดของ demo:** ปุ่ม login เปลี่ยนแค่ข้อความบนหน้าจอ ไม่ได้ตรวจสิทธิ์จริง


## Action 3 — ผลการทดสอบ

- วันที่ตรวจ: 23/12/2026
- คำสั่ง: `bun run test:e2e -- e2e/week7-routing-load.spec.ts` (รันที่ `web/`)
- ผลที่คาด:  ทั้ง 7 เทสต์ผ่าน
- ผลจริง:  7 passed (2.1s) ก่อนหน้านี้มันรันไม่ผ่านเพราะยังไม่ได้ติดตั้งเบราว์เซอร์ของ Playwright จึงรัน `bunx playwright install --with-deps chromium` แล้วทดสอบใหม่

```
Running 7 tests using 2 workers

  ✓  1 [chromium] › e2e/week7-routing-load.spec.ts:3:0 › loads layout and resources from the Web mock (291ms)
  ✓  2 [chromium] › e2e/week7-routing-load.spec.ts:18:0 › demo login changes UI state and can sign out (361ms)
  ✓  3 [chromium] › e2e/week7-routing-load.spec.ts:32:0 › account preview is directly accessible and not protected (195ms)
  ✓  4 [chromium] › e2e/week7-routing-load.spec.ts:41:0 › shows empty state from an empty fixture on client navigation (254ms)
  ✓  5 [chromium] › e2e/week7-routing-load.spec.ts:50:0 › shows an HTTP error for a missing fixture response (226ms)
  ✓  6 [chromium] › e2e/week7-routing-load.spec.ts:59:0 › shows a network error when the fixture request is aborted (205ms)
  ✓  7 [chromium] › e2e/week7-routing-load.spec.ts:66:0 › rejects JSON with the wrong shape (211ms)

  7 passed (2.1s)

```

- คำสั่ง: `bun run check` (รันที่ `web/`)
- ผลจริง:  ผ่านทั้งหมด svelte-check พบ 0 errors และ 0 warnings, เทสต์ 36 passed

```
taton@DESKTOP-V91R5DM:~/course-work/Scaffold-Microservice-and-Web-Development/web$ bun run check
Running 36 tests using 2 workers
  36 passed (5.7s)

To open last HTML report run:

  npx playwright show-report

```

- คำตอบเรื่องการเปิด account โดยตรง: เปิด `/week7/account` ได้เลยโดยไม่ต้อง login เพราะหน้านี้ไม่มีโค้ดตรวจว่าผู้ใช้เป็นใครหรือมีสิทธิ์หรือไม่ ปุ่มเข้าสู่ระบบตัวอย่างเปลี่ยนแค่ข้อความบนหน้าจอ ถ้าจะป้องกันจริงต้องตรวจสิทธิ์ที่ฝั่ง server ก่อนส่งข้อมูล
# TodoMVC Playwright Automation Test Suite

Automated test suite for [TodoMVC React](https://demo.playwright.dev/todomvc/#/) using Playwright + JavaScript.

## How to Set Up 

### 1. ติดตั้ง Node.js

- เข้า https://nodejs.org
- Download version **LTS** (แนะนำ v20 ขึ้นไป)
- Windows: download ไฟล์ .msi แล้ว double-click ติดตั้ง กด Next ไปเรื่อยๆ
- Mac: download ไฟล์ .pkg แล้ว double-click ติดตั้ง
- ตรวจสอบว่าติดตั้งสำเร็จ:

```bash
node --version    # tested on v20.17.0
npm --version     # v11.0.4
```

### 2. Clone Repository

```bash
git clone https://github.com/Chnpng/playwright-todomvc.git
cd playwright-todomvc
```

### 3. ติดตั้ง Dependencies

```bash
npm install
```

Lib ที่ใช้ (ติดตั้งอัตโนมัติผ่าน npm install):

| Library | Version | ทำหน้าที่ |
|---------|---------|-----------|
| @playwright/test | ^1.52.0 | Testing framework + browser automation |

### 4. ติดตั้ง Browsers สำหรับ Playwright

```bash
npx playwright install
```

จะ download Chromium และ Firefox สำหรับ Playwright ใช้รัน test

### 5. รัน Tests

```bash
# รัน test ทั้งหมด (headless — ไม่เปิด browser ให้เห็น)
npx playwright test

# รัน test แบบเปิด browser ให้เห็น
npx playwright test --headed

# รันเฉพาะ test ที่ต้องการ
npx playwright test -g "TC-01"

# รันเฉพาะ browser เดียว
npx playwright test --project=chromium

# ดู HTML report หลังรัน
npx playwright show-report
```

---

## Test Cases Design

### Test Cases ทั้งหมด 27 TCs แบ่ง 8 modules

| Module | TCs | ทดสอบอะไร | ทำไมต้องทดสอบ |
|--------|-----|-----------|---------------|
| Add Todo | TC-01 ~ TC-08 | เพิ่ม todo: ปกติ, ว่าง, อักขระพิเศษ, ข้อความยาว, ภาษาไทย | core feature — ถ้าเพิ่มไม่ได้ ทั้งระบบใช้ไม่ได้ |
| Complete Todo | TC-09 ~ TC-12 | Toggle single, toggle all, unmark | ต้องเปลี่ยนสถานะได้ทั้งทีละอัน + ทั้งหมด |
| Edit Todo | TC-13 ~ TC-15 | Double-click แก้ไข, ลบด้วยค่าว่าง, Escape ยกเลิก | user ต้องแก้ไขได้ + ยกเลิกได้ |
| Delete Todo | TC-16 ~ TC-17 | ลบด้วยปุ่ม X, ลบทั้งหมดทีละอัน | core feature |
| Filter | TC-18 ~ TC-20 | All / Active / Completed | ต้องกรองได้ถูกต้อง ไม่แสดง item ผิดกลุ่ม |
| Clear Completed | TC-21 ~ TC-22 | ลบ completed ทั้งหมด, ซ่อนปุ่มเมื่อไม่มี completed | UX — ปุ่มไม่ควรแสดงถ้าไม่มีอะไรจะลบ |
| Item Count | TC-23 ~ TC-25 | จำนวนถูกต้อง, singular/plural (item/items) | ข้อความต้องถูกหลักภาษา |
| Persistence | TC-26 ~ TC-27 | ข้อมูลยังอยู่หลัง refresh | ข้อมูลต้องไม่หายเมื่อ reload หน้า |

### หลักการเลือก Test Cases

- **Positive test** — ใช้งานปกติต้อง pass (TC-01, TC-02, TC-09, ...)
- **Negative test** — input ผิดต้อง handle ได้ (TC-03 ว่าง, TC-04 spaces)
- **Edge case** — กรณีพิเศษ เช่น ข้อความยาว 500 ตัว (TC-06), อักขระพิเศษ (TC-05)
- **Cross-browser** — รันบน Chromium + Firefox เพื่อให้มั่นใจว่าทำงานได้ทุก browser

---

## Project Structure + Design Decisions

```
playwright-todomvc/
├── tests/
│   └── todo.spec.js          # Test suite (27 TCs)
├── pages/
│   └── TodoPage.js           # Page Object Model
├── fixtures/
│   └── todo-fixture.js       # Custom fixture
├── playwright.config.js      # Config (Chromium, Firefox)
├── package.json
└── README.md
```

### ทำไมออกแบบแบบนี้

**1. Page Object Model (POM) — แยก pages/ ออกจาก tests/**

เก็บ locator (วิธีหา element) และ action (วิธีใช้งาน) ไว้ใน TodoPage.js ถ้า UI เปลี่ยน เช่น dev เปลี่ยน class name → แก้ที่ TodoPage.js ที่เดียว ไม่ต้องแก้ทุก test

**2. Custom Fixture — แยก fixtures/**

ทุก test ต้องเปิดหน้าเว็บก่อน แทนที่จะเขียนซ้ำ 27 ครั้ง ใช้ fixture เตรียมให้อัตโนมัติ ลด code ซ้ำ + ถ้าขั้นตอนเตรียมเปลี่ยน แก้ที่ fixture ที่เดียว

**3. Config แยกไฟล์**

ตั้งค่า browser, URL, screenshot ไว้ที่เดียว ถ้าต้องเปลี่ยน URL หรือเพิ่ม browser → แก้ที่ config ไม่ต้องแก้ test

### ทำไมโครงสร้างนี้ยั่งยืน

- **เพิ่ม test ใหม่** → สร้างไฟล์ .spec.js ใหม่ใน tests/ ใช้ TodoPage เดิมได้เลย
- **เพิ่มหน้าใหม่** → สร้าง Page Object ใหม่ใน pages/
- **เพิ่ม browser** → เพิ่ม project ใน config ไม่ต้องแก้ test
- **ทำงานเป็นทีม** → แต่ละคนเขียน test คนละ module ไม่ conflict กัน

---

## Author

Chanipha — QA Challenge for bluePi Group Inc.

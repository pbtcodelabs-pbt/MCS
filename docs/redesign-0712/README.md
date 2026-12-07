# MCS — نیا ڈیزائن / نظام (مالک کے 12 نمونے، 7 دسمبر 2026)

> ⏸️ **ابھی شروع نہیں کرنا** — مالک کا حکم: «آج رات دو بجے کے بعد جب میں کہوں گا»۔ صرف محفوظ۔

## تصویریں
| فائل | کیا ہے |
|---|---|
| 01 | Change PIN — پرانا PIN، نیا PIN، تصدیق، «4 سے 6 ہندسے» |
| 02 | Create Your Account (پہلا نمونہ) — نام، موبائل + Verify OTP، ای میل، پاس ورڈ، Referral ID + Scan QR، Continue with Google |
| 03 | Add Your Business / Professional — قسم، نام، Category / Subcategory، مختصر تعارف 200، رابطہ / واٹس ایپ / ای میل، پتہ، District / Tehsil / City، لوگو، ویب سائٹ |
| 04 | Apply Business Subscription — کاروبار چنیں (MCS001B1)، ANNUAL Rs. 1,000، «Apply Subscription (Google Play Store)» |
| 05 | Add Public Place — تصویر 1080×350، Place Type / SubType، لینڈ لائن / موبائل / واٹس ایپ، Google Map لنک، District / City / Locality، Latitude / Longitude |
| 06 | Forgot PIN — رجسٹرڈ نمبر + پیدائش کا سال → نیا PIN |
| 07 | Google سے سائن اپ (3 قدم): اکاؤنٹ چنیں → نام / ای میل / تصویر خود، نمبر + PIN + تاریخ پیدائش → Account ID (MCS100567) |
| 08 | Create Your Account (حتمی نمونہ) — ضروری: نام، نمبر، PIN ×2؛ اضافی: ای میل، تصویر، تاریخ پیدائش (PIN بحالی کے لیے)؛ Continue with Google (Optional) |
| 09 | Business Category & Sub Category — 12 شعبے × 5 ذیلی |
| 10 | مکمل Database ERD — 27 ٹیبل (اکاؤنٹ / PIN / Google / ڈیوائس / رول، کاروبار، شعبے، تصاویر، Claims + Ownership History، Public Places، Districts / Tehsils، Subscriptions (Google Play)، Favorites، Chat، Notifications، Audit) |
| 11 | Add New Record — Business Information اور Place Information ساتھ ساتھ (Referral ID اختیاری، تصویر لازمی) |
| 12 | Hifz Pro رمضان کیلنڈر (حوالہ — MCS نہیں) |

## اندازہ: بڑی تبدیلی (چھوٹی نہیں)
- تقریباً پوری ایپ کا لاگ اِن / سائن اپ / کاروبار / پبلک پلیس / سبسکرپشن کا ڈھانچہ — نیا ڈیٹا ماڈل (ERD) + سرور (`/mcsauth`، `/mcsdir`…) کی تبدیلیاں۔
- مرحلوں میں کرنا ہوگا (ہر مرحلہ الگ ورژن، الگ جانچ):
  1. شعبے / ذیلی شعبے کی فہرست (09) + District → Tehsil → City (چھوٹا)
  2. PIN: بدلیں (01) + بھول گئے (06) + سائن اپ میں تاریخ پیدائش (08) — سرور پر بحالی
  3. سائن اپ کا نیا فارم (08) + Google سے سائن اپ (07)
  4. کاروبار کا فارم (03 / 11) + Public Place (05 / 11) — Lat/Long، نقشہ لنک
  5. سبسکرپشن (04) — صرف Google Play
  6. ERD کے باقی (Claims، Chat، Notifications، Audit) — بعد میں، الگ منظوری
- ⚠️ پالیسی سوال (مالک سے پوچھنا): 04 میں «Rs. 1,000» ایپ کے اندر — پکا اصول: ایپ میں قیمت صرف Google Play کی اپنی؛ «Verify OTP» (02) کے لیے SMS سروس / خرچ؛ «Scan QR»۔

## مالک کے فیصلے (7 دسمبر 2026، پرامپٹ سے پہلے)
- ❌ **OTP بالکل نہیں** (سائن اپ / PIN بھولنے — کہیں نہیں)۔
- ❌ **تاریخ پیدائش / پیدائش کا سال نہیں** — نہ سائن اپ میں، نہ PIN بحالی کے لیے (نمونے 06 / 07 / 08 میں ہے، مگر نہیں لگانا)۔
- 💳 **قیمت:** ایپ میں اپنی لکھی قیمت (Rs. 1,000) نہیں — صرف «▶️ Google Play سے سبسکرائب کریں — ایک سال»؛ قیمت دکھانی ہو تو صرف وہ جو Google Play Billing خود دیتا ہے (`getDetails` کی formatted price) — پالیسی کے مطابق۔
- 🐢 **آہستہ آہستہ، ایک طرف سے:** پہلے لاگ اِن / سائن اپ، پھر باقی — ہر مرحلہ پورا اور جانچا ہوا، آدھا کام نہیں۔ کام صرف رات 2 بجے کے بعد مالک کے کہنے پر۔
- ❓ پوچھنا: OTP اور تاریخ پیدائش کے بغیر PIN بھولنے پر بحالی کیسے — تجویز: «Continue with Google» والا اکاؤنٹ ہو تو اسی Gmail سے نیا PIN؛ ورنہ ہیلپ ڈیسک سے ایڈمن نیا PIN دے۔

## Claude کا تبصرہ (پرامپٹ `PROMPT.md` پر، 7 دسمبر)
- **حقیقت بمقابلہ پرامپٹ:** MCS اصل میں ایک بڑی `index.html` ویب ایپ ہے جو Play Store پر TWA میں چلتی ہے؛ ڈیٹا Firestore (NoSQL) + AIO worker (Cloudflare D1/SQLite: `/mcsauth`، `/mcsdir`، `/mcsdel`…) میں — SQL کی 27 ٹیبل والی ERD سیدھی نہیں لگتی؛ «نقشہ» کے طور پر لیں، ڈھانچہ موجودہ پر ہی بڑھے (پرامپٹ خود کہتا ہے: موجودہ stack رکھیں)۔
- **ٹکراؤ (مالک کا فیصلہ غالب):** (1) پرامپٹ §2 میں DOB سے PIN بحالی — مالک: تاریخ پیدائش نہیں → بحالی = Google والا اکاؤنٹ یا ایڈمن (ہیلپ ڈیسک)؛ (2) §7 «Rs. 1,000» — ایپ میں صرف Google Play کی اپنی قیمت؛ (3) OTP — نہیں (پرامپٹ بھی لازمی نہیں کہتا ✓)۔
- **پہلے سے موجود (دوبارہ نہ بنائیں):** MCS001 / AG001 IDs، Admin 1 / Admin 2، ایک بندہ ایک کاروبار (`one_biz`)، Google Play سبسکرپشن، ایکٹیویشن صرف ہیلپ ڈیسک سے، حذف ہر جگہ سے (`#mcsDel617`)، ضلع کی انگلش فہرست (`#mcsDist496`)، کمیشن صرف MCS Agent پورٹل میں ✓۔
- **⚠️ ٹکراؤ موجودہ اصول سے:** «ایک بندہ ایک کاروبار» بمقابلہ پرامپٹ کا ایجنٹ کئی کاروبار + Claim نظام — مالک سے پوچھنا۔
- **سب سے بڑے / خطرناک حصے:** Claims + ownership history، Chats، Notifications (push کے لیے FCM — نیا)، Audit Logs، Privacy / Terms (قانونی — مالک کی جانچ)۔
- **ترتیب (مالک: آہستہ، ایک طرف سے):** ① لاگ اِن / سائن اپ / PIN (بدلیں + بھول گئے) + Google → ② شعبے / ذیلی شعبے / ضلع → تحصیل → ③ کاروبار کا فارم → ④ Public Places (بغیر ملکیت) → ⑤ سبسکرپشن صفحہ → ⑥ Claims / Duplicate review → ⑦ Notifications / Chats / Audit → ⑧ پالیسی کے صفحات۔ ہر قدم: نیا ورژن + Playwright جانچ + Admin 1 کو دکھانا۔

## پیش رفت
- ✅ MCS#771 (7 دسمبر 2026): مرحلہ 1 کا پہلا حصہ — نیا «Create Your Account» (نمونہ 08 بغیر تاریخ پیدائش)؛ سرور: `wa` + `photo` (`/mcsauth signup`)۔ اگلا: Change PIN / Forgot PIN (نمونے 01 / 06، بغیر تاریخ پیدائش) + لاگ اِن صفحہ۔

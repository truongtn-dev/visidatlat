# Orcax Final

Source chuẩn để deploy Vercel — Next.js 14, font Google Sans, UI gốc Orcax, không chứa file HTML/static thừa.

## Yêu cầu

- Node.js 18+
- npm hoặc yarn

## Cài đặt & chạy

```bash
npm install
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000).

## Cấu hình gửi form Liên hệ vào Google Sheets

Form tại `/lien-he` gửi dữ liệu qua API nội bộ `POST /api/contact`, sau đó API forward sang webhook Google Sheets.

1. Tạo file `.env.local` ở root project với biến:

```bash
GOOGLE_SHEETS_WEBHOOK_URL="https://<your-web-app-url>"
```

2. Webhook đích (Apps Script Web App hoặc Make/Zapier webhook) cần nhận JSON gồm các trường:
   `timestamp`, `source`, `name`, `phone`, `email`, `message`, `interests`, `interestsText`.

3. Restart server dev sau khi thêm biến môi trường:

```bash
npm run dev
```

## Cấu hình training key cho Chatbot VISI (không dùng API AI ngoài)

Chatbot cú mèo đang chạy local rule-based, không cần API key OpenAI/Gemini/Azure.

Thêm vào `.env.local`:

```bash
NEXT_PUBLIC_VISI_TRAINING_KEY="VISI-NHAN-KHOA-2026-V1"
```

Key này dùng để khóa phạm vi hỗ trợ đúng domain VISI + nhãn khoa.

### Bat che do AI tong hop (tuy chon)

Neu ban muon chatbot dung Gemini/OpenAI de tong hop cau tra loi dua tren training VISI, them cau hinh vao `.env.local`:

```bash
VISI_LLM_PROVIDER="gemini" # hoac "openai"

GEMINI_API_KEY="<your-gemini-key>"
GEMINI_MODEL="gemini-1.5-flash"

OPENAI_API_KEY="<your-openai-key>"
OPENAI_MODEL="gpt-4o-mini"
```

Luu y:

- Chatbot van bi gioi han pham vi VISI + nhan khoa boi training guard.
- Neu chua cau hinh key hop le, chatbot se tu fallback sang local rule-based.

### Che do khong key (khuyen nghi de tiet kiem)

Ban co the de trong `GEMINI_API_KEY` va `OPENAI_API_KEY`. Khi do chatbot van hoat dong voi bo tri thuc local thong minh (co cham diem ngu nghia theo cau hoi), khong can API key ben thu ba.

## Quan tri tri thuc chatbot (khong can sua code)

Noi dung chatbot local duoc luu tai file JSON:

`data/visi-chat-knowledge.json`

Doi noi dung co the cap nhat truc tiep cac muc:

- `hospitals`: danh sach benh vien VISI (ten, dia chi, hotline, website)
- `cards`: chu de kien thuc nhan khoa, trigger, noi dung tra loi
- `referenceHospitalIds` va `referenceUrls`: nguon tham chieu de bot in cuoi cau tra loi

Sau khi cap nhat JSON, restart server dev:

```bash
npm run dev
```

## Thong ke cau hoi pho bien

He thong da log thong ke cau hoi vao bo nho runtime de theo doi chu de pho bien.

Bao mat admin:

```bash
CHAT_STATS_ADMIN_KEY="<your-secret-admin-key>"
# hoac da key de xoay vong
# CHAT_STATS_ADMIN_KEYS="key-cu,key-moi"

CHAT_STATS_COOKIE_SECRET="<your-cookie-signing-secret>"
```

Sau khi cap nhat env, restart server:

```bash
npm run dev
```

API xem top cau hoi:

`GET /api/visi-chat/stats?limit=20`

Hoac gui header:

`x-chat-admin-key: <your-secret-admin-key>`

Trang giao dien noi bo:

`/utility-pages/chat-stats`

Trang stats da dung dang nhap admin noi bo (tao HttpOnly cookie), khong can de key tren URL.

Tra ve cac truong chinh:

- `normalizedQuestion`
- `count`
- `lastAskedAt`
- `sources`
- `matchedCardIds`

## Đưa lên Vercel và không lộ source code

### Bước 1: Đẩy code lên Git (nên dùng repo **private**)

- Tạo repo trên GitHub/GitLab/Bitbucket (chọn **Private** nếu không muốn ai xem source).
- Trong thư mục project:

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/<username>/<repo>.git
git push -u origin main
```

### Bước 2: Deploy trên Vercel

1. Vào [vercel.com](https://vercel.com), đăng nhập (nên dùng cùng tài khoản Git).
2. **Add New…** → **Project** → **Import Git Repository** → chọn repo vừa push.
3. Vercel tự nhận Next.js. Giữ nguyên:
   - **Build Command:** `npm run build` (hoặc `next build`)
   - **Output Directory:** để mặc định (Vercel tự xử lý)
   - **Install Command:** `npm install`
4. Bấm **Deploy**. Sau khi xong, bạn có link dạng `https://<tên-project>.vercel.app`.

**Deploy bằng CLI (nếu đã cài Vercel CLI):**

```bash
npm i -g vercel
vercel login
vercel
```

Làm theo hướng dẫn (link repo hoặc deploy từ thư mục hiện tại).

### Bước 3: Không lộ source code (đã cấu hình sẵn)

- **Source map tắt:** Trong `next.config.js` đã set `productionBrowserSourceMaps: false` → build production **không** tạo file `.map` → DevTools khó map lại code gốc.
- **Repo private:** Chỉ bạn và người được mời mới xem được code trên Git; Vercel vẫn deploy bình thường khi kết nối repo private.
- **Build trên Vercel:** Code chỉ chạy trên server Vercel; user chỉ nhận HTML/JS/CSS đã build, không có file `.tsx`/source gốc.

Lưu ý: Ai cũng có thể xem JS đã minify trong trình duyệt (bình thường với mọi site). Không lộ source nghĩa là không có source map và không public repo, không phải “ẩn hoàn toàn” mọi đoạn code đã build.

## Cấu trúc

- `app/` — Next.js App Router (layout, trang, API)
- `components/` — NavbarOriginal, FooterOriginal, form, v.v.
- `lib/` — site.ts (nội dung tiếng Việt)
- `public/local_assets/` — CSS/JS gốc (orcax.shared, GSAP, Webflow scripts)

## Cấu hình Cloudinary cho ảnh 360 (khuyến nghị)

Trang `/trai-nghiem` đã hỗ trợ Cloudinary + fallback local.

1. Thêm vào `.env.local`:

```bash
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME="<your-cloud-name>"
```

2. Cập nhật dữ liệu tại `lib/experience360.ts`:

- Mỗi item có `cloudinaryPublicId?: string`.
- Nếu có `cloudinaryPublicId`, ảnh sẽ lấy từ Cloudinary (auto format/quality).
- Nếu chưa có, hệ thống tự dùng ảnh local `media` trong `public/`.

3. Ví dụ:

```ts
cloudinaryPublicId: "orcax/360/sanh-tiep-don";
```

Sau khi thêm env hoặc đổi dữ liệu, restart server:

```bash
npm run dev
```

Font: Google Sans (qua @fontsource). Poppins/Instrument Sans đã gỡ; toàn site dùng Google Sans.

---

## TEMPORARY — Sự kiện mù màu (`/minigame/su-kien`)

Bản thách thức 2 phút + TOP 5 host board cho báo cáo. **Gỡ sau khi kết thúc sự kiện** — checklist xóa file: [`docs/TEMPORARY-su-kien-mu-mau.md`](docs/TEMPORARY-su-kien-mu-mau.md).

---

## Vercel không có hiệu ứng / không nhận file JS

**Nguyên nhân thường gặp:** Thư mục `public/local_assets` **không được đẩy lên Git** nên Vercel build không có file JS/CSS → script lỗi hoặc 404 → không có animation, scroll, v.v.

**Cách xử lý:**

1. **Đảm bảo `public` đã commit và push:**
   ```bash
   git status
   # Nếu thấy public/local_assets/ chưa được add:
   git add public/
   git commit -m "Add public assets (JS, CSS) for Vercel"
   git push origin main
   ```
2. **Kiểm tra trên GitHub:** Vào repo → xem có thư mục `public/local_assets/js` và các file `.js` bên trong (jquery, gsap, Orcax.\*.js, ...). Nếu không có thì Vercel sẽ không có file đó.
3. **Sau khi push đủ:** Vào Vercel → Project → **Redeploy** (Deployments → ... → Redeploy) để build lại với code mới.
4. **Kiểm tra trên site đã deploy:** Mở DevTools (F12) → tab **Network** → reload trang → xem request tới `/local_assets/js/...` trả về **200** hay **404**. Nếu 404 thì file chưa có trên Vercel (quay lại bước 1–2).

Trong code đã có sẵn stub `window.Webflow = {}` trong `app/layout.tsx` để script Orcax (dùng `Webflow.require("ix3")`) không bị lỗi khi chạy ngoài môi trường Webflow. Chỉ cần file JS được tải thành công (không 404) là hiệu ứng có thể chạy.

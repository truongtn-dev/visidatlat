# TEMPORARY — Sự kiện mù màu (gỡ sau báo cáo)

> **Gỡ sau khi kết thúc sự kiện.** Không giữ lâu trong production.

## URL
- Chơi: `/minigame/su-kien`
- Host / TOP 5: `/minigame/su-kien/bang-xep-hang`
- Bản gốc (giữ nguyên): `/minigame/test-mu-mau`

## Files cần xóa khi gỡ
- `app/minigame/su-kien/` (cả `bang-xep-hang`)
- `app/api/mu-mau-event/`
- `components/IshiharaEventChallenge.tsx`
- `lib/muMauEventStore.ts`
- Card hub trong `app/minigame/page.tsx` (item `id: "su-kien"`)
- File ghi chú này: `docs/TEMPORARY-su-kien-mu-mau.md`

## Host
Trang `/bang-xep-hang` **khóa bằng mã** (mặc định `ORCAX`, env `MU_MAU_EVENT_HOST_PIN`). Người chơi dùng `/minigame/su-kien`. Sau khi mở khóa, bấm **Bắt đầu** không cần nhập mã lại.

## Lưu ý kỹ thuật
Session lobby sync qua Google Sheets snapshot; **TOP 5** ưu tiên điểm trên Sheet (`category: su-kien`) nên vẫn hiện khi multi-instance Vercel.

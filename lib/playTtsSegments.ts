/**
 * Phát nhiều đoạn MP3 base64 theo thứ tự (HTMLAudioElement).
 * Không gộp Web Audio — tránh lỗi decode/gap khi ghép MP3 từ nhiều nguồn.
 */

const DEFAULT_PLAYBACK_RATE = 1.1;

function playOneDataUrl(
  dataUrl: string,
  setAudioRef: (a: HTMLAudioElement | null) => void,
  shouldCancel: () => boolean,
  playbackRate: number,
): Promise<void> {
  return new Promise((resolve) => {
    if (shouldCancel()) {
      resolve();
      return;
    }
    const audio = new Audio(dataUrl);
    audio.playbackRate = playbackRate;
    setAudioRef(audio);
    audio.onended = () => {
      setAudioRef(null);
      resolve();
    };
    audio.onerror = () => {
      setAudioRef(null);
      resolve();
    };
    void audio.play().catch(() => {
      setAudioRef(null);
      resolve();
    });
  });
}

async function playSequential(
  segments: string[],
  setAudioRef: (a: HTMLAudioElement | null) => void,
  shouldCancel: () => boolean,
  playbackRate: number,
): Promise<void> {
  for (const b64 of segments) {
    if (shouldCancel()) return;
    await playOneDataUrl(
      `data:audio/mpeg;base64,${b64}`,
      setAudioRef,
      shouldCancel,
      playbackRate,
    );
  }
}

export async function playTtsMp3Segments(
  segments: string[],
  opts: {
    setAudioRef: (a: HTMLAudioElement | null) => void;
    shouldCancel: () => boolean;
    /** Gọi khi tạo AudioContext (để hủy khi đổi tin nhắn). — không dùng; giữ tương thích. */
    onAudioContext?: (ctx: AudioContext | null) => void;
    /** Tốc độ phát (1 = mặc định trình duyệt). */
    playbackRate?: number;
  },
): Promise<void> {
  const { setAudioRef, shouldCancel, onAudioContext } = opts;
  const playbackRate = opts.playbackRate ?? DEFAULT_PLAYBACK_RATE;
  onAudioContext?.(null);
  if (segments.length === 0) return;
  await playSequential(segments, setAudioRef, shouldCancel, playbackRate);
}

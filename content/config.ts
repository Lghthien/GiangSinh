/**
 * ✏️  SỬA NỘI DUNG Ở ĐÂY
 * Mọi chữ hiển thị trên trang đều nằm trong file này.
 * Tên người nhận, chữ ký và cách xưng hô được nhập trên trang (hoặc qua link),
 * nên các câu dưới đây dùng biến: TEN (tên bạn ấy), BAN (cách gọi bạn ấy),
 * MINH (cách bạn xưng), KY_TEN (chữ ký).
 */

export const YEAR = 2026;

// Tự bật nhạc hộp nhạc khi mở quà (luôn có nút tắt/bật ở góc màn hình)
export const AUTOPLAY_MUSIC = true;

// Chữ ký mặc định cuối thư (khi link không có ?tu=...)
export const DEFAULT_SENDER = "Lê Gia Hoàng Thiện";

// ban: cách gọi bạn ấy · minh: cách xưng · goi: chữ đặt trước tên khi gọi (vd "chị Linh")
export const PRONOUNS = {
  "cau-to": { label: "Cậu – Tớ", ban: "cậu", minh: "tớ", goi: "" },
  "chi-em": { label: "Chị – Em", ban: "chị", minh: "em", goi: "chị" },
  "em-anh": { label: "Em – Anh", ban: "em", minh: "anh", goi: "" },
  "ban-minh": { label: "Bạn – Mình", ban: "bạn", minh: "mình", goi: "" },
} as const;

export type PronounKey = keyof typeof PRONOUNS;
export const DEFAULT_PRONOUN: PronounKey = "cau-to";

export type Personal = {
  /** Tên bạn ấy */
  ten: string;
  /** Chữ ký cuối thư (để trống thì dùng DEFAULT_SENDER) */
  tu: string;
  xung: PronounKey;
};

export function hoa(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** "Linh" → "chị Linh"; also accepts a name already typed as "Chị Linh" without doubling it. */
function goiTen(ten: string, goi: string) {
  if (!goi) return ten;
  const bare = ten.replace(new RegExp(`^${goi}\\s+`, "iu"), "");
  return `${goi} ${bare}`;
}

export function buildContent({ ten, tu, xung }: Personal) {
  const { ban: BAN, minh: MINH, goi } = PRONOUNS[xung];
  const TEN = goiTen(ten, goi); // tên kèm cách gọi, vd "chị Linh"
  const KY_TEN = tu || DEFAULT_SENDER || hoa(MINH);

  return {
    recipientName: TEN,

    meta: {
      title: `Gửi ${TEN} · Giáng sinh an lành`,
      description: `Ông già Noel nhờ ${MINH} chuyển giúp ${BAN} một món quà nhỏ.`,
    },

    intro: {
      eyebrow: `Mùa Giáng sinh ${YEAR}`,
      title: `Gửi ${TEN},`,
      subtitle: `Ông già Noel nhờ ${MINH} chuyển giúp ${BAN} một món quà nhỏ.`,
      hint: "Chạm vào hộp quà để mở nhé",
    },

    hero: {
      script: "Merry Christmas",
      line: `${hoa(TEN)} ơi, Giáng sinh an lành nhé!`,
      scrollHint: "Kéo xuống nhé",
    },

    letter: {
      eyebrow: "Thư tay",
      title: "Một lá thư nhỏ",
      salutation: `${hoa(TEN)} thân mến,`,
      paragraphs: [
        `Năm nay trôi qua nhanh thật. Có những ngày bận rộn, có những ngày hơi mệt, nhưng ${MINH} mong là giữa tất cả những điều đó, ${BAN} vẫn luôn tìm được lý do để mỉm cười.`,
        `${hoa(MINH)} không giỏi nói mấy lời sến súa, nên làm trang web nhỏ này thay cho một tấm thiệp. Cảm ơn ${BAN} vì đã xuất hiện và làm cho năm nay của ${MINH} vui hơn rất nhiều.`,
        `Chúc ${BAN} một mùa Giáng sinh thật ấm áp: có bánh ngọt, có đèn lấp lánh, và có những người ${BAN} thương ở bên cạnh.`,
      ],
      closing: "Giáng sinh an lành,",
      signature: KY_TEN,
      skip: "Hiện hết thư",
    },

    wishes: {
      eyebrow: `Điều ước dành cho ${TEN}`,
      title: "Chọn một quả châu nhé",
      empty: `Mỗi quả châu giữ một điều ước ${MINH} dành cho ${BAN}.`,
      items: [
        {
          title: "Sức khỏe",
          text: `Chúc ${BAN} luôn khỏe mạnh, ăn ngon ngủ kỹ, mùa đông này không bị cảm lạnh lần nào.`,
        },
        {
          title: "Niềm vui",
          text: `Mỗi ngày đều có ít nhất một chuyện nhỏ khiến ${BAN} bật cười.`,
        },
        {
          title: "Suôn sẻ",
          text: "Mọi dự định của năm mới đều thuận buồm xuôi gió, học hành hay công việc cũng thật nhẹ nhàng.",
        },
        {
          title: "Bình yên",
          text: `Những hôm mệt mỏi, sẽ luôn có một chỗ thật ấm để ${BAN} trở về.`,
        },
        {
          title: "Những chuyến đi",
          text: "Năm mới đi thật nhiều nơi đẹp, chụp thật nhiều ảnh xinh.",
        },
        {
          title: "Bí mật",
          text: `Điều ước cuối cùng ${MINH} xin giữ lại. Giáng sinh năm sau sẽ kể ${BAN} nghe.`,
        },
      ],
    },

    finale: {
      prompt: "Còn một điều cuối cùng…",
      button: "Bấm vào đây nè",
      title: `Giáng sinh vui vẻ nhé, ${TEN}!`,
      message: `Mong mùa đông năm nay của ${BAN} thật ấm áp, và năm mới sẽ dịu dàng với ${BAN} hơn một chút.`,
      again: "Thêm pháo hoa",
    },

    footer: `Làm bằng cả trái tim, dành riêng cho ${TEN} · Giáng sinh ${YEAR}`,
  };
}

export type Content = ReturnType<typeof buildContent>;

/* ---------- Đọc / tạo link chia sẻ: /?ten=Linh&tu=Minh&xung=em-anh ---------- */

const MAX_LEN = 32;

function clean(v: unknown) {
  const s = Array.isArray(v) ? v[0] : v;
  return typeof s === "string" ? s.normalize("NFC").replace(/\s+/g, " ").trim().slice(0, MAX_LEN) : "";
}

export function readPersonal(params: Record<string, unknown>): Personal | null {
  const ten = clean(params.ten);
  if (!ten) return null;
  const x = clean(params.xung);
  const xung = (x in PRONOUNS ? x : DEFAULT_PRONOUN) as PronounKey;
  return { ten, tu: clean(params.tu), xung };
}

export function shareQuery(p: Personal) {
  const q = new URLSearchParams({ ten: p.ten.trim() });
  const tu = p.tu.trim();
  if (tu && tu !== DEFAULT_SENDER) q.set("tu", tu);
  if (p.xung !== DEFAULT_PRONOUN) q.set("xung", p.xung);
  return `?${q.toString()}`;
}

export const NAME_MAX_LEN = MAX_LEN;

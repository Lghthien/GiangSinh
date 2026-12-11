/**
 * ✏️  SỬA NỘI DUNG Ở ĐÂY
 * Mọi chữ hiển thị trên trang đều nằm trong file này.
 * Họ tên người nhận được nhập trên trang (hoặc qua link ?ten=...), nên các câu dưới đây dùng biến:
 *   HO_TEN  – họ và tên đầy đủ (vd "Lê Gia Hoàng Thiện"), cho các dòng trang trọng như "Gửi …,"
 *   TEN     – tên gọi (chữ cuối, vd "Thiện"), cho các câu gọi thân mật như "Thiện ơi"
 *   BAN     – cách gọi người nhận ("cậu")      MINH – cách người gửi xưng ("tớ")
 *   KY_TEN  – chữ ký cuối thư
 */

export const YEAR = 2026;

// Tự bật nhạc hộp nhạc khi mở quà (luôn có nút tắt/bật ở góc màn hình)
export const AUTOPLAY_MUSIC = true;

// Người gửi — chữ ký cuối thư
export const DEFAULT_SENDER = "Nguyễn Nữ Bảo Trân";

// ban: cách gọi người nhận · minh: cách xưng · goi: chữ đặt trước tên khi gọi (vd "chị Linh")
export const PRONOUNS = {
  "cau-to": { label: "Cậu – Tớ", ban: "cậu", minh: "tớ", goi: "" },
  "chi-em": { label: "Chị – Em", ban: "chị", minh: "em", goi: "chị" },
  "em-anh": { label: "Em – Anh", ban: "em", minh: "anh", goi: "" },
  "ban-minh": { label: "Bạn – Mình", ban: "bạn", minh: "mình", goi: "" },
} as const;

export type PronounKey = keyof typeof PRONOUNS;
export const DEFAULT_PRONOUN: PronounKey = "cau-to";

export type Personal = {
  /** Họ và tên người nhận */
  ten: string;
  /** Chữ ký cuối thư (để trống thì dùng DEFAULT_SENDER) */
  tu: string;
  xung: PronounKey;
};

export function hoa(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Drops a typed-in prefix so "Chị Linh" doesn't become "chị chị Linh". */
function stripPrefix(name: string, goi: string) {
  return goi ? name.replace(new RegExp(`^${goi}\\s+`, "iu"), "") : name;
}

/** Vietnamese given name = the last word: "Lê Gia Hoàng Thiện" → "Thiện". */
function givenName(fullName: string) {
  const words = fullName.trim().split(/\s+/);
  return words[words.length - 1] || fullName;
}

export function buildContent({ ten, tu, xung }: Personal) {
  const { ban: BAN, minh: MINH, goi } = PRONOUNS[xung];
  const bare = stripPrefix(ten, goi);
  const pre = goi ? `${goi} ` : "";
  const HO_TEN = pre + bare; // "Lê Gia Hoàng Thiện" (hoặc "chị Lê Gia Hoàng Thiện")
  const TEN = pre + givenName(bare); // "Thiện" (hoặc "chị Thiện")
  const KY_TEN = tu || DEFAULT_SENDER || hoa(MINH);

  return {
    meta: {
      title: `Gửi ${HO_TEN} · Giáng sinh an lành`,
      description: `Ông già Noel nhờ ${MINH} chuyển giúp ${BAN} một món quà nhỏ.`,
    },

    intro: {
      eyebrow: `Mùa Giáng sinh ${YEAR}`,
      title: `Gửi ${HO_TEN},`,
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
      salutation: `Gửi ${HO_TEN},`,
      paragraphs: [
        `Năm nay trôi qua nhanh thật, nhanh đến mức đôi khi ${MINH} ngoảnh lại mới thấy mình đã đi qua bao nhiêu chuyện. Có những ngày bận rộn đến mức chẳng kịp nghĩ gì, có những ngày mệt đến mức chỉ muốn ngồi yên một chỗ và không phải nói với ai câu nào. ${hoa(MINH)} đoán ${BAN} cũng có những ngày như thế.`,
        `Nhưng ${MINH} vẫn mong, giữa tất cả những bộn bề ấy, ${BAN} luôn tìm được một lý do nhỏ để mỉm cười. Có thể là ly cà phê đúng vị, một bản nhạc hợp tâm trạng, một cơn gió dễ chịu khi tan làm, hay chỉ là một tin nhắn bâng quơ từ ai đó. Những điều nhỏ xíu ấy mới là thứ giữ cho mình đi tiếp, và ${BAN} xứng đáng có thật nhiều những khoảnh khắc như vậy.`,
        `${hoa(MINH)} vốn không giỏi nói những lời hoa mỹ. Mỗi lần định nói điều gì đó thật lòng, ${MINH} lại thấy ngượng và cuối cùng chọn cách im lặng. Vậy nên năm nay ${MINH} làm một trang web nhỏ thay cho tấm thiệp, để có thể nói những điều ${MINH} vẫn giữ trong lòng.`,
        `Cảm ơn ${BAN} vì đã xuất hiện trong năm nay của ${MINH}. Cảm ơn vì những lần ${BAN} lắng nghe, những lần ${BAN} cười làm ${MINH} cũng thấy nhẹ lòng, và cả những lần ${BAN} chẳng làm gì đặc biệt nhưng vẫn khiến một ngày bình thường của ${MINH} trở nên đáng nhớ. Có ${BAN}, năm nay của ${MINH} vui hơn rất nhiều, nhiều hơn những gì ${MINH} từng nói ra.`,
        `Mùa Giáng sinh này, ${MINH} chúc ${BAN} thật ấm áp: có bánh ngọt thơm lừng, có ánh đèn lấp lánh trên những con phố về đêm, và có những người ${BAN} thương ở bên cạnh. Chúc ${BAN} được nghỉ ngơi thật sự, được ngủ một giấc thật ngon, được thong thả mà không thấy áy náy.`,
        `Sang năm mới, ${MINH} mong những điều ${BAN} đang cố gắng sẽ dần có kết quả, những lo lắng trong lòng ${BAN} nhẹ đi, và ${BAN} vẫn là chính mình như bây giờ, vừa dịu dàng vừa kiên cường. Còn nếu có lúc nào đó ${BAN} thấy mệt, hãy nhớ rằng luôn có một người ở đây, mong ${BAN} bình yên và hạnh phúc.`,
      ],
      wish: `Merry Christmas nhé, ${BAN}. 🎄✨`,
      closing: `Của ${MINH}, với tất cả sự chân thành.`,
      signature: KY_TEN,
    },

    photos: {
      eyebrow: "Kỷ niệm",
      title: "Những khoảnh khắc nhỏ",
      hint: "Chạm vào ảnh để xem lớn hơn",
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

    footer: `${KY_TEN} làm bằng cả trái tim, dành riêng cho ${HO_TEN} · Giáng sinh ${YEAR}`,
  };
}

export type Content = ReturnType<typeof buildContent>;

/* ---------- Đọc / tạo link chia sẻ: /?ten=Lê%20Gia%20Hoàng%20Thiện ---------- */

const MAX_LEN = 40;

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

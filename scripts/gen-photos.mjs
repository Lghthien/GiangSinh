// Quét thư mục image/ và tạo content/photos.ts để trang hiển thị TẤT CẢ ảnh trong đó.
// Tự chạy trước `npm run dev` và `npm run build` (xem "predev"/"prebuild" trong package.json).
import { readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const dir = join(root, "image");
const isImage = /\.(jpe?g|png|webp|avif|gif)$/i;

let files = [];
try {
  files = readdirSync(dir)
    .filter((f) => isImage.test(f))
    .sort((a, b) => a.localeCompare(b, "vi", { numeric: true }));
} catch {
  // no image/ folder: the gallery simply doesn't show
}

const lines = [
  "// ⚠️ File tự động tạo bởi scripts/gen-photos.mjs — đừng sửa tay.",
  "// Thêm/bớt ảnh trong thư mục image/ rồi chạy lại `npm run dev` hoặc `npm run build`.",
  'import type { StaticImageData } from "next/image";',
  ...files.map((f, i) => `import p${i} from ${JSON.stringify(`@/image/${f}`)};`),
  "",
  `export const PHOTOS: StaticImageData[] = [${files.map((_, i) => `p${i}`).join(", ")}];`,
  "",
];

writeFileSync(join(root, "content", "photos.ts"), lines.join("\n"));
console.log(`✓ Đã thêm ${files.length} ảnh từ image/ vào content/photos.ts`);

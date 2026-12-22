# AEGIS Web Design Guidelines & Anti-AI-Slop Checklist

Tài liệu này tổng hợp các quy tắc để giữ giao diện `aegis-web` **hài hòa, tối giản thao tác, đúng chất kỹ thuật UAV**, và tránh triệt để các dấu hiệu khiến website trông "như do AI tự sinh" (AI slop).

---

## 1. Tại sao web do AI làm hay trông "giống AI"? (Những lỗi cần tránh)

1. **Màu tím / chàm (Indigo/Purple) phát sáng đại trà:**
   - Do dữ liệu huấn luyện có quá nhiều template Tailwind/SaaS dùng nền đen + nút tím + viền neon mờ.
   - **Quy tắc AEGIS:** Chỉ dùng bảng màu của `src/index.css`: nền `--bg-color: #07090e`, lớp phụ `--bg-subtle: #0d1017`, màu nhấn duy nhất `--accent-blue: #38bdf8` tiết chế, viền mảnh `rgba(255, 255, 255, 0.08)`. Không thêm màu tím, hồng hay gradient cầu vồng.

2. **Lạm dụng "Card lồng trong Card" & quá nhiều Pill/Badge:**
   - AI hay nhét mọi thứ vào hộp bo tròn (`rounded-xl`), thêm viền sáng, rồi gắn 3–4 badge/pill màu mè trên cùng một dòng. Kết quả là rối mắt và giảm mật độ thông tin hữu ích.
   - **Quy tắc AEGIS:** Dùng khoảng trống (whitespace) và đường kẻ mảnh `1px` để phân tách thay vì đóng khung mọi đoạn văn. Mỗi mục chỉ giữ tối đa 1 nhãn trạng thái thật sự cần thiết.

3. **Văn phong sáo rỗng, phóng đại (Slop Copy) & Emoji thừa:**
   - Những câu kiểu *"Nâng tầm trải nghiệm bay tự hành đột phá..."*, *"Giải pháp toàn diện thế hệ mới..."*, hoặc chèn icon/emoji đầu mọi gạch đầu dòng làm mất uy tín kỹ thuật.
   - **Quy tắc AEGIS:** Viết ngắn, thẳng, kiểm chứng được (ví dụ: ghi rõ `Board ID 1179`, `STM32H743VIT6`, `DShot600`, `480 MHz`). Không dùng từ ngữ quảng cáo rỗng.

4. **Bố cục rập khuôn 3 cột + Gradient Text + Glow giả:**
   - Tiêu đề căn giữa tô màu gradient, bên dưới 3 thẻ icon giống hệt nhau, dưới nữa là logo chạy ngang và accordion FAQ.
   - **Quy tắc AEGIS:** Bố cục theo nhiệm vụ người dùng (xem phần 2 bên dưới), ưu tiên chữ trắng rõ nét (`--text-primary: #f1f5f9`), không tô gradient lên chữ tiêu đề.

5. **Hiệu ứng chuyển động gây xao nhãng (Cognitive Overload):**
   - Đèn chạy theo chuột, hạt bay nền, thanh trang trí chạy theo cuộn trang khiến người dùng bị hút mắt vào hiệu ứng thay vì đọc thông số/nút bấm.
   - **Quy tắc AEGIS:** Chỉ dùng chuyển động khi phục vụ trực tiếp thao tác (ví dụ: xoay mô hình 3D, làm sáng cổng khi di chuột).

6. **Độ tương phản thấp (Low Contrast):**
   - Chữ xám quá tối trên nền đen khiến khó đọc thông số kỹ thuật.
   - **Quy tắc AEGIS:** Văn bản chính dùng `#f1f5f9`, phụ dùng `#94a3b8`, mã kỹ thuật/chân MCU dùng monospace `--font-mono` rõ nét.

7. **Bắt người dùng bấm quá nhiều bước thừa:**
   - Chia nhỏ 1 thao tác đơn giản qua 3–4 trang hoặc ẩn link quan trọng sâu bên trong menu phụ.
   - **Quy tắc AEGIS:** Mọi công cụ chính (Tải firmware, Mở Web 3D Pinout, Xem Docs) phải đi tới được trong **1 đến 2 lần click** từ thanh điều hướng hoặc trang hub (`/docs`, `/configurator`).

---

## 2. Quy chuẩn thiết kế tối giản cho `aegis-web`

### Bảng màu chuẩn (`src/index.css`)
| Token | Giá trị | Mục đích |
|---|---|---|
| `--bg-color` | `#07090e` | Nền chính toàn trang |
| `--bg-subtle` | `#0d1017` | Nền panel, thanh bên, bảng |
| `--text-primary` | `#f1f5f9` | Tiêu đề và nội dung chính |
| `--text-secondary` | `#94a3b8` | Mô tả phụ, ghi chú |
| `--accent-blue` | `#38bdf8` | Hành động chính, đường dẫn, cổng đang chọn |
| `--border-subtle` | `rgba(255, 255, 255, 0.08)` | Viền chia bố cục nhẹ |

### Nguyên tắc tối giản thao tác (UX)
- **Mỗi trang trả lời đúng 3 câu hỏi:** *Tôi đang ở đâu? Ở đây làm được gì? Bước tiếp theo bấm vào đâu?*
- **Thao tác một chạm cho kỹ sư:** Các lệnh CLI / PX4 Parameters phải có nút `Copy` ngay cạnh; bảng pinout cho phép bôi đen (`data-selectable`).
- **Không lặp nội dung:** Home chỉ điều hướng ngắn; chi tiết sản phẩm ở `/products/*`; tài liệu & sơ đồ chân ở `/docs/*`; tải/nạp firmware ở `/configurator/*`.
- **Trạng thái trung thực:** Ghi rõ phần nào đang chạy ổn, phần nào chưa hỗ trợ (như Flash FC trực tiếp trên trình duyệt chưa có thì dẫn sang QGroundControl), không vẽ tính năng ảo.

---

## 3. Checklist nhanh trước khi merge UI mới vào `aegis-web`

- [ ] Có dùng đúng biến CSS trong `src/index.css` (không tự chế màu tím/neon)?
- [ ] Trang mới có dẫn được trực tiếp từ `/docs`, `/products` hoặc `/configurator` trong tối đa 2 click không?
- [ ] Có bỏ được bớt khung viền lồng nhau, badge thừa hay hiệu ứng không cần thiết không?
- [ ] Chữ kỹ thuật (`pinout`, `UART`, `parameters`) có đủ tương phản và bôi đen copy được không?
- [ ] Chạy `npm run build` (`tsc -b && vite build && node scripts/route-entries.mjs`) không lỗi và đã khai báo route mới trong `scripts/route-entries.mjs` chưa?

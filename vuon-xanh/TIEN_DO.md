# Vườn Xanh — TIẾN ĐỘ

## Trạng thái
- **Đã xong:** Giai đoạn 1 — Nền móng (phiên bản 0.1.0).
- **Việc tiếp theo:** Giai đoạn 2 — Cảm giác (toàn bộ hiệu ứng mục 18, combo, nhạc nền, hướng dẫn 15 phút đầu, dòng mục tiêu, bản đơn giản của đơn hàng, đột biến Vàng sắp đặt, Sổ tay cơ bản, thú cưng).
- Cách chạy: mở `vuon-xanh/index.html` trực tiếp, hoặc qua máy chủ tĩnh bất kỳ (GitHub Pages).

## Giai đoạn 1 — đã làm
- Khung game: canvas thế giới + lớp fx, HUD, thanh công cụ, bảng trượt, cửa sổ bật lên xếp hàng, thông báo xếp hàng (≤ 2).
- Lưới 7 × 8 = 56 ô, mở dần từ giữa ra (6 ô đầu, biển gỗ ghi giá ô kế tiếp). Ô hoang: cỏ (1 lần chạm), đá (2), gốc cây (3); dọn rơi xu, 15% rơi hạt.
- Xới, gieo, tưới, thu hoạch; hành động thông minh khi chọn "Tay"; quét nhiều ô khi đang chọn công cụ/hạt; hết hạt thì tự mua khi gieo (nếu đủ xu).
- 9 cây (cấp 1–5), mỗi cây vẽ bằng path, 5 giai đoạn; cây chín nảy + lấp lánh; khô nước thì lá rũ + bong bóng giọt nước; héo (khô > 6 giờ) có bong bóng lá héo, tưới là tươi lại.
- Xu, ngọc, XP, 50 cấp, quà lên cấp (xu, ngọc, 3 hạt cây mới mở), dòng "Cấp tiếp theo mở".
- Cửa hàng hạt (mua 1/5/10), Kho (bán 1, bán hết, bán tất cả), túi hạt.
- Lưu: localStorage, tự lưu 10 giây + sau hành động + khi ẩn tab/thoát; bản dự phòng mỗi phút; save có phiên bản + migrate + normalize; save hỏng → cất bản hỏng, dùng bản dự phòng hoặc làm vườn mới và báo nhẹ.
- Xuất/nhập chuỗi mã `VX1.<base64>.<mã kiểm tra>`.
- Đồng hồ game chỉ đi tới: giờ máy chỉnh lùi thì đứng yên; tính bù vắng mặt cho cây; báo tóm tắt khi quay lại.
- Chống bế tắc: hết xu + hết hạt + không cây + kho trống → bà Năm tặng 5 hạt rau muống.
- Âm thanh Web Audio (click, xới, gieo, tưới, pop cao dần khi thu liên tục, xu, lên cấp, mở khoá, lỗi trầm...), rung nhẹ (có kiểm tra navigator.vibrate).
- Hiệu ứng: đất văng, ô lún-bật, hạt rơi, tia nước, cây nảy co giãn khi lên giai đoạn, nông sản bay về Kho, xu bay về thanh xu, chữ "+n" nổi, số xu chạy đếm, pháo giấy khi lên cấp. Object pool 260 hạt.
- Camera: kéo, chụm, con lăn chuột, phím mũi tên/WASD, +/-, phím 1–0 chọn công cụ. Màn tiêu đề toàn cảnh làng, bấm Bắt đầu thì camera lướt vào vườn.
- Chế độ thử nghiệm: Menu → chạm 5 lần vào dòng phiên bản → tua x10/x100, +xu, +ngọc, +XP, chín tất cả, mở khoá tất cả, héo thử.

## Đã kiểm thử (Chromium, 390 px và 360 px)
- Không lỗi console; vào chơi < 0,5 giây (máy chủ cục bộ). Chạy được cả file:// .
- Vòng chơi đầy đủ: dọn → xới → gieo → tưới → chín sau 15 giây → thu → bán.
- Quét nhiều ô (cuốc, hạt, bình tưới), giữ xem thông tin không kích hoạt hành động, chụm phóng to không kích hoạt hành động, kéo di chuyển vườn.
- Chạm nhanh/bấm đúp: không trừ tiền hai lần (mua ô đất bấm đúp chỉ trừ một lần).
- Tắt rồi mở lại giữ nguyên; vắng 1 giờ → cây đã tưới chín, cây chưa tưới đứng yên; vắng 7 giờ → cây khô bị héo, tưới lại tươi.
- Giờ máy lùi 2 giờ: đồng hồ game không lùi, không mất save.
- Save hỏng / sai kiểu / thiếu trường: khởi tạo lại hoặc sửa, báo nhẹ, giữ bản hỏng.
- Xuất mã rồi nhập lại qua giao diện: khôi phục đúng; mã sai ký tự bị từ chối với lời nhắn tiếng Việt.
- Ẩn tab: dừng vòng lặp + âm thanh, hiện lại không nhảy số.
- 70 giây chơi tự động ở x100: bộ nhớ ổn định ~10 MB, 60 fps, số hạt không vượt giới hạn.

## Lỗi / giới hạn còn biết
- Từ cấp 6 trở đi bản này chỉ có quà xu, ngọc (và mở rộng đất ở cấp 8); cây và tính năng mới thêm ở giai đoạn 3–6.
- Cây héo hiện chỉ cần tưới để cứu; phần "thêm một ít phân bón" sẽ có khi làm phân bón (giai đoạn 3).
- Chưa kiểm thử trên máy thật (Safari iPhone, Chrome Android) — cần bạn thử giúp.
- Chưa có nhạc nền (giai đoạn 2).

## Vị trí
Repo `giay-di-duong` đã có ứng dụng khác ở thư mục gốc, nên game nằm riêng trong `vuon-xanh/`, không đụng file cũ.

## Kiến trúc file (giai đoạn 1)
```
vuon-xanh/
  index.html            khung trang, nạp script theo thứ tự
  style.css             giao diện HTML (bảng, nút, thanh trên/dưới)
  TIEN_DO.md            (manifest + service worker: giai đoạn 7)
  js/
    core/   ns.js (không gian tên VX + sự kiện), util.js (định dạng số 12.500 · 1,2 N, easing, RNG có seed, màu, base64)
            config.js (MỌI con số), state.js (khởi tạo, truy vấn), save.js (lưu/migrate/xuất-nhập mã),
            loop.js (rAF + delta, tách update/render, dừng khi ẩn tab), input.js (chạm, giữ, chụm, quét, chuột, phím),
            audio.js (Web Audio: hiệu ứng + nhạc ngũ cung), main.js (khởi động, bắt lỗi → không màn hình trắng)
    render/ camera.js (hình học lưới + camera), background.js (canvas đệm), tiles.js, plants.js (vẽ cây bằng path),
            icons.js (biểu tượng vẽ bằng code), particles.js (object pool), fx.js (chữ nổi, vật bay về HUD), renderer.js
    ui/     toast.js, panel.js (bảng trượt + popup xếp hàng), tooltip.js, hud.js, toolbar.js, shop.js, inventory.js,
            settings.js, debug.js, title.js
    systems/ clock.js, farming.js, economy.js, leveling.js, plots.js, actions.js, offline.js
    main.js  (khởi động, bắt lỗi → không màn hình trắng)
  Sẽ thêm: render/sky.js, props.js; ui/dialog.js, orders.js, market.js, codex.js...; systems/ tutorial, goals, orders,
  market, villagers, weather, seasons, pests, events, mutation, giant, hybrid, companion, processing, areas, story,
  collection, achievements, quests, boat, animals, daily, automation, decor, photo, prestige, festival, sim; minigames/.
```
Dùng **script thường + không gian tên `window.VX`**, không dùng ES module: mở thẳng `index.html` từ máy (file://) vẫn chạy, GitHub Pages cũng chạy.

## Công thức cân bằng (đã chốt, chỉnh lại bằng hàm mô phỏng ở giai đoạn 3 và 7)
- T = thời gian lớn (giây), L = cấp mở khoá, Y = sản lượng trung bình.
- Lãi mỗi lần thu: **Π = T^0,6 × (1 + 0,08 × (L − 1))** (huyền thoại × 3). Số mũ 0,6 < 1 → cây ngắn lãi/phút cao hơn, cây dài lãi tổng cao hơn.
- Doanh thu R = Π / 0,65; giá bán = R / Y; giá hạt = 35% R (cây lâu năm: giá cây giống = 3 lần doanh thu một lần thu).
- XP mỗi lần thu = 2 × (T/15)^0,45 × (1 + 0,03 × (L − 1)) (huyền thoại × 2). Cây lâu năm tính theo thời gian ra trái lại.
- XP lên cấp n: 30 × n^1,7, làm tròn 2 chữ số có nghĩa. Tổng: cấp 5 ≈ 640 XP, cấp 10 ≈ 4.800, cấp 20 ≈ 34.000, cấp 30 ≈ 103.000, cấp 50 ≈ 418.000.
- Sản phẩm chế biến: giá = Σ giá nguyên liệu × hệ số, hệ số = 1,5 + 0,35 × log2(1 + phút/10), tối đa 3.
- Đã kiểm tra: lãi/lần của cây thường tăng dần theo cấp; lãi/phút giảm dần theo thời gian lớn.
- Nước: cây ≤ 4 giờ tưới 1 lần là đủ; 4–12 giờ: 2 lần; > 12 giờ: 3 lần. Cây lâu năm tưới 1 lần mỗi lứa trái.
- Giai đoạn lớn: hạt 10% · mầm 20% · cây non 30% · ra hoa 40% thời gian.

## Bảng cây trồng (46 cây)
| Cấp | Cây | Nhóm | Hạt (xu) | Lớn / ra trái lại | Sản lượng | Giá bán | XP | Lãi/lần | Lãi/phút | Mùa ưa | Đặc biệt |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Rau muống | Rau lá | 3 | 15s | 1–2 | 5 | 2 | 5 | 20,0 | Hạ |  |
| 1 | Cải ngọt | Rau lá | 4 | 30s | 1–2 | 8 | 3 | 8 | 16,0 | Đông |  |
| 2 | Xà lách | Rau lá | 6 | 45s | 1–2 | 11 | 3 | 11 | 14,7 | Xuân |  |
| 2 | Rau má | Rau lá | 7 | 1m | 1–3 | 10 | 4 | 13 | 13,0 | Hạ |  |
| 3 | Hành lá | Rau lá | 9 | 1m30 | 1–3 | 13 | 5 | 17 | 11,3 | Thu |  |
| 3 | Cà rốt | Củ quả | 11 | 2m | 1–3 | 16 | 5 | 21 | 10,5 | Đông |  |
| 4 | Rau thơm | Rau lá | 15 | 3m | 2–3 | 17 | 7 | 28 | 9,3 | Xuân |  |
| 4 | Củ cải | Củ quả | 20 | 5m | 1–3 | 29 | 8 | 38 | 7,6 | Đông |  |
| 5 | Cà chua | Củ quả | 28 | 8m | 2–4 | 27 | 11 | 53 | 6,6 | Hạ |  |
| 6 | Hướng dương | Hoa | 35 | 10m | 1–2 | 67 | 12 | 66 | 6,6 | Hạ | đồng hành: +10% tốc độ lớn ô kề |
| 7 | Dưa leo | Củ quả | 41 | 12m | 2–4 | 39 | 13 | 76 | 6,3 | Hạ |  |
| 7 | Cúc vạn thọ | Hoa | 47 | 15m | 1–2 | 90 | 15 | 88 | 5,9 | Thu | đồng hành: đuổi sâu bán kính 1 |
| 8 | Ớt | Củ quả | 59 | 20m | 2–5 | 48 | 17 | 109 | 5,5 | Hạ |  |
| 9 | Hoa hồng | Hoa | 74 | 25m | 1–2 | 140 | 20 | 136 | 5,4 | Xuân |  |
| 9 | Ngô | Củ quả | 80 | 30m | 2–4 | 76 | 21 | 148 | 4,9 | Thu |  |
| 10 | Khoai lang | Củ quả | 99 | 40m | 2–4 | 94 | 25 | 183 | 4,6 | Thu |  |
| 10 | Chuối | Cây ăn trái | 710 | 1g / 30m | 2–4 | 79 | 22 | 237 | 7,9 | Hạ | thu 10 lần |
| 11 | Cẩm tú cầu | Hoa | 110 | 45m | 1–2 | 210 | 27 | 205 | 4,6 | Xuân |  |
| 11 | Khoai tây | Củ quả | 120 | 50m | 2–5 | 97 | 28 | 220 | 4,4 | Đông |  |
| 12 | Bí đỏ | Củ quả | 140 | 1g | 1–2 | 260 | 31 | 250 | 4,2 | Thu |  |
| 12 | Đu đủ | Cây ăn trái | 990 | 1g30 / 45m | 2–4 | 110 | 28 | 330 | 7,3 | Hạ | thu 12 lần |
| 13 | Dưa hấu | Củ quả | 180 | 1g30 | 1–2 | 350 | 38 | 345 | 3,8 | Hạ |  |
| 14 | Thanh long | Cây ăn trái | 1300 | 2g / 1g | 2–3 | 170 | 33 | 425 | 7,1 | Hạ | vô hạn |
| 15 | Lúa | Đặc sản | 210 | 1g40 | 3–5 | 150 | 42 | 390 | 3,9 | Thu |  |
| 16 | Dâu tây | Củ quả | 240 | 2g | 2–4 | 230 | 47 | 450 | 3,8 | Đông |  |
| 17 | Hoa sen | Hoa | 250 | 2g | 1–2 | 480 | 48 | 470 | 3,9 | Hạ | cần ao |
| 18 | Đậu xanh | Đặc sản | 290 | 2g20 | 3–5 | 210 | 52 | 550 | 3,9 | Xuân |  |
| 18 | Lá dong | Đặc sản | 290 | 2g20 | 3–5 | 210 | 52 | 550 | 3,9 | Xuân | chỉ dịp Tết |
| 19 | Mía | Đặc sản | 350 | 3g | 2–4 | 330 | 59 | 640 | 3,6 | Thu |  |
| 20 | Lúa nếp | Đặc sản | 350 | 3g | 3–5 | 250 | 61 | 650 | 3,6 | Thu |  |
| 21 | Mai vàng | Hoa | 400 | 3g30 | 1–2 | 770 | 66 | 755 | 3,6 | Xuân |  |
| 22 | Xoài | Cây ăn trái | 2200 | 3g / 1g30 | 2–4 | 240 | 46 | 720 | 8,0 | Hạ | vô hạn |
| 23 | Đào | Hoa | 460 | 4g | 1–2 | 880 | 73 | 860 | 3,6 | Xuân |  |
| 24 | Chè | Đặc sản | 2700 | 4g / 2g | 2–4 | 300 | 54 | 900 | 7,5 | Xuân | lâu năm, vô hạn |
| 25 | Lan hồ điệp | Hoa | 580 | 5g | 1–2 | 1100 | 84 | 1070 | 3,6 | Đông |  |
| 26 | Bơ | Cây ăn trái | 2900 | 4g / 2g | 2–3 | 380 | 56 | 950 | 7,9 | Thu | vô hạn |
| 27 | Chôm chôm | Cây ăn trái | 3400 | 5g / 2g30 | 3–5 | 280 | 63 | 1120 | 7,5 | Hạ | vô hạn |
| 28 | Cà phê | Đặc sản | 3800 | 6g / 3g | 3–5 | 320 | 70 | 1280 | 7,1 | Đông | lâu năm, vô hạn |
| 29 | Hồ tiêu | Đặc sản | 4000 | 6g / 3g | 2–4 | 440 | 71 | 1320 | 7,3 | Thu | lâu năm, vô hạn |
| 31 | Măng cụt | Cây ăn trái | 5000 | 8g / 4g | 2–4 | 550 | 84 | 1650 | 6,9 | Hạ | vô hạn |
| 33 | Ca cao | Đặc sản | 5100 | 8g / 4g | 2–4 | 570 | 86 | 1710 | 7,1 | Thu | lâu năm, vô hạn |
| 36 | Sầu riêng | Cây ăn trái | 7200 | 12g / 6g | 1–3 | 1200 | 108 | 2400 | 6,7 | Hạ | vô hạn |
| 40 | Cây Tiền Vàng | Huyền thoại | 3800 | 12g | 1–1 | 11000 | 313 | 7200 | 10,0 | — | rơi xu khi chạm |
| 43 | Hoa Trăng | Huyền thoại | 5000 | 16g | 1–2 | 9600 | 371 | 9400 | 9,8 | — | chỉ nở/thu ban đêm |
| 46 | Cây Cầu Vồng | Huyền thoại | 6700 | 24g | 1–1 | 19000 | 463 | 12300 | 8,5 | — | luôn đột biến Cầu vồng |
| 50 | Sâm Ngọc Linh | Huyền thoại | 11000 | 48g | 1–1 | 32000 | 664 | 21000 | 7,3 | — | chỉ sau Truyền nghề |

Giống lai ẩn (12): Hồng trắng (hồng + sen) · Hồng phấn (hồng + hồng trắng) · Cúc Mặt Trời (hướng dương + cúc vạn thọ) · Tú Cầu Tím (cẩm tú cầu + hồng) · Sen Vàng (sen + hướng dương) · Mai Tứ Quý (mai + đào) · Đào Phai (đào + hồng phấn) · Lan Đốm (lan + cẩm tú cầu) · Cúc Lửa (cúc vạn thọ + hồng) · Tú Cầu Sương (cẩm tú cầu + sen) · Hoa Bình Minh (hướng dương + mai) · Lan Sen (lan + sen).

## Công thức chế biến (44 công thức, 8 máy)
Máy mở: Bếp nhỏ 5 · Máy ép nước 8 · Nồi nấu mứt 13 · Cối xay 15 · Lò nướng 17 · Lò sao chè 24 · Máy rang cà phê 28 · Máy làm kem 32.
Nguyên liệu vật nuôi: trứng 30 xu (gà, cấp 7), mật ong 90 (tổ ong, cấp 11), sữa 120 (bò, cấp 14), cá ~100 (câu cá, cấp 16).

| Món | Nguyên liệu | Thời gian | Giá nguyên liệu | Giá bán | Hệ số | Cấp mở |
|---|---|---|---|---|---|---|
| Đĩa rau muống xào | 5 rau muống | 2 phút | 25 | 40 | x1.59 | 5 |
| Canh cải | 3 cải ngọt + 1 hành lá | 4 phút | 37 | 62 | x1.67 | 5 |
| Tương cà | 3 cà chua | 5 phút | 81 | 140 | x1.70 | 5 |
| Salad vườn | 2 xà lách + 1 cà chua + 1 dưa leo | 6 phút | 88 | 150 | x1.74 | 7 |
| Trứng chiên hành | 2 trứng + 1 hành lá | 5 phút | 73 | 120 | x1.70 | 7 |
| Dưa chua | 2 củ cải + 2 cà rốt | 15 phút | 90 | 180 | x1.96 | 5 |
| Khoai tây chiên | 3 khoai tây | 10 phút | 291 | 540 | x1.85 | 11 |
| Cá kho | 1 cá + 1 ớt + 1 đường | 20 phút | 2348 | 4800 | x2.05 | 19 |
| Nước rau má | 4 rau má | 3 phút | 40 | 65 | x1.63 | 8 |
| Nước ép cà rốt | 4 cà rốt | 5 phút | 64 | 110 | x1.70 | 8 |
| Nước ép dưa hấu | 2 dưa hấu | 15 phút | 700 | 1400 | x1.96 | 13 |
| Nước mía | 3 mía | 10 phút | 990 | 1800 | x1.85 | 19 |
| Sinh tố bơ | 2 bơ + 1 sữa | 20 phút | 880 | 1800 | x2.05 | 26 |
| Sinh tố xoài | 2 xoài + 1 sữa | 20 phút | 600 | 1200 | x2.05 | 22 |
| Mứt bí đỏ | 2 bí đỏ + 1 mật ong | 25 phút | 610 | 1300 | x2.13 | 13 |
| Tương ớt | 4 ớt + 1 cà chua | 15 phút | 219 | 430 | x1.96 | 13 |
| Mứt dâu | 4 dâu tây + 1 mật ong | 30 phút | 1010 | 2200 | x2.20 | 16 |
| Đường | 3 mía | 30 phút | 990 | 2200 | x2.20 | 19 |
| Chè đậu xanh | 2 đậu xanh + 1 đường | 30 phút | 2620 | 5800 | x2.20 | 19 |
| Bánh chưng (Tết) | 2 lá dong + 2 gạo nếp + 1 đậu xanh | 2 giờ | 3830 | 11000 | x2.80 | 20 |
| Gạo | 3 lúa | 20 phút | 450 | 920 | x2.05 | 15 |
| Bột ngô | 3 ngô | 15 phút | 228 | 450 | x1.96 | 15 |
| Gạo nếp | 3 lúa nếp | 25 phút | 750 | 1600 | x2.13 | 20 |
| Tiêu xay | 3 hồ tiêu | 40 phút | 1320 | 3100 | x2.31 | 29 |
| Bột ca cao | 3 ca cao | 1 giờ | 1710 | 4200 | x2.48 | 33 |
| Bỏng ngô | 2 ngô | 10 phút | 152 | 280 | x1.85 | 17 |
| Khoai lang nướng | 3 khoai lang | 15 phút | 282 | 550 | x1.96 | 17 |
| Bánh gạo | 2 gạo + 1 trứng | 30 phút | 1870 | 4100 | x2.20 | 17 |
| Bánh bí đỏ | 2 bí đỏ + 1 trứng + 1 sữa | 40 phút | 670 | 1500 | x2.31 | 17 |
| Bánh chuối nướng | 3 chuối + 1 đường + 1 trứng | 40 phút | 2467 | 5700 | x2.31 | 19 |
| Bánh dâu | 3 dâu tây + 1 đường + 1 trứng | 45 phút | 2920 | 6900 | x2.36 | 19 |
| Bánh hoa hồng (ẩn) | 3 hoa hồng + 1 bột ngô + 1 đường | 45 phút | 3070 | 7200 | x2.36 | 19 |
| Bánh sô-cô-la | 1 bột ca cao + 1 sữa + 1 trứng + 1 đường | 1 giờ | 6550 | 16000 | x2.48 | 33 |
| Trà sao | 3 chè | 30 phút | 900 | 2000 | x2.20 | 24 |
| Trà mật ong | 1 trà sao + 1 mật ong | 20 phút | 2090 | 4300 | x2.05 | 24 |
| Trà sen (ẩn) | 1 trà sao + 2 hoa sen | 1 giờ | 2960 | 7300 | x2.48 | 24 |
| Cà phê rang | 3 cà phê hạt | 30 phút | 960 | 2100 | x2.20 | 28 |
| Cà phê sữa | 1 cà phê rang + 1 sữa | 10 phút | 2220 | 4100 | x1.85 | 28 |
| Cà phê mật ong (ẩn) | 1 cà phê rang + 1 mật ong | 15 phút | 2190 | 4300 | x1.96 | 28 |
| Kem dâu | 3 dâu tây + 2 sữa | 30 phút | 930 | 2000 | x2.20 | 32 |
| Kem xoài | 2 xoài + 2 sữa | 30 phút | 720 | 1600 | x2.20 | 32 |
| Kem cà phê | 1 cà phê rang + 2 sữa | 30 phút | 2340 | 5100 | x2.20 | 32 |
| Kem sô-cô-la | 1 bột ca cao + 2 sữa + 1 đường | 40 phút | 6640 | 15000 | x2.31 | 33 |
| Kem sầu riêng | 1 sầu riêng + 2 sữa | 45 phút | 1440 | 3400 | x2.36 | 36 |

Ẩn: Bánh hoa hồng (Chị Bảy bậc 5), Trà sen (trang sổ của bà, chương Ao sen), Cà phê mật ong (Cô Tư bậc 6). Bánh chưng chỉ có dịp Tết.

## Bảng mở khoá theo cấp
| Cấp | Mở khoá |
|---|---|
| 1 | Rau muống, cải ngọt · 6 ô (+2 ô trong hướng dẫn) · Bà Năm, Chú Ba · Danh hiệu Tập Sự |
| 2 | Xà lách, rau má · Cửa hàng đầy đủ · Bảng đơn hàng · Cô Tư · Đặt tên vườn, chọn chó/mèo |
| 3 | Hành lá, cà rốt · 12 ô · Sổ tay |
| 4 | Rau thơm, củ cải (cây 5 phút đầu tiên) · Nhiệm vụ ngày · Quà đăng nhập · Chợ hot/ế |
| 5 | Cà chua · Bếp nhỏ · Chương 1: Vườn rau sau nhà |
| 6 | Hướng dương · Khu Sân trước & vườn hoa · Bé Tí · Công cụ bậc Đồng |
| 7 | Dưa leo, cúc vạn thọ · Chuồng gà · Vòng quay may mắn |
| 8 | Ớt · Máy ép nước · 20 ô |
| 9 | Hoa hồng, ngô · Ông Mười · Chế độ trang trí · Lai giống |
| 10 | Khoai lang, chuối · Khu Vườn cây ăn trái · Cây Ước Nguyện · Danh hiệu Nông Dân |
| 11 | Cẩm tú cầu, khoai tây · Tổ ong |
| 12 | Bí đỏ, đu đủ · Ghe chợ nổi · Anh Sáu · Công cụ bậc Sắt |
| 13 | Dưa hấu · Khu Xưởng chế biến · Nồi nấu mứt · Chị Bảy |
| 14 | Thanh long · Bò sữa · 30 ô |
| 15 | Lúa · Cối xay |
| 16 | Dâu tây · Khu Ao sen · Câu cá |
| 17 | Hoa sen · Lò nướng |
| 18 | Đậu xanh (lá dong dịp Tết) · Vòi phun tự động · Vợt bắt côn trùng |
| 19 | Mía · Ô hàng chờ máy thứ 3 |
| 20 | Lúa nếp · Khu Nhà kính · Cột thu lôi · Công cụ bậc Vàng · Danh hiệu Lão Nông |
| 21 | Mai vàng · Máy gieo hạt |
| 22 | Xoài · 42 ô |
| 23 | Đào · Thuê bé Tí thu hoạch |
| 24 | Chè · Khu Đồi chè & cà phê · Lò sao chè |
| 25 | Lan hồ điệp · Hội chợ nông sản Chủ nhật |
| 26 | Bơ · Mini-game Thu hoạch tốc độ |
| 27 | Chôm chôm · Băng chuyền |
| 28 | Cà phê · Máy rang cà phê · Khu Chợ làng |
| 29 | Hồ tiêu · Vòi phun bán kính lớn |
| 30 | 56 ô · Công cụ bậc Kim cương · Khu Nhà ông bà (phòng 1: Phòng khách) · Danh hiệu Nghệ Nhân Vườn |
| 31 | Măng cụt · Ô hàng chờ máy thứ 4 |
| 32 | Máy làm kem · Phòng 2: Gian bếp của bà |
| 33 | Ca cao |
| 34 | Phòng 3: Buồng ông · Bộ trang trí Tre làng |
| 35 | Ô hàng chờ máy thứ 5 · Ghe chợ nổi thêm 1 chuyến/ngày |
| 36 | Sầu riêng |
| 37 | Phòng 4: Gác xép (sổ giống cây của bà) |
| 38 | Vòi phun bán kính tối đa · Bộ trang trí Đèn lồng |
| 39 | Phòng 5: Hiên nhà · Ô hàng chờ máy thứ 6 |
| 40 | Cây Tiền Vàng · Danh hiệu Bậc Thầy |
| 41 | Bộ trang trí Hồ cá |
| 42 | Phòng 6: Vườn sau nhà ông |
| 43 | Hoa Trăng |
| 44 | Kho bậc tối đa · Bộ trang trí Cối xay gió |
| 45 | Phòng 7: Gian chính |
| 46 | Cây Cầu Vồng |
| 47 | Bộ trang trí Đình làng mini |
| 48 | Phòng cuối: Kỷ vật của bà (kết truyện) |
| 49 | Tượng Người Làm Vườn |
| 50 | Truyền nghề · Danh hiệu Huyền Thoại · Sâm Ngọc Linh (sau lần Truyền nghề đầu) |

## Quyết định thiết kế (đã chốt khi bạn nói "bắt đầu")
1. Game ở `vuon-xanh/`, không sửa ứng dụng cũ trong repo.
2. Script thường + `window.VX` thay cho ES module (chạy được cả khi mở file trực tiếp).
3. Đổi cấp mở vài cây rau (rau thơm cấp 4, cà rốt cấp 3) để luật "cây cấp cao lãi tổng cao hơn" đúng tuyệt đối.
4. Giai đoạn 2 làm sẵn bản đơn giản của bảng đơn hàng, đột biến Vàng sắp đặt và Sổ tay cơ bản để hướng dẫn 15 phút đầu chạy trọn vẹn; giai đoạn 3–5 mở rộng chúng. Bước 10–11 tự bật khi tính năng có.
5. Mưa giông không phá cây: cây non bị "nằm rạp", chạm để dựng lại, chỉ chậm thêm 10% (nguyên tắc 1).
6. Chim không ăn mất hạt: chỉ làm hạt chậm 30 giây, chạm đuổi được xu.
7. Kho đầy không mất hàng: phần dư vào "thùng tạm" và nhắc nhẹ.
8. Combo: hệ số = 1 + 0,1 × (combo − 1), tối đa x2 từ combo 11; chữ "Combo xN!" vẫn đếm tiếp.
9. Ngày Tết lấy từ bảng âm lịch 2026–2035 ghi sẵn trong CONFIG (không cần mạng).
10. Trăng tròn theo chu kỳ 7 ngày thực như tài liệu (lệch với trăng thật, đổi được trong CONFIG).
11. Hàm mô phỏng viết từ giai đoạn 3 (khi kinh tế đủ), chạy lại ở giai đoạn 7.
12. Thú cưng có tên và đi lang thang ngay từ giai đoạn 2; đào quà, vuốt ve ở giai đoạn 5.

## Quyết định thêm trong giai đoạn 1
13. Thu hoạch xong ô trở về "đã xới" để gieo lại ngay (bớt một bước, vẫn đủ vòng lặp).
14. Hết hạt mà còn xu thì gieo tự mua hạt (trừ đúng giá hạt, có chữ "-3" nổi lên) để quét gieo liền mạch.
15. Mở ô đất theo thứ tự từ giữa ra; ô mới mở là ô hoang (cỏ/đá/gốc) để giữ cảm giác hồi sinh vườn.
16. Số liệu chốt: giá trị trong bảng cây trồng ở trên; vốn đầu 30 xu, 5 ngọc, 6 hạt rau muống; quà lên cấp = 20 × n^1,5 xu (làm tròn), 1 ngọc (5 ngọc mỗi 5 cấp), 3 hạt mỗi cây mới.

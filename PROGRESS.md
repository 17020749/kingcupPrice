# Development progress — Kingcup Price

## Định hướng

- Nuxt 4 + Vue 3 + TypeScript.
- Trang chủ công khai `/` và trang quản trị riêng `/admin`.
- GitHub quản lý mã nguồn; Vercel tự động deploy khi có commit.
- Vercel Blob lưu catalog riêng tư và ảnh Public Blob.
- Quản trị dữ liệu tại `/admin`, không đặt nút quản trị trong trang chủ.

## Milestones

### 2026-11-20 — Homepage

- [x] Thiết lập Nuxt, TypeScript, scripts và ignore rules.
- [x] Xây trang chủ responsive với hero, danh mục, sản phẩm, quy trình và footer.
- [x] Thêm dữ liệu minh họa, tìm kiếm, lọc danh mục và sắp xếp giá.
- [x] Thêm danh sách báo giá, chỉnh số lượng, xóa và sao chép yêu cầu.
- [x] Viết README và ghi chú cấu trúc dự án.

### 2026-11-20 — Vercel Blob

- [x] Thêm SDK `@vercel/blob` phiên bản 2.9.x.
- [x] Dùng OIDC server-side trên Vercel, không đưa token ghi Blob ra frontend.
- [x] Tạo API đọc catalog JSON và tự khởi tạo từ dữ liệu demo khi Blob chưa có file.
- [x] Tạo API ghi catalog có xác thực quản trị và kiểm soát cập nhật đồng thời bằng ETag.
- [x] Tạo API upload ảnh Public Blob (JPG, PNG, WebP, AVIF; tối đa 4 MB).
- [x] Thêm hộp thoại quản trị trên trang chủ để đăng nhập, thêm, sửa và xóa sản phẩm.
- [x] Ghi tài liệu thiết lập biến môi trường Vercel.

### 2026-11-20 — Blob catalog performance

- [x] Đọc catalog trực tiếp bằng `get('data/catalog.json')`, bỏ bước `list()` rồi mới tải URL.
- [x] Thêm cache trong bộ nhớ theo từng Function instance (TTL 10 giây) và gộp các lượt đọc đồng thời.
- [x] Giữ Blob làm nguồn dữ liệu chính; cập nhật cache instance hiện tại ngay sau khi ghi thành công.
- [x] Dùng `head()` để lấy ETag trước khi ghi, thay cho thao tác `list()` để tìm metadata.
- [x] Giảm shared CDN cache API xuống 5 giây để cân bằng tốc độ và độ mới dữ liệu.
- [ ] Thêm `NUXT_ADMIN_PASSWORD` và `NUXT_ADMIN_SESSION_SECRET` vào Vercel Production và Preview.
- [x] Vercel check cho commit tích hợp Blob đã báo Success.
- [ ] Kiểm tra runtime: đọc catalog, đăng nhập, upload ảnh, thêm/sửa/xóa sản phẩm trên Preview sau khi cấu hình biến môi trường.
- [ ] Sau khi xác nhận upload/ghi Blob bằng OIDC, xem xét thu hồi read-write token cũ nếu token không được dùng ngoài Vercel.
- [ ] Kiểm thử build và CRUD trên Vercel Preview sau khi merge.

### 2026-12-21 — Daily ISR and on-demand cache invalidation

- [x] Bật Vercel ISR cho trang chủ với TTL 7 ngày (604.800 giây).
- [x] Thêm cấu hình bypass token cho yêu cầu on-demand revalidation.
- [x] Sau khi Admin thêm/sửa/xóa catalog, yêu cầu revalidate đúng deployment hiện tại.
- [x] Bỏ cache RAM theo Function instance để tránh giữ dữ liệu cũ trong lần tạo lại trang.
- [x] Đổi catalog sang Private Blob Store tùy chọn, đọc bằng `useCache: false` để bảo đảm nhất quán.
- [x] Tự động migrate catalog cũ từ Public Blob sang Private Blob khi cấu hình store ID mới.
- [x] Giữ Public Blob Store hiện tại cho ảnh sản phẩm.
- [ ] Tạo Private Blob Store và cấu hình `BLOB_CATALOG_STORE_ID` trên Vercel Preview/Production.
- [ ] Cấu hình `BYPASS_TOKEN` trên Vercel Preview/Production và redeploy.
- [ ] Kiểm tra Vercel Preview build, migration catalog, revalidation và các thao tác CRUD thực tế.

## Lưu ý

- Tên hàng, SKU, giá, số lượng tối thiểu và thời gian giao hàng đang là dữ liệu demo.
- Danh sách báo giá hiện chỉ nằm trong state trình duyệt, chưa được gửi/lưu trên server.
- Bản đầu giới hạn upload 4 MB/ảnh do request body của Vercel Functions.
- Xóa sản phẩm chưa tự xóa ảnh cũ trên Blob; cần dọn file mồ côi có chủ đích.


### 2026-12-22 — Admin workspace and isolated Preview data

- [x] Tách giao diện quản trị thành route `/admin`.
- [x] Gỡ nút và modal quản trị khỏi trang chủ.
- [x] Tách catalog Preview vào `data/preview/catalog.json`; Production giữ nguyên `data/catalog.json`.
- [x] Tách ảnh Preview vào `images/preview/products/`; Production giữ nguyên `images/products/`.
- [x] Tạo bộ catalog demo riêng cho Preview/local trong `server/data/preview/catalog.ts`.
- [x] Bổ sung mẫu biến môi trường riêng cho Preview và local.
- [ ] Cấu hình các biến Preview trong Vercel và redeploy nhánh `dev`.
- [ ] Kiểm tra đăng nhập, CRUD catalog và upload ảnh trên Preview Deployment.

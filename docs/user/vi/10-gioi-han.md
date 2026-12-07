# Giới Hạn

Biết thư viện *không* hỗ trợ những gì giúp bạn quyết định có phù hợp không và lên kế hoạch thay thế.

---

## Mọi giá trị cell phải là string

`T` phải thỏa `Record<string, string>`. Mọi giá trị cell — kể cả số, ngày, boolean — đều lưu và quản lý dưới dạng string.

**Ảnh hưởng:** Bạn phải convert dữ liệu trước khi truyền vào `initialData`, và convert lại trước khi lưu.

```ts
// Convert khi tải
const rows = apiRows.map(r => ({
  ...r,
  price: String(r.price),
  active: r.active ? '1' : '0',
}))

// Convert khi lưu
const payload = changes.map(c => ({
  ...c,
  price: Number(c.price),
  active: c.active === '1',
}))
```

**Lý do:** Lưu mọi thứ dưới dạng string tránh lỗi ép kiểu, đơn giản hóa vòng đời chỉnh sửa cell (input luôn là string), và làm undo/redo dễ serialize.

---

## Chiều cao dòng cố định

Mọi dòng cao bằng nhau (`rowHeight`, hoặc giá trị mặc định theo `size`). Không hỗ trợ chiều cao dòng thay đổi hay tự co giãn theo nội dung. Cell `textarea` hiển thị giá trị trên một dòng và mở ô soạn nổi để nhập nhiều dòng.

---

## Không có filter theo từng cột

`searchable` thêm một ô tìm kiếm khớp trên mọi cột. Chưa có filter riêng cho từng cột ([#62](https://github.com/zzgiabaozzbui/edit-table-pro/issues/62)). Nếu cần ngay, hãy tự lọc `initialData` (hoặc `value` ở chế độ controlled).

Sort chỉ chạy phía client: đặt `sortable` trên cột. Sort hoặc filter phía server nghĩa là fetch dòng mới rồi truyền vào bằng `ref.setData(rows)` hoặc `value` controlled.

---

## Không kéo đổi thứ tự cột

Cột có thể đổi độ rộng bằng cách kéo mép header, và ẩn, hiện hoặc ghim trái/phải từ menu header, nhưng không kéo được sang vị trí khác. Hãy đổi thứ tự trong mảng `columns`.

---

## Không virtual hóa cột

Chỉ dòng được virtual hóa. Tất cả cột hiển thị được render cho mỗi dòng hiển thị. Với bảng có 50+ cột, điều này có thể gây giảm frame rate khi cuộn.

---

## Không có validate async

`validate` là đồng bộ. Với kiểm tra unique phía server hay tra cứu async, dùng `sideEffect` với `trigger: 'blur'` và cập nhật cột trạng thái anh em thay vì ghi ngược vào trạng thái lỗi của cell nguồn.

---

## Không có dòng tree / nhóm

Dòng phân cấp (cha-con), nhóm dòng, pivot và master-detail không được hỗ trợ. Bảng render danh sách phẳng.

---

## Không có merge cell

Merge cell kiểu `colspan` / `rowspan` không được hỗ trợ.

---

## Không ghim dòng dữ liệu

Dòng header giữ nguyên khi cuộn nếu bật `sticky`, và `footer` trên cột thêm một dòng tổng hợp cố định. Không hỗ trợ ghim một dòng dữ liệu bất kỳ lên đầu hoặc xuống cuối.

---

## Không có phân trang built-in

Virtual list xử lý dataset lớn mà không cần phân trang — nhưng toàn bộ dataset nằm trong bộ nhớ. Với dữ liệu fetch theo trang từ server, hãy append dòng khi người dùng cuộn (`appendRows` từ context) hoặc thay toàn bộ dữ liệu bằng `ref.setData(rows)`.

---

## Không có công thức hay xuất `.xlsx`

Cell chứa giá trị thuần, không có engine công thức. Chỉ xuất CSV (UTF-8 có BOM, mở đúng trong Excel).

---

## Không có menu chuột phải

Chuột phải chưa mở menu copy / paste / fill. Hãy dùng phím tắt (`Ctrl+C`, `Ctrl+V`, `Ctrl+D`, `Ctrl+R`) hoặc fill handle.

---

## Khi nào nên dùng thư viện khác

Cân nhắc thư viện grid đầy đủ tính năng (AG Grid, Handsontable) nếu bạn cần:

- Row model phía server với UI sort, filter và phân trang
- Dòng tree / nhóm, pivot, master-detail
- Merge cell hoặc ghim dòng dữ liệu
- Kéo-thả đổi thứ tự cột
- Công thức kiểu Excel hoặc xuất `.xlsx`
- Chiều cao dòng thay đổi

Với bảng chỉ đọc có giao diện tùy biến hoàn toàn, thư viện headless như TanStack Table phù hợp hơn.

edit-table-pro phù hợp nhất cho **form nhập liệu dạng bảng** — dataset giới hạn nơi người dùng cần sửa nhiều dòng nhanh, với validate, tự động lưu, undo/redo, và fill-down.

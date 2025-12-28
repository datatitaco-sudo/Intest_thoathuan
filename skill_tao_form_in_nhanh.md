---
title: Quy Chuẩn Tạo Form In Nhanh
description: Hướng dẫn kỹ thuật và quy chuẩn thiết kế form in HTML cho các dự án AppSheet
version: 2.0.0
tags: [print-form, html, css, appsheet-api, guide]
last_updated: 2025-12-26
---

# 🖨️ Quy Chuẩn Tạo Form In Nhanh

> **Mục tiêu**: Chuẩn hóa quy trình tạo form in, đảm bảo tính thống nhất về giao diện, cấu trúc code và hiệu năng khi tích hợp với AppSheet API.

## 1. 📂 Quy Định Tên File
*   **Format**: `form_in_[tên-form-kebab-case].html`
*   **Ví dụ**: `form_in_phieu-nhap-kho.html`, `form_in_de-xuat-muon-tra.html`
*   **Vị trí**: Lưu trong thư mục dự án tương ứng (ví dụ `form_in_va/`).

## 2. 🏗️ Cấu Trúc Layout
Phân loại form để áp dụng CSS page-size phù hợp:

### 2.1. Phân Loại
| Loại Form | Kích thước & Padding | Mục đích sử dụng |
| :--- | :--- | :--- |
| **Form A4** | `size: A4; margin: 0;` (Padding body: `20mm 15mm`) | Phiếu in, biên bản, văn bản hành chính |
| **Form Label** | Tuỳ chỉnh (VD: `35mm 22mm`) | Tem nhãn tài sản, QR Code dán |

### 2.2. Bố Cục Chuẩn (Form A4)
1.  **Header**:
    *   Left: Logo (80x80px)
    *   Center: Tên công ty / Tổ chức
    *   Right: Mã biểu mẫu (nếu có)
2.  **Title**: Tên form (In hoa, Bold, 22px), dòng "Ngày... tháng... năm..."
3.  **Body**:
    *   Thông tin chung (Grid/Flex layout)
    *   Bảng dữ liệu (nếu có)
4.  **Footer**: Chữ ký (Người lập, Trưởng bộ phận, Giám đốc, v.v.)

### 2.3. Page Layout (Màn hình)
Giao diện trang HTML phải chia làm **2 cột** theo tỷ lệ **10:2** (CSS Grid hoặc Flexbox):
*   **Cột trái (10 phần)**: Nội dung form in (Paper UI).
*   **Cột phải (2 phần)**: Panel điều khiển (Chọn khổ giấy, Margin, Watermark, Nút Print). Class `.no-print`.
```css
.page-container {
    display: grid;
    grid-template-columns: 10fr 2fr;
    gap: 20px;
}
@media print {
    .page-container { display: block; }
    .controls-panel { display: none !important; }
}
```

## 3. 🎨 Design System & Style
Sử dụng các giá trị style chuẩn bên dưới để đảm bảo nhận diện thương hiệu.

*   **Typography**: Font `Times New Roman`, serif.
*   **Màu Sắc**:
    *   Header Bảng: `var(--header-bg-color)` (hoặc màu thương hiệu)
    *   Màu Nhấn/Đơn vị: `var(--primary-color)` (hoặc màu chủ đạo)
*   **Font Size**:
    *   Title: `22px` (Bold)
    *   Body Text: `14px`
    *   Table Content: `12px - 13px`
*   **Paper UI**: Đặt background body màu xám (`#eeeeee`), form container màu trắng kèm `box-shadow` để làm nổi bật trang giấy trên màn hình.

### 🛡️ Print CSS Essential
```css
@media print {
    @page { margin: 0; size: A4; }
    body { margin: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .no-print { display: none !important; }
}
```
## 4. 🛠️ Tính Năng Bắt Buộc (Advanced)
Form in **PHẢI** tích hợp các tính năng sau để đảm bảo trải nghiệm người dùng:

### 4.1. Xử Lý Ngắt Trang (Page Break)
*   **Table Header**: Header bảng phải lặp lại khi sang trang mới (`thead { display: table-header-group; }`).
*   **Tránh ngắt dòng xấu**: Không ngắt dòng giữa các ô của một hàng (`tr { page-break-inside: avoid; }`).
*   **Chữ ký**: Khối chữ ký phải luôn nằm cùng một trang, không bị cắt đôi (`.signature-block { page-break-inside: avoid; }`).

### 4.2. Tùy Chỉnh Độ Rộng Cột (Column Width)
*   **Cơ chế**: Cho phép người dùng hoặc lập trình viên dễ dàng điều chỉnh độ rộng cột (`<colgroup>`, `width` attribute hoặc CSS).
*   **Linh hoạt**: Với các bảng nội dung dài, nên thiết lập `table-layout: fixed;` và cho phép text wrap để tránh vỡ layout.

### 4.3. Nút Chức Năng (Actions)
*   **Nút Print**: BẮT BUỘC phải có nút "In Form" (`window.print()`).
*   **Vị trí**: Đặt ở góc trên cùng hoặc dưới cùng, có class `.no-print` để ẩn khi in.
*   **Cấu hình**: Phải có panel/modal cho phép tùy chỉnh **Khổ giấy** (A4, A5, Letter) và **Margin** (Padding) trước khi in. CSS phải sử dụng biến (CSS Variables) để cập nhật các giá trị này dynamic.

### 4.4. Watermark (Tuỳ chọn)
*   **Toggle**: Cho phép bật/tắt watermark qua checkbox hoặc dropdown.
*   **Nội dung**: "BẢN SAO", "DRAFT", "MẪU", hoặc tuỳ chỉnh.
*   **CSS**: Sử dụng `::before` pseudo-element với `position: fixed`, `opacity: 0.1`, `transform: rotate(-45deg)`, `z-index: -1`.
```css
.watermark::before {
    content: "BẢN SAO";
    position: fixed;
    top: 50%; left: 50%;
    transform: translate(-50%, -50%) rotate(-45deg);
    font-size: 100px;
    opacity: 0.08;
    z-index: -1;
}
```

### 4.5. Responsive cho Mobile
*   **Yêu cầu**: Form phải xem được trên điện thoại trước khi in (scroll ngang nếu cần).
*   **CSS Mobile**: Thêm `@media screen and (max-width: 768px)` để điều chỉnh font-size, padding.
*   **Overflow**: Container chính nên có `overflow-x: auto` để user có thể scroll ngang xem bảng lớn.

---

## 5. ⚙️ Quy Tắc JavaScript & API
### 5.1. Pattern Call API
Sử dụng hàm `fetchDataFromAPI` chuẩn với cơ chế xử lý lỗi và loading state.

*   **Loading UI**: BẮT BUỘC có hiệu ứng loading khi đang gọi API.
*   **Logging**: BẮT BUỘC log `console.log` tại các điểm: trước khi gọi API (selector), sau khi nhận response (data), và khi có lỗi (`console.error`). Giúp debug khi API không hoạt động.
*   **Performance**: Nếu gọi data từ nhiều bảng, BẮT BUỘC dùng `Promise.all()` để chạy song song. **TUYỆT ĐỐI KHÔNG** await tuần tự.
*   **Selector**: Sử dụng `Filter(TableName, ...)` thay vì load toàn bộ bảng.

### 5.2. Code Mẫu Full (Best Practice)
```javascript
const API_CONFIG = {
    baseUrl: 'https://api.appsheet.com/api/v2/apps/',
    appId: 'YOUR_APP_ID',
    accessKey: 'YOUR_ACCESS_KEY'
};

async function fetchDataFromAPI(id_param) {
    // 1. Cấu hình bảng và điều kiện lọc
    const tableName = ""; // VD: "tai_san_dc_th"
    const selector = `Filter(${tableName}, [Key_Column]="${id_param}")`;

    // 2. Hiển thị Loading
    const loadingElement = document.getElementById('loading');
    if (loadingElement) loadingElement.style.display = 'block';

    console.log('🔍 Fetching:', selector);

    try {
        const url = `${API_CONFIG.baseUrl}${API_CONFIG.appId}/tables/${encodeURIComponent(tableName)}/Action`;
        const requestBody = {
            Action: 'Find',
            Properties: { Selector: selector },
            Rows: []
        };

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                applicationAccessKey: API_CONFIG.accessKey,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(requestBody)
        });

        if (!response.ok) throw new Error(`API Error: ${response.status}`);
        
        const data = await response.json();
        const result = Array.isArray(data) ? data : (data.Rows || []);
        console.log('✅ Found:', result.length);
        
        return result;

    } catch (error) {
        console.error('❌ Error fetching data:', error);
        alert('Lỗi tải dữ liệu. Vui lòng thử lại!'); // Báo lỗi cho user
        throw error;
    } finally {
        // 3. Ẩn Loading (Luôn chạy bất kể thành công hay thất bại)
        if (loadingElement) loadingElement.style.display = 'none';
    }
}
```

### 5.3. Helper Functions (Tiện ích)
```javascript
// Format số tiền (VND)
function formatCurrency(amount) {
    return new Intl.NumberFormat('vi-VN').format(amount) + ' đ';
}

// Format ngày tháng (DD/MM/YYYY)
function formatDate(dateString) {
    const d = new Date(dateString);
    return d.toLocaleDateString('vi-VN');
}

// Đọc số thành chữ (cơ bản)
function numberToVietnameseWords(num) {
    const units = ['', 'nghìn', 'triệu', 'tỷ'];
    const digits = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
    // ... (sử dụng thư viện hoặc tự implement đầy đủ)
    return `${num} (bằng chữ)`;
}
```

### 5.4. QR Code Integration
Sử dụng thư viện `qrcode.js` (CDN) để tạo QR Code động:
```html
<script src="https://cdn.jsdelivr.net/npm/qrcodejs@1.0.0/qrcode.min.js"></script>
<div id="qrcode"></div>
<script>
    new QRCode(document.getElementById("qrcode"), {
        text: "https://example.com/asset/123",
        width: 80,
        height: 80
    });
</script>
```

---

## 6. 📝 Quy Trình Prompting
Để tạo form mới nhanh chóng và chính xác, hãy sử dụng **Prompt Template** đã được chuẩn hóa.

> **Tham khảo**: File `mau_prompt_tao_form.md` trong cùng thư mục.

**Yêu cầu bắt buộc trong Prompt:**
1.  **Mapping Field**: Phải chỉ rõ nguồn dữ liệu (`URL Param` hay `API Column`) và ID thẻ HTML đích.
    *   *Format*: `[Tên field] - Src: [Column_Name] -> Dest: [#id_element]`
2.  **Mapping Table**: Định nghĩa rõ ràng cột nào của bảng HTML lấy dữ liệu từ cột nào của API.
3.  **Special Features**: Check kỹ các yêu cầu đặc biệt (QR Code, Đọc số thành chữ, Checkbox).

## 7. ✅ Checklist Kiểm Tra
Trước khi bàn giao form, cần verify các mục sau:
- [ ] **Print Preview**: Kiểm tra trên Chrome (Ctrl+P). Layout không bị vỡ, ngắt trang hợp lý.
- [ ] **No-Print**: Các nút in/cấu hình phải ẩn khi in.
- [ ] **Data Mapping**: Dữ liệu đổ đúng vị trí, format số/ngày tháng chuẩn Việt Nam.
- [ ] **Loading State**: Có spinner quay khi đang tải dữ liệu.
- [ ] **Console Log**: Không có lỗi đỏ (error) trong Console khi chạy.

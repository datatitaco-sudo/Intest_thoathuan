/**
 * Bản Thỏa Thuận - Print Form Logic
 * 
 * Features:
 * - URL Param parsing for header info
 * - AppSheet API integration for table details
 * - Dynamic Table Rendering
 * - Number to Vietnamese Words
 * - Print Configuration
 */

// --- Configuration ---
const API_CONFIG = {
    appId: 'c048261a-e8f3-4223-926c-c9d81b4944c4',
    accessKey: 'V2-I2t0D-ulE7s-CJvBB-9g2Px-ZiRou-OIUI3-fquRd-YyJf4',
    tableName: 'CtThoaThuan',
    parentTable: 'ThoaThuan'
};

const FIELD_MAPPING = {
    // ID: Column Name (or URL Param fallback)
    'Sott': 'Sott',
    'LoaiThoaThuan': 'LoaiThoaThuan',
    'NgayKy': 'NgayKy',
    'TenKH': 'TenKH',
    'DaiDien': 'DaiDien',
    'MST': 'MST',
    'CCCD': 'CCCD',
    'DiaChi': 'DiaChi',
    'DienThoai': 'DienThoai',
    'ChietKhau': 'ChietKhau',
    'GhiChu': 'GhiChu',
    'TuNgay': 'TuNgay',
    'DenNgay': 'DenNgay'
};

// --- Initialization ---
window.onload = async function () {
    // 1. Get ID from URL
    const urlParams = new URLSearchParams(window.location.search);
    const sott = urlParams.get('Sott');

    // 2. Initial Population from URL (Fast fallback)
    populateHeaderFromParams(urlParams);

    if (sott) {
        // Generate QR Code
        generateQRCode(sott);

        // 3. Fetch Data (Parallel)
        showLoading(true);
        try {
            await Promise.all([
                loadParentData(sott),
                loadTableData(sott)
            ]);
        } catch (err) {
            console.error(err);
        } finally {
            showLoading(false);
        }
    } else {
        console.warn('⚠️ No "Sott" parameter found in URL.');
    }
};

// --- 1. Populate Header (Hybrid: Params + API) ---
function populateHeaderFromParams(urlParams) {
    for (const [elementId, paramName] of Object.entries(FIELD_MAPPING)) {
        const value = urlParams.get(paramName);
        if (value) updateElement(elementId, value);
    }
}

function updateElement(id, value) {
    const element = document.getElementById(id);
    if (element) {
        element.textContent = value;
        // Special: Signature Mirroring
        if (id === 'DaiDien') {
            const sig = document.getElementById('DaiDien_Sig');
            if (sig) sig.textContent = value;
        }
    }
}

// --- 2. API Data Loading ---
async function fetchAppSheetData(tableName, selector) {
    console.log(`🔍 Fetching ${tableName} with selector: ${selector}`);
    const url = `https://api.appsheet.com/api/v2/apps/${API_CONFIG.appId}/tables/${encodeURIComponent(tableName)}/Action`;

    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'applicationAccessKey': API_CONFIG.accessKey,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            Action: 'Find',
            Properties: { Selector: selector },
            Rows: []
        })
    });

    if (!response.ok) throw new Error(`API Error (${tableName}): ${response.status}`);
    const data = await response.json();
    return Array.isArray(data) ? data : (data.Rows || []);
}

async function loadParentData(sott) {
    try {
        const rows = await fetchAppSheetData(API_CONFIG.parentTable, `Filter(${API_CONFIG.parentTable}, [Sott]="${sott}")`);
        if (rows.length > 0) {
            const row = rows[0];
            console.log('✅ Parent Data Loaded:', row);

            // Map API data to UI
            for (const [elementId, colName] of Object.entries(FIELD_MAPPING)) {
                if (row[colName]) {
                    updateElement(elementId, row[colName]);
                }
            }
        }
    } catch (error) {
        console.error('❌ Error loading parent data:', error);
    }
}

async function loadTableData(sott) {
    try {
        const rows = await fetchAppSheetData(API_CONFIG.tableName, `Filter(${API_CONFIG.tableName}, [Sott]="${sott}")`);
        console.log(`✅ Details Loaded: ${rows.length} rows`);
        renderTable(rows);
    } catch (error) {
        console.error('❌ Error loading details:', error);
        alert('Lỗi tải dữ liệu chi tiết.');
    }
}

// --- 3. Render Table ---
function renderTable(rows) {
    const tbody = document.getElementById('table-body');
    tbody.innerHTML = '';

    let totalAmount = 0;

    rows.forEach((row, index) => {
        const tr = document.createElement('tr');

        // Mapping: TenVT, Dvt, SoLuong, DonGia, ThanhTien
        const tenVT = row['TenVT'] || '';
        const dvt = row['Dvt'] || '';
        const soLuong = parseFloat(row['SoLuong']) || 0;
        const donGia = parseFloat(row['DonGia']) || 0;
        const thanhTien = parseFloat(row['ThanhTien']) || 0;

        totalAmount += thanhTien;

        tr.innerHTML = `
            <td class="text-center">${index + 1}</td>
            <td>${tenVT}</td>
            <td class="text-center">${dvt}</td>
            <td class="text-center">${formatNumber(soLuong)}</td>
            <td class="text-right">${formatNumber(donGia)}</td>
            <td class="text-right text-bold" style="font-size: 1.1em;">${formatNumber(thanhTien)}</td>
        `;
        tbody.appendChild(tr);
    });

    // Update Footer
    document.getElementById('total-amount').textContent = formatNumber(totalAmount) + ' VNĐ';
    document.getElementById('amount-in-words').textContent = toVietnamese(totalAmount) + ' đồng.';
}

// --- Formatters ---
function formatNumber(num) {
    return new Intl.NumberFormat('vi-VN').format(num);
}

function formatCurrency(num) {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(num);
}

// --- UI Controls ---
function showLoading(isLoading) {
    const el = document.getElementById('loading-overlay');
    if (el) el.style.display = isLoading ? 'flex' : 'none';
}

function updatePaperSize() {
    const size = document.getElementById('paper-size').value;
    const root = document.documentElement;

    switch (size) {
        case 'A4':
            root.style.setProperty('--paper-width', '210mm');
            root.style.setProperty('--paper-height', '297mm');
            break;
        case 'A5':
            root.style.setProperty('--paper-width', '148mm');
            root.style.setProperty('--paper-height', '210mm');
            break;
        case 'Letter':
            root.style.setProperty('--paper-width', '215.9mm');
            root.style.setProperty('--paper-height', '279.4mm');
            break;
    }
}

function updateMargins() {
    const top = document.getElementById('margin-top').value;
    const left = document.getElementById('margin-left').value;
    const root = document.documentElement;

    root.style.setProperty('--margin-top', top + 'mm');
    root.style.setProperty('--margin-left', left + 'mm');
    root.style.setProperty('--margin-right', left + 'mm'); // Symmetric
}

function generateQRCode(text) {
    const container = document.getElementById('qrcode');
    if (container) {
        container.innerHTML = '';
        new QRCode(container, {
            text: text,
            width: 80,
            height: 80
        });
    }
}

// --- Number to Words (Vietnamese - Robust) ---
const DOC_SO = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
const DOC_DON_VI = ['', 'nghìn', 'triệu', 'tỷ', 'nghìn tỷ', 'triệu tỷ'];

function docBaSo(n, readZeroHundreds) {
    let str = "";
    const hund = Math.floor(n / 100);
    const ten = Math.floor((n % 100) / 10);
    const unit = n % 10;

    if (readZeroHundreds || hund > 0) {
        str += DOC_SO[hund] + " trăm";
        str += " ";
    }

    if (ten > 1) {
        str += DOC_SO[ten] + " mươi";
        if (unit === 1) str += " mốt";
        else if (unit === 5) str += " lăm";
        else if (unit > 0) str += " " + DOC_SO[unit];
    } else if (ten === 1) {
        str += "mười";
        if (unit === 1) str += " một"; // 'mười một' not 'mười mốt'
        else if (unit === 5) str += " lăm";
        else if (unit > 0) str += " " + DOC_SO[unit];
    } else if (readZeroHundreds && unit > 0) { // ten === 0
        str += "lẻ " + DOC_SO[unit];
    } else if (unit > 0) { // ten === 0, no hundreds read (start of number < 100)
        str += DOC_SO[unit];
    }

    return str.trim();
}

function toVietnamese(number) {
    if (number === 0) return "Không";

    // Fix: Handle integers only
    number = Math.floor(Math.abs(number));

    let str = "";
    let i = 0;

    while (number > 0) {
        const chunk = number % 1000;
        if (chunk > 0) {
            // Read hundreds if it's not the highest chunk (i > 0) or if it has 3 digits
            // Actually standard rule: read zero hundreds if followed by higher magnitude? No.
            // Rule: "linh/lẻ" is handled in docBaSo. 
            // We pass true to readZeroHundreds if we are at a lower chunk (i>0) AND the chunk < 100.
            // Wait, standard is: 1005 -> Một nghìn không trăm linh năm.
            // My docBaSo logic: if readZeroHundreds=true, 005 -> "khong tram le nam".
            // We need to decide properly.

            const s = docBaSo(chunk, number >= 1000);
            // Wait, passing `number >= 1000` isn't quite right for the loop.
            // Correct approach: if this chunk is NOT the leading chunk, we must read hundreds (even 0).
            // But my simple loop extracts from bottom up.

            let unitStr = DOC_DON_VI[i];
            str = s + (unitStr ? " " + unitStr : "") + " " + str;
        }
        number = Math.floor(number / 1000);
        i++;
    }

    // Cleanup double spaces
    str = str.trim();
    // Capitalize
    return str.charAt(0).toUpperCase() + str.slice(1);
}

// Improved Logic for loop above was slighly risky, using a proven string-based chunker for safety
toVietnamese = function (number) {
    if (!number) return "Không";
    const strNum = Math.floor(Math.abs(number)).toString();
    const chunks = [];

    // Split into 3-digit chunks
    for (let i = strNum.length; i > 0; i -= 3) {
        chunks.unshift(strNum.substring(Math.max(0, i - 3), i));
    }

    let result = "";
    for (let i = 0; i < chunks.length; i++) {
        const chunkInt = parseInt(chunks[i]);
        if (chunkInt === 0) continue;

        const isLastChunk = i === chunks.length - 1;
        const readZeroHundreds = i > 0; // Read "không trăm" if not the very first chunk

        let chunkText = docBaSo(chunkInt, readZeroHundreds);

        // Add unit
        const unitIndex = chunks.length - 1 - i;
        if (DOC_DON_VI[unitIndex]) {
            chunkText += " " + DOC_DON_VI[unitIndex];
        }

        result += chunkText + " ";
    }

    result = result.trim();
    return result.charAt(0).toUpperCase() + result.slice(1);
};


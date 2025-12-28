/**
 * Bản Thỏa Thuận - Print Form Logic
 * Architecture: Model-View-Controller (ish)
 * 1. Model: Fetches data from AppSheet API or URL Params.
 * 2. View: Renders data to DOM.
 * 3. Controller: Orchestrates flow (Validation -> Fetch -> Render).
 */

const CONFIG = {
    api: {
        appId: 'c048261a-e8f3-4223-926c-c9d81b4944c4',
        accessKey: 'V2-I2t0D-ulE7s-CJvBB-9g2Px-ZiRou-OIUI3-fquRd-YyJf4',
        parentTable: 'ThoaThuan',
        childTable: 'CtThoaThuan'
    },
    fields: {
        // Form Field ID : Data Column Name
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
    }
};

// --- MODEL ---
const AppModel = {
    async fetchBySott(sott) {
        console.log(`🚀 Starting data fetch for Sott: ${sott}`);
        try {
            const [parentData, childData] = await Promise.all([
                this._fetchTable(CONFIG.api.parentTable, sott),
                this._fetchTable(CONFIG.api.childTable, sott)
            ]);

            // Validation: Parent must exist to be valid API data
            if (parentData.length === 0 && childData.length === 0) {
                return null; // Signal fallback
            }

            return {
                parent: parentData[0] || {}, // First match
                children: childData || []
            };
        } catch (error) {
            console.error("❌ API Fetch Failed:", error);
            return null; // Signal fallback
        }
    },

    getFromParams() {
        console.log("⚠️ Fallback: Reading from URL Params");
        const params = new URLSearchParams(window.location.search);
        const parent = {};

        for (const [key, col] of Object.entries(CONFIG.fields)) {
            parent[key] = params.get(col) || "";
        }

        return {
            parent: parent,
            children: [] // No child data from params
        };
    },

    async _fetchTable(tableName, sott) {
        const selector = `Filter(${tableName}, [Sott]="${sott}")`;
        const url = `https://api.appsheet.com/api/v2/apps/${CONFIG.api.appId}/tables/${encodeURIComponent(tableName)}/Action`;

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'applicationAccessKey': CONFIG.api.accessKey,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                Action: 'Find',
                Properties: { Selector: selector },
                Rows: []
            })
        });

        if (!response.ok) throw new Error(`${tableName} API Error: ${response.status}`);
        const data = await response.json();
        return Array.isArray(data) ? data : (data.Rows || []);
    }
};

// --- VIEW ---
const View = {
    render(data) {
        if (!data) return;

        // 1. Render Header (Parent)
        this._renderParent(data.parent);

        // 2. Render Table (Children)
        this._renderChildren(data.children);

        // 3. QR Code
        if (data.parent.Sott) {
            this._renderQR(data.parent.Sott);
        }
    },

    _renderParent(parentData) {
        for (const [elementId, colName] of Object.entries(CONFIG.fields)) {
            // Map directly if key exists in data, else keep blank
            const value = parentData[colName] || parentData[elementId] || "";
            const el = document.getElementById(elementId);
            if (el) {
                el.textContent = value;
                // Special: Signature Mirroring
                if (elementId === 'DaiDien') {
                    const sig = document.getElementById('DaiDien_Sig');
                    if (sig) sig.textContent = value;
                }
            }
        }
    },

    _renderChildren(rows) {
        const tbody = document.getElementById('table-body');
        if (!tbody) return;
        tbody.innerHTML = '';

        let totalAmount = 0;

        rows.forEach((row, index) => {
            const tr = document.createElement('tr');

            // Safe Access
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
                <td class="text-center">${View.formatNumber(soLuong)}</td>
                <td class="text-right">${View.formatNumber(donGia)}</td>
                <td class="text-right text-bold" style="font-size: 1.1em;">${View.formatNumber(thanhTien)}</td>
            `;
            tbody.appendChild(tr);
        });

        // Footer
        this._updateFooter(totalAmount);
    },

    _updateFooter(total) {
        const elTotal = document.getElementById('total-amount');
        const elWords = document.getElementById('amount-in-words');

        if (elTotal) elTotal.textContent = View.formatNumber(total) + ' VNĐ';
        if (elWords) elWords.textContent = toVietnamese(total) + ' đồng.';
    },

    _renderQR(text) {
        const container = document.getElementById('qrcode');
        if (container) {
            container.innerHTML = '';
            new QRCode(container, {
                text: text,
                width: 80,
                height: 80
            });
        }
    },

    showLoading(isLoading) {
        const el = document.getElementById('loading-overlay');
        if (el) el.style.display = isLoading ? 'flex' : 'none';
    },

    formatNumber(num) {
        return new Intl.NumberFormat('vi-VN').format(num);
    }
};

// --- CONTROLLER ---
window.onload = async function () {
    // Basic setup from URL
    const urlParams = new URLSearchParams(window.location.search);
    const sott = urlParams.get('Sott');

    let instanceData = null;

    if (sott) {
        View.showLoading(true);
        // Strategy: Try API first -> Fallback to Params
        instanceData = await AppModel.fetchBySott(sott);
        View.showLoading(false);
    }

    if (!instanceData) {
        instanceData = AppModel.getFromParams();
    }

    View.render(instanceData);
};

// --- UTILS (UI Helpers) ---
// Print Config Helper
window.updatePaperSize = function () {
    const size = document.getElementById('paper-size').value;
    const root = document.documentElement;
    switch (size) {
        case 'A4': root.style.setProperty('--paper-width', '210mm'); root.style.setProperty('--paper-height', '297mm'); break;
        case 'A5': root.style.setProperty('--paper-width', '148mm'); root.style.setProperty('--paper-height', '210mm'); break;
        case 'Letter': root.style.setProperty('--paper-width', '215.9mm'); root.style.setProperty('--paper-height', '279.4mm'); break;
    }
};

window.updateMargins = function () {
    const top = document.getElementById('margin-top').value;
    const left = document.getElementById('margin-left').value;
    document.documentElement.style.setProperty('--margin-top', top + 'mm');
    document.documentElement.style.setProperty('--margin-left', left + 'mm');
    document.documentElement.style.setProperty('--margin-right', left + 'mm');
};

// --- Number to Words (Original Logic Preserved) ---
const DOC_SO = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
const DOC_DON_VI = ['', 'nghìn', 'triệu', 'tỷ', 'nghìn tỷ', 'triệu tỷ'];

function docBaSo(n, readZeroHundreds) {
    let str = "";
    const hund = Math.floor(n / 100);
    const ten = Math.floor((n % 100) / 10);
    const unit = n % 10;
    if (readZeroHundreds || hund > 0) { str += DOC_SO[hund] + " trăm"; str += " "; }
    if (ten > 1) { str += DOC_SO[ten] + " mươi"; if (unit === 1) str += " mốt"; else if (unit === 5) str += " lăm"; else if (unit > 0) str += " " + DOC_SO[unit]; }
    else if (ten === 1) { str += "mười"; if (unit === 1) str += " một"; else if (unit === 5) str += " lăm"; else if (unit > 0) str += " " + DOC_SO[unit]; }
    else if (readZeroHundreds && unit > 0) { str += "lẻ " + DOC_SO[unit]; }
    else if (unit > 0) { str += DOC_SO[unit]; }
    return str.trim();
}

window.toVietnamese = function (number) {
    if (!number) return "Không";
    const strNum = Math.floor(Math.abs(number)).toString();
    const chunks = [];
    for (let i = strNum.length; i > 0; i -= 3) chunks.unshift(strNum.substring(Math.max(0, i - 3), i));
    let result = "";
    for (let i = 0; i < chunks.length; i++) {
        const chunkInt = parseInt(chunks[i]);
        if (chunkInt === 0) continue;
        const readZeroHundreds = i > 0;
        let chunkText = docBaSo(chunkInt, readZeroHundreds);
        const unitIndex = chunks.length - 1 - i;
        if (DOC_DON_VI[unitIndex]) chunkText += " " + DOC_DON_VI[unitIndex];
        result += chunkText + " ";
    }
    result = result.trim();
    return result.charAt(0).toUpperCase() + result.slice(1);
};

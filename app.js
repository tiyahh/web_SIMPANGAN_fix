// ==========================================
// SIMPANGAN APP LOGIC (MOCK DATABASE & UI)
// ==========================================

// --- MOCK DATABASE STATE ---
let state = {
    currentUser: {
        username: 'admin',
        name: 'Fathiyah Az Zahra',
        role: 'Kepala Dinas',
        avatar: 'KD'
    },
    commodities: [
        { id: '1', name: 'Beras Premium', stock: 480, demand: 420, buffer: 120, trend: 'Stabil', status: 'Aman' },
        { id: '2', name: 'Cabai Merah Keriting', stock: 4.5, demand: 8.0, buffer: 2.0, trend: 'Turun', status: 'Kritis' },
        { id: '3', name: 'Bawang Merah', stock: 24, demand: 28, buffer: 8, trend: 'Naik', status: 'Waspada' },
        { id: '4', name: 'Daging Sapi Lokal', stock: 8.5, demand: 10.0, buffer: 3.0, trend: 'Stabil', status: 'Waspada' }
    ],
    regions: [
        { id: 'utara', name: 'Wilayah Utara', fsi: 88.5, status: 'aman', critical: '-', desc: 'Lumbung padi utama, pasokan beras melimpah.' },
        { id: 'timur', name: 'Wilayah Timur', fsi: 61.2, status: 'siaga', critical: 'Cabai Merah, Beras', desc: 'Wilayah terluar, biaya logistik tinggi menyebabkan fluktuasi harga.' },
        { id: 'selatan', name: 'Wilayah Selatan', fsi: 68.4, status: 'waspada', critical: 'Daging Sapi', desc: 'Sektor peternakan stabil namun konsumsi meningkat tajam.' },
        { id: 'barat', name: 'Wilayah Barat', fsi: 75.3, status: 'waspada', critical: 'Bawang Merah', desc: 'Distribusi agak terhambat karena kondisi geografis jalan.' },
        { id: 'pusat', name: 'Wilayah Pusat', fsi: 84.1, status: 'aman', critical: '-', desc: 'Pusat pergudangan Bulog & cold storage dinas.' }
    ],
    users: [
        { id: 'u1', name: 'Fathiyah Az Zahra', email: 'tyah@pangan.go.id', role: 'Kepala Dinas', status: 'Aktif', lastActive: 'Sekarang' },
        { id: 'u2', name: 'Siti Rahmawati, S.Pt', email: 'siti.rahma@pangan.go.id', role: 'Admin Sistem', status: 'Aktif', lastActive: '10 Menit Lalu' },
        { id: 'u3', name: 'Dian Saputra', email: 'dian.sap@pangan.go.id', role: 'Petugas Lapangan', status: 'Aktif', lastActive: '2 Jam Lalu' },
        { id: 'u4', name: 'Bambang Tri', email: 'btri@pangan.go.id', role: 'Petugas Lapangan', status: 'Nonaktif', lastActive: '3 Hari Lalu' }
    ],
    settings: {
        bufferDays: 25,
        fsiWarning: 70,
        inflationAlert: 2.5,
        forecastMethod: 'arima',
        autoRecommend: 'on'
    },
    notifications: [
        { id: 1, text: "Stok Cabai Merah di Wilayah Timur menipis!", time: "5 m yang lalu", type: "critical" },
        { id: 2, text: "Inflasi bulanan Bawang Merah naik melebihi batas 2.5%", time: "1 j yang lalu", type: "warning" },
        { id: 3, text: "Data pasokan Wilayah Utara diperbarui oleh Dian", time: "2 j yang lalu", type: "info" }
    ]
};

// --- CHART HANDLES ---
let aggregateChart = null;
let singleCommodityChart = null;

// --- INITIALIZATION ---
document.addEventListener("DOMContentLoaded", () => {
    // Splash screen hide logic
    const splash = document.getElementById("splash-screen");
    if (splash) {
        setTimeout(() => {
            splash.style.opacity = '0';
            splash.style.pointerEvents = 'none';
            setTimeout(() => {
                splash.remove();
            }, 500);
        }, 1500);
    }

    // 1. Initial Icon Rendering
    lucide.createIcons();

    // 2. Set Dates
    updateLiveDate();

    // 3. Login Check
    const loginForm = document.getElementById("login-form");
    loginForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const username = document.getElementById("login-email").value;
        if (username) {
            login(username);
        }
    });

    // Password visibility toggle
    const togglePasswordBtn = document.getElementById("toggle-password-btn");
    if (togglePasswordBtn) {
        togglePasswordBtn.addEventListener("click", () => {
            const passwordInput = document.getElementById("login-password");
            const toggleIcon = document.getElementById("toggle-password-icon");
            if (passwordInput.type === "password") {
                passwordInput.type = "text";
                toggleIcon.setAttribute("data-lucide", "eye-off");
            } else {
                passwordInput.type = "password";
                toggleIcon.setAttribute("data-lucide", "eye");
            }
            lucide.createIcons();
        });
    }

    // 4. Set Up Sidebar Router Links
    document.querySelectorAll(".sidebar-item").forEach(item => {
        item.addEventListener("click", (e) => {
            e.preventDefault();
            const pageName = item.getAttribute("data-page");
            switchPage(pageName);
        });
    });

    // 5. Setup CRUD Listeners
    setupCRUDListeners();

    // 6. SVG Map Events
    setupSVGMap();

    // 7. Initialize Report Form Preview Trigger
    document.getElementById("update-report-preview-btn").addEventListener("click", updateReportPreview);
    document.getElementById("print-report-btn").addEventListener("click", printReport);
});

// --- DATE HELPER ---
function updateLiveDate() {
    const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    const now = new Date();
    const formatted = `${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;
    document.getElementById("live-date").textContent = formatted;
}

// --- LOGIN MODULE ---
function login(username) {
    // Simple custom welcome name check
    if (username.toLowerCase() === 'admin') {
        state.currentUser.name = "Fathiyah Az Zahra";
        state.currentUser.role = "Kepala Dinas";
        state.currentUser.avatar = "KD";
    } else {
        state.currentUser.name = username.split('@')[0];
        state.currentUser.role = "Petugas Lapangan";
        state.currentUser.avatar = username.substring(0, 2).toUpperCase();
    }

    // Update Layout Profile Info
    document.getElementById("header-user-name").textContent = state.currentUser.name;
    document.getElementById("header-user-role").textContent = state.currentUser.role;
    document.getElementById("header-avatar").textContent = state.currentUser.avatar;

    // Transition Visuals
    const loginScreen = document.getElementById("login-screen");
    const appWrapper = document.getElementById("app-wrapper");

    loginScreen.style.opacity = '0';
    setTimeout(() => {
        loginScreen.style.display = 'none';
        appWrapper.style.display = 'flex';
        // Trigger initial page load logic
        switchPage('dashboard');
        showToast(`Selamat Datang, ${state.currentUser.name}!`, 'success');
    }, 300);
}

// Logout System
document.getElementById("logout-btn").addEventListener("click", () => {
    const loginScreen = document.getElementById("login-screen");
    const appWrapper = document.getElementById("app-wrapper");

    appWrapper.style.display = 'none';
    loginScreen.style.display = 'flex';
    setTimeout(() => {
        loginScreen.style.opacity = '1';
    }, 50);
    showToast('Anda berhasil keluar.', 'info');
});

// --- ROUTER SYSTEM ---
function switchPage(pageId) {
    // Remove active state from all items and pages
    document.querySelectorAll(".sidebar-item").forEach(i => i.classList.remove("active"));
    document.querySelectorAll(".page-container").forEach(p => p.classList.remove("active"));

    // Add active state to selected sidebar tab and page content
    const selectedItem = document.querySelector(`.sidebar-item[data-page="${pageId}"]`);
    if (selectedItem) selectedItem.classList.add("active");

    const targetPage = document.getElementById(`page-${pageId}`);
    if (targetPage) targetPage.classList.add("active");

    // Update Breadcrumb text
    const cleanNames = {
        'dashboard': 'Dashboard Executive',
        'commodities': 'Data Komoditas',
        'monitoring': 'Monitoring Wilayah',
        'reports': 'Laporan PDF',
        'users': 'Manajemen User',
        'settings': 'Settings'
    };
    document.getElementById("current-page-breadcrumb").textContent = cleanNames[pageId] || pageId;

    // Refresh icons inside loaded pages
    lucide.createIcons();

    // Specific page init callback loads
    if (pageId === 'dashboard') {
        renderDashboardData();
    } else if (pageId === 'commodities') {
        renderCommoditiesPage();
    } else if (pageId === 'monitoring') {
        renderMonitoringPage();
    } else if (pageId === 'reports') {
        updateReportPreview();
    } else if (pageId === 'users') {
        renderUsersTable();
    }
}

// --- DUST ALERTS / TOASTS ---
function showToast(message, type = 'info') {
    const toast = document.getElementById("system-alert");
    const msgElement = document.getElementById("system-alert-message");

    // Set text and class
    msgElement.textContent = message;
    toast.className = `alert-popup active ${type}`;

    // Set matching Icon
    const iconWrapper = toast.querySelector(".alert-popup-icon");
    let iconName = 'info';
    if (type === 'success') iconName = 'check-circle';
    if (type === 'danger') iconName = 'alert-octagon';
    if (type === 'warning') iconName = 'alert-triangle';
    iconWrapper.innerHTML = `<i data-lucide="${iconName}"></i>`;
    lucide.createIcons();

    // Auto close
    setTimeout(() => {
        toast.classList.remove("active");
    }, 4000);
}

// --- EXECUTIVE DASHBOARD MODULE ---
function renderDashboardData() {
    // 1. Calculate and update composite KPI metrics
    let totalStock = state.commodities.reduce((acc, c) => acc + c.stock, 0);
    let totalDemand = state.commodities.reduce((acc, c) => acc + c.demand, 0);

    // Dynamic FSI calculation based on Stock vs Demand ratio
    let overallRatio = totalStock / totalDemand;
    let baseFsi = 80 + (overallRatio - 1) * 10;
    baseFsi = Math.min(Math.max(baseFsi, 40), 98); // Clamp between 40 and 98

    document.getElementById("kpi-fsi").textContent = baseFsi.toFixed(1);

    // Update critical region count
    let criticalRegions = state.regions.filter(r => r.status === 'siaga' || r.status === 'krisis').length;
    document.getElementById("kpi-risk").textContent = `${criticalRegions}/${state.regions.length}`;

    // Status text colors
    let stockKpi = document.getElementById("kpi-stock");
    if (overallRatio > 1.2) {
        stockKpi.textContent = "Aman";
        stockKpi.parentElement.querySelector(".kpi-trend").className = "kpi-trend up";
        stockKpi.parentElement.querySelector(".kpi-trend").innerHTML = '<i data-lucide="check-circle"></i> Pasokan Optimal';
    } else {
        stockKpi.textContent = "Defisit";
        stockKpi.parentElement.querySelector(".kpi-trend").className = "kpi-trend down";
        stockKpi.parentElement.querySelector(".kpi-trend").innerHTML = '<i data-lucide="alert-triangle"></i> Buffer Menurun';
    }

    // 2. Generate Automated Insights & recommendations list
    generateAutomaticInsights();

    // 3. Render Aggregate Prediction Chart
    initAggregateChart();
}

function generateAutomaticInsights() {
    const insightsContainer = document.getElementById("dashboard-insights-list");
    const policyContainer = document.getElementById("dashboard-policy-list");

    insightsContainer.innerHTML = '';
    policyContainer.innerHTML = '';

    let criticalCount = 0;

    // Generate Insights based on stock limits
    state.commodities.forEach(c => {
        let ratio = c.stock / c.demand;
        let insightItem = document.createElement("div");

        if (ratio < 0.6) {
            // CRITICAL
            insightItem.className = "insight-item critical";
            insightItem.innerHTML = `
                <div class="insight-icon"><i data-lucide="alert-octagon"></i></div>
                <div class="insight-content">
                    <h4>Defisit Kritis ${c.name}</h4>
                    <p>Stok saat ini (${c.stock} Ton) hanya memenuhi ${(ratio * 100).toFixed(0)}% dari kebutuhan bulanan (${c.demand} Ton). Diprediksi terjadi kenaikan harga mendadak.</p>
                </div>
            `;
            insightsContainer.appendChild(insightItem);
            criticalCount++;

            // Create policy recommendation for it
            let policyCard = document.createElement("div");
            policyCard.className = "policy-card";
            policyCard.innerHTML = `
                <div class="policy-header">
                    <span class="policy-tag critical">Mendesak</span>
                    <span class="policy-time"><i data-lucide="clock" style="width:12px;"></i> Segera</span>
                </div>
                <h4>Intervensi Pasar & Subsidi Transportasi</h4>
                <p>Kirim pasokan cadangan pangan strategis dari gudang pusat Bulog sebesar ${((c.demand - c.stock) * 1.5).toFixed(1)} Ton ke wilayah rawan.</p>
                <div class="policy-impact">Dampak: Stabilitas Harga & Ketersediaan</div>
            `;
            policyContainer.appendChild(policyCard);

        } else if (ratio < 1.0) {
            // WARNING
            insightItem.className = "insight-item warning";
            insightItem.innerHTML = `
                <div class="insight-icon"><i data-lucide="alert-triangle"></i></div>
                <div class="insight-content">
                    <h4>Stok Bawah Threshold: ${c.name}</h4>
                    <p>Persediaan mendekati batas aman. Perlambatan logistik wilayah selatan dapat mengganggu neraca pangan akhir pekan ini.</p>
                </div>
            `;
            insightsContainer.appendChild(insightItem);

            // Create policy recommendation
            let policyCard = document.createElement("div");
            policyCard.className = "policy-card";
            policyCard.innerHTML = `
                <div class="policy-header">
                    <span class="policy-tag medium">Sedang</span>
                    <span class="policy-time"><i data-lucide="clock" style="width:12px;"></i> 7 Hari</span>
                </div>
                <h4>Relokasi Stok Antar Wilayah</h4>
                <p>Pindahkan surplus cadangan komoditas dari Wilayah Utara ke wilayah terdampak untuk mencegah kenaikan harga lokal.</p>
                <div class="policy-impact">Dampak: Penyeimbangan Stok Regional</div>
            `;
            policyContainer.appendChild(policyCard);
        }
    });

    // Default policy card if all looks good
    if (policyContainer.children.length === 0) {
        policyContainer.innerHTML = `
            <div class="policy-card">
                <div class="policy-header">
                    <span class="policy-tag low">Rendah</span>
                    <span class="policy-time"><i data-lucide="clock" style="width:12px;"></i> Rutin</span>
                </div>
                <h4>Pemantauan Jalur Distribusi Logistik</h4>
                <p>Semua komoditas strategis berada dalam koridor stok normal. Lakukan pemantauan berkala gerbang logistik.</p>
                <div class="policy-impact">Dampak: Pengendalian Inflasi Normal</div>
            </div>
        `;

        let insightItem = document.createElement("div");
        insightItem.className = "insight-item success";
        insightItem.innerHTML = `
            <div class="insight-icon"><i data-lucide="check-circle"></i></div>
            <div class="insight-content">
                <h4>Neraca Pangan Stabil</h4>
                <p>Tidak ada komoditas utama yang berada di bawah tingkat kerawanan stok kritis untuk kuartal ini.</p>
            </div>
        `;
        insightsContainer.appendChild(insightItem);
    }

    lucide.createIcons();
}

// --- APEXCHARTS HANDLERS ---
function initAggregateChart() {
    const element = document.getElementById("aggregate-prediction-chart");
    if (!element) return;

    // Destruct previous instance if exists
    if (aggregateChart) {
        aggregateChart.destroy();
    }

    const commodityFilter = document.getElementById("forecast-commodity-select").value;

    // Generate projection data based on selected filter
    let categories = ['Juni (Kini)', 'Juli (Prediksi)', 'Agustus (Prediksi)', 'September (Prediksi)'];
    let demandData = [];
    let supplyData = [];

    if (commodityFilter === 'all') {
        let totalStock = state.commodities.reduce((acc, c) => acc + c.stock, 0);
        let totalDemand = state.commodities.reduce((acc, c) => acc + c.demand, 0);
        demandData = [totalDemand, totalDemand * 1.05, totalDemand * 1.08, totalDemand * 1.12];
        supplyData = [totalStock, totalStock * 1.02, totalStock * 0.97, totalStock * 0.95];
    } else {
        const comm = state.commodities.find(c => c.name.toLowerCase().includes(commodityFilter));
        if (comm) {
            demandData = [comm.demand, comm.demand * 1.02, comm.demand * 1.06, comm.demand * 1.10];
            supplyData = [comm.stock, comm.stock * 1.05, comm.stock * 0.98, comm.stock * 0.92];
        } else {
            demandData = [100, 105, 110, 115];
            supplyData = [120, 115, 108, 98];
        }
    }

    const options = {
        series: [
            { name: 'Prediksi Kebutuhan', data: demandData.map(v => Math.round(v)) },
            { name: 'Prediksi Pasokan Stok', data: supplyData.map(v => Math.round(v)) }
        ],
        chart: {
            type: 'area',
            height: 250,
            toolbar: { show: false },
            fontFamily: 'Plus Jakarta Sans'
        },
        colors: ['#ef4444', '#2563eb'], // Red for demand, Blue for supply
        fill: {
            type: 'gradient',
            gradient: {
                shadeIntensity: 1,
                opacityFrom: 0.35,
                opacityTo: 0.05,
                stops: [0, 90, 100]
            }
        },
        dataLabels: { enabled: false },
        stroke: { curve: 'smooth', width: 3 },
        xaxis: { categories: categories },
        yaxis: {
            title: { text: 'Volume (Ton)' }
        },
        tooltip: {
            shared: true,
            intersect: false
        }
    };

    aggregateChart = new ApexCharts(element, options);
    aggregateChart.render();

    // Bind change listener for future clicks
    document.getElementById("forecast-commodity-select").onchange = () => {
        initAggregateChart();
    };
}

// --- INTERACTIVE REGIONAL MAP LOGIC ---
function setupSVGMap() {
    const dashboardTooltip = document.getElementById("map-tooltip");
    const monitoringTooltip = document.getElementById("monitoring-map-tooltip");

    document.querySelectorAll(".map-region").forEach(region => {
        const isMonMap = region.id.startsWith("mon-region-");
        const regionId = region.id.replace("mon-region-", "").replace("region-", "");
        const tooltip = isMonMap ? monitoringTooltip : dashboardTooltip;

        region.addEventListener("mousemove", (e) => {
            const regData = state.regions.find(r => r.id === regionId);
            if (!regData) return;

            tooltip.style.opacity = '1';

            const container = region.closest('.map-container');
            const rect = container.getBoundingClientRect();
            tooltip.style.left = (e.clientX - rect.left + 15) + 'px';
            tooltip.style.top = (e.clientY - rect.top + 15) + 'px';

            tooltip.innerHTML = `
                <strong style="font-size: 13px; display:block; margin-bottom: 4px;">${regData.name}</strong>
                FSI: ${regData.fsi.toFixed(1)} (${regData.status.toUpperCase()})<br>
                Komoditas Kritis: ${regData.critical}
            `;
        });

        region.addEventListener("mouseleave", () => {
            tooltip.style.opacity = '0';
        });

        region.addEventListener("click", () => {
            const regData = state.regions.find(r => r.id === regionId);
            if (!regData) return;

            if (isMonMap) {
                openRegionDetailModal(regData);
            } else {
                // Remove selection class from others
                document.querySelectorAll(".map-region").forEach(r => r.classList.remove("selected"));
                region.classList.add("selected");

                showToast(`Menampilkan rincian: ${regData.name}`, 'info');

                // Switch to monitoring page and scroll to selected district
                setTimeout(() => {
                    switchPage('monitoring');
                    const card = document.getElementById(`card-region-${regionId}`);
                    if (card) {
                        card.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        card.style.borderColor = 'var(--color-primary)';
                        setTimeout(() => { card.style.borderColor = 'var(--color-border)'; }, 2000);
                    }
                }, 300);
            }
        });
    });
}

function getRegionalCommodities(regionId) {
    const weights = {
        'utara': { stock: 0.35, demand: 0.20 },
        'timur': { stock: 0.10, demand: 0.22 },
        'selatan': { stock: 0.15, demand: 0.20 },
        'barat': { stock: 0.18, demand: 0.18 },
        'pusat': { stock: 0.22, demand: 0.20 }
    };
    const regionWeight = weights[regionId] || { stock: 0.2, demand: 0.2 };

    return state.commodities.map(c => {
        let regStock = parseFloat((c.stock * regionWeight.stock * 5).toFixed(1));
        let regDemand = parseFloat((c.demand * regionWeight.demand * 5).toFixed(1));

        if (c.name.includes("Beras")) {
            regStock = Math.round(regStock);
            regDemand = Math.round(regDemand);
        }

        let status = 'CUKUP';
        if (regStock < regDemand) {
            status = 'KURANG';
        }

        return {
            name: c.name,
            stock: regStock,
            demand: regDemand,
            status: status
        };
    });
}

function openRegionDetailModal(regData) {
    document.getElementById("region-detail-modal-title").textContent = `Analisis Regional: ${regData.name}`;

    const fsiEl = document.getElementById("region-detail-fsi");
    fsiEl.textContent = regData.fsi.toFixed(1);

    const statusEl = document.getElementById("region-detail-supply-status");
    let statusText = 'AMAN TERKENDALI';
    let statusClass = 'success';

    if (regData.status === 'waspada') {
        statusText = 'DEFISIT WASPADA';
        statusClass = 'warning';
    } else if (regData.status === 'siaga' || regData.status === 'krisis') {
        statusText = 'DEFISIT KRITIS';
        statusClass = 'danger';
    }
    statusEl.textContent = statusText;
    statusEl.className = `status-box-value badge ${statusClass}`;

    const tableBody = document.querySelector("#region-detail-table tbody");
    tableBody.innerHTML = '';

    const commodities = getRegionalCommodities(regData.id);

    commodities.forEach(c => {
        const tr = document.createElement("tr");

        let statusBadgeClass = 'success';
        if (c.status === 'KURANG') statusBadgeClass = 'danger';

        tr.innerHTML = `
            <td style="font-weight: 700;">${c.name}</td>
            <td><strong>${c.stock} Ton</strong></td>
            <td>${c.demand} Ton</td>
            <td><span class="badge ${statusBadgeClass}">${c.status}</span></td>
        `;
        tableBody.appendChild(tr);
    });

    openModal("region-detail-modal");
}

// --- COMMODITIES PAGE COMPONENT ---
function renderCommoditiesPage() {
    const tableBody = document.querySelector("#commodity-table tbody");
    tableBody.innerHTML = '';

    document.getElementById("commodity-count").textContent = `${state.commodities.length} Komoditas`;

    state.commodities.forEach((c) => {
        const tr = document.createElement("tr");
        tr.style.cursor = 'pointer';

        // Status Badge Style selector
        let badgeClass = 'success';
        if (c.status === 'Waspada') badgeClass = 'warning';
        if (c.status === 'Kritis') badgeClass = 'danger';

        tr.innerHTML = `
            <td style="font-weight: 700;">${c.name}</td>
            <td><strong>${c.stock} Ton</strong></td>
            <td>${c.demand} Ton</td>
            <td>${c.buffer} Ton</td>
            <td><span class="badge ${badgeClass}">${c.status}</span></td>
            <td><span style="font-weight: 600;">${c.trend}</span></td>
            <td onclick="event.stopPropagation()">
                <div style="display:flex; gap: 6px;">
                    <button class="btn-icon edit" onclick="editCommodity('${c.id}')" title="Edit"><i data-lucide="edit-3" style="width: 16px;"></i></button>
                    <button class="btn-icon delete" onclick="deleteCommodity('${c.id}')" title="Hapus"><i data-lucide="trash-2" style="width: 16px;"></i></button>
                </div>
            </td>
        `;

        // Click row event to load specific predictions
        tr.addEventListener("click", () => {
            selectCommodityForPrediction(c);
        });

        tableBody.appendChild(tr);
    });

    lucide.createIcons();

    // Default select first item for prediction chart if available
    if (state.commodities.length > 0) {
        selectCommodityForPrediction(state.commodities[0]);
    }
}

function selectCommodityForPrediction(commodity) {
    document.getElementById("commodity-predict-title").innerHTML = `<i data-lucide="trending-up"></i> Prediksi ${commodity.name}`;

    // Status Badge
    let badgeClass = 'success';
    if (commodity.status === 'Waspada') badgeClass = 'warning';
    if (commodity.status === 'Kritis') badgeClass = 'danger';

    const statusBadge = document.getElementById("commodity-predict-status");
    statusBadge.className = `badge ${badgeClass}`;
    statusBadge.textContent = commodity.status;

    // Load custom descriptive text
    const textEl = document.getElementById("commodity-predict-recommendation");
    if (commodity.status === 'Kritis') {
        textEl.innerHTML = `<strong>Peringatan Defisit:</strong> Pasokan ${commodity.name} saat ini jauh di bawah target cadangan minimum. Prediksi kenaikan harga 10-15% dalam 30 hari jika tidak ada penambahan stok pangan strategis segera.`;
    } else if (commodity.status === 'Waspada') {
        textEl.innerHTML = `<strong>Rekomendasi Waspada:</strong> Rasio stok ${commodity.name} terhadap kebutuhan agak mengkhawatirkan. Disarankan untuk membatasi pengeluaran stok di Wilayah Timur dan melakukan mobilisasi logistik dari Wilayah Utara.`;
    } else {
        textEl.innerHTML = `<strong>Status Stabil:</strong> Pasokan ${commodity.name} aman dan terkendali. Prediksi ketersediaan 3 bulan ke depan mencukupi. Terus pantau rantai logistik pasar tradisional.`;
    }

    renderSinglePredictionChart(commodity);
    lucide.createIcons();
}

function renderSinglePredictionChart(commodity) {
    const container = document.getElementById("single-commodity-chart");
    if (!container) return;

    if (singleCommodityChart) {
        singleCommodityChart.destroy();
    }

    // Dynamic mock prediction data
    let baseStock = commodity.stock;
    let baseDemand = commodity.demand;

    let categories = ['Juni', 'Juli', 'Agustus', 'September'];
    let demandValues = [baseDemand, Math.round(baseDemand * 1.02), Math.round(baseDemand * 1.05), Math.round(baseDemand * 1.08)];
    let stockValues = [baseStock, Math.round(baseStock * 1.04), Math.round(baseStock * 0.95), Math.round(baseStock * 0.91)];

    const options = {
        series: [
            { name: 'Pasokan', data: stockValues },
            { name: 'Kebutuhan', data: demandValues }
        ],
        chart: {
            type: 'line',
            height: 200,
            toolbar: { show: false },
            fontFamily: 'Plus Jakarta Sans'
        },
        colors: ['#2563eb', '#ef4444'],
        stroke: { curve: 'smooth', width: 3, dashArray: [0, 4] },
        xaxis: { categories: categories },
        yaxis: {
            labels: {
                formatter: (val) => val.toFixed(0) + ' T'
            }
        },
        tooltip: {
            shared: true
        }
    };

    singleCommodityChart = new ApexCharts(container, options);
    singleCommodityChart.render();
}

// --- MONITORING PAGE COMPONENT ---
function renderMonitoringPage() {
    const container = document.getElementById("region-cards-container");
    container.innerHTML = '';

    // Set Max and Min FSI labels
    let sortedFsi = [...state.regions].sort((a, b) => b.fsi - a.fsi);
    document.getElementById("fsi-max-region").textContent = `${sortedFsi[0].name} (${sortedFsi[0].fsi})`;
    document.getElementById("fsi-min-region").textContent = `${sortedFsi[sortedFsi.length - 1].name} (${sortedFsi[sortedFsi.length - 1].fsi})`;

    // Find critical commodities
    let criticals = state.commodities.filter(c => c.status === 'Kritis').map(c => c.name);
    document.getElementById("critical-comm-name").textContent = criticals.length > 0 ? criticals.join(", ") : "Tidak Ada";

    state.regions.forEach(r => {
        const card = document.createElement("div");
        card.className = "district-card";
        card.id = `card-region-${r.id}`;

        let statusClass = 'success';
        if (r.status === 'waspada') statusClass = 'warning';
        if (r.status === 'siaga' || r.status === 'krisis') statusClass = 'danger';

        card.innerHTML = `
            <div class="district-card-header">
                <h4>${r.name}</h4>
                <span class="badge ${statusClass}">${r.status.toUpperCase()}</span>
            </div>
            <div class="district-stats">
                <div class="district-stat-row">
                    <span class="district-stat-label">Food Security Index:</span>
                    <span class="district-stat-value">${r.fsi}</span>
                </div>
                <div class="district-stat-row">
                    <span class="district-stat-label">Komoditas Defisit:</span>
                    <span class="district-stat-value" style="color:var(--color-danger);">${r.critical}</span>
                </div>
            </div>
            <p style="font-size:12px; line-height: 1.5; color: var(--color-text-muted); border-top: 1px solid var(--color-border); padding-top: 10px;">
                ${r.desc}
            </p>
        `;
        container.appendChild(card);
    });

    lucide.createIcons();
}

// --- USER MANAGEMENT MODULE ---
function renderUsersTable() {
    const tableBody = document.querySelector("#users-table tbody");
    tableBody.innerHTML = '';

    state.users.forEach(u => {
        const tr = document.createElement("tr");

        let badgeClass = u.status === 'Aktif' ? 'success' : 'danger';

        tr.innerHTML = `
            <td style="font-weight:700;">${u.name}</td>
            <td>${u.email}</td>
            <td><span style="font-weight:600; color:var(--color-primary);">${u.role}</span></td>
            <td><span class="badge ${badgeClass}">${u.status}</span></td>
            <td>${u.lastActive}</td>
            <td>
                <div style="display:flex; gap: 6px;">
                    <button class="btn-icon edit" onclick="editUser('${u.id}')" title="Edit"><i data-lucide="edit-3" style="width: 16px;"></i></button>
                    <button class="btn-icon delete" onclick="deleteUser('${u.id}')" title="Hapus"><i data-lucide="trash-2" style="width: 16px;"></i></button>
                </div>
            </td>
        `;
        tableBody.appendChild(tr);
    });

    lucide.createIcons();
}

// --- PDF REPORT COMPILER ---
function updateReportPreview() {
    const titleInput = document.getElementById("rep-title").value;
    const dateStart = document.getElementById("rep-date-start").value;
    const dateEnd = document.getElementById("rep-date-end").value;
    const signer = document.getElementById("rep-signer").value;
    const nip = document.getElementById("rep-nip").value;

    // Formatting date helper
    const formatDate = (dateStr) => {
        if (!dateStr) return '';
        const parts = dateStr.split('-');
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agt', 'Sep', 'Okt', 'Nov', 'Des'];
        return `${parts[2]} ${months[parseInt(parts[1]) - 1]} ${parts[0]}`;
    };

    document.getElementById("rep-out-title").textContent = titleInput.toUpperCase();
    document.getElementById("rep-out-period").textContent = `${formatDate(dateStart)} s/d ${formatDate(dateEnd)}`;
    document.getElementById("rep-out-signer").textContent = signer;
    document.getElementById("rep-out-nip").textContent = `NIP. ${nip}`;

    // Fill the summary paragraphs based on stock states
    const criticalCommodities = state.commodities.filter(c => c.status === 'Kritis').map(c => c.name);
    let summaryText = `Berdasarkan pantauan sistem SIMPANGAN untuk periode ${formatDate(dateStart)} hingga ${formatDate(dateEnd)}, ketahanan pangan dinilai secara umum Aman. `;
    if (criticalCommodities.length > 0) {
        summaryText += `Namun terdapat catatan khusus defisit pasokan untuk komoditas ${criticalCommodities.join(', ')}. Disarankan segera melakukan aksi operasi pasar dan mobilisasi logistik untuk komoditas tersebut.`;
    } else {
        summaryText += `Semua komoditas kebutuhan pokok pangan strategis berada dalam kategori ketersediaan mencukupi dengan inflasi yang terkendali.`;
    }
    document.getElementById("rep-out-summary").textContent = summaryText;

    // Fill table inside report
    const tableBody = document.querySelector("#report-commodity-table tbody");
    tableBody.innerHTML = '';

    state.commodities.forEach(c => {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td><strong>${c.name}</strong></td>
            <td>${c.stock} T</td>
            <td>${c.demand} T</td>
            <td>${c.buffer} T</td>
            <td>${c.status}</td>
        `;
        tableBody.appendChild(row);
    });
}

function printReport() {
    updateReportPreview();
    window.print();
}

// --- CRUD & MODALS SYSTEMS ---
function openModal(modalId) {
    document.getElementById(modalId).classList.add("active");
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove("active");
}

function setupCRUDListeners() {
    // Commodity Trigger Add
    document.getElementById("add-commodity-btn").addEventListener("click", () => {
        document.getElementById("commodity-form").reset();
        document.getElementById("comm-id").value = "";
        document.getElementById("commodity-modal-title").textContent = "Tambah Komoditas Baru";
        openModal("commodity-modal");
    });

    // Commodity Submit Save (Add or Edit)
    document.getElementById("commodity-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const id = document.getElementById("comm-id").value;
        const name = document.getElementById("comm-name").value;
        const stock = parseFloat(document.getElementById("comm-stock").value);
        const demand = parseFloat(document.getElementById("comm-demand").value);
        const buffer = parseFloat(document.getElementById("comm-buffer").value);

        // Evaluate Status based on Stock vs Demand ratio
        let status = 'Aman';
        let ratio = stock / demand;
        if (ratio < 0.6) status = 'Kritis';
        else if (ratio < 1.0) status = 'Waspada';

        if (id) {
            // Edit Mode
            const index = state.commodities.findIndex(c => c.id === id);
            if (index !== -1) {
                state.commodities[index] = { id, name, stock, demand, buffer, trend: 'Stabil', status };
                showToast("Komoditas berhasil diperbarui", "success");
            }
        } else {
            // Add Mode
            const newId = (state.commodities.length + 1).toString();
            state.commodities.push({ id: newId, name, stock, demand, buffer, trend: 'Stabil', status });
            showToast("Komoditas baru ditambahkan", "success");
        }

        closeModal("commodity-modal");
        renderCommoditiesPage();
    });

    // User Trigger Add
    document.getElementById("add-user-btn").addEventListener("click", () => {
        document.getElementById("user-form").reset();
        document.getElementById("user-id").value = "";
        document.getElementById("user-modal-title").textContent = "Tambah Pengguna Baru";
        openModal("user-modal");
    });

    // User Submit Save
    document.getElementById("user-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const id = document.getElementById("user-id").value;
        const name = document.getElementById("user-name").value;
        const email = document.getElementById("user-email").value;
        const role = document.getElementById("user-role").value;
        const status = document.getElementById("user-status").value;

        if (id) {
            const index = state.users.findIndex(u => u.id === id);
            if (index !== -1) {
                state.users[index] = { ...state.users[index], name, email, role, status };
                showToast("Akun pengguna berhasil diperbarui", "success");
            }
        } else {
            const newId = 'u' + (state.users.length + 1).toString();
            state.users.push({ id: newId, name, email, role, status, lastActive: 'Belum Aktif' });
            showToast("Akun baru berhasil didaftarkan", "success");
        }

        closeModal("user-modal");
        renderUsersTable();
    });

    // Settings Submit Handler
    document.getElementById("settings-form").addEventListener("submit", (e) => {
        e.preventDefault();
        state.settings.bufferDays = parseInt(document.getElementById("set-buffer-days").value);
        state.settings.fsiWarning = parseInt(document.getElementById("set-fsi-warning").value);
        state.settings.inflationAlert = parseFloat(document.getElementById("set-inflation-alert").value);
        state.settings.forecastMethod = document.getElementById("set-forecast-method").value;
        state.settings.autoRecommend = document.getElementById("set-auto-recommend").value;
        showToast("Pengaturan berhasil disimpan", "success");
    });
}

// Global functions for inline Edit/Delete callbacks
window.editCommodity = function (id) {
    const c = state.commodities.find(item => item.id === id);
    if (!c) return;

    document.getElementById("comm-id").value = c.id;
    document.getElementById("comm-name").value = c.name;
    document.getElementById("comm-stock").value = c.stock;
    document.getElementById("comm-demand").value = c.demand;
    document.getElementById("comm-buffer").value = c.buffer;

    document.getElementById("commodity-modal-title").textContent = "Edit Komoditas";
    openModal("commodity-modal");
};

window.deleteCommodity = function (id) {
    if (confirm("Apakah Anda yakin ingin menghapus komoditas ini?")) {
        state.commodities = state.commodities.filter(c => c.id !== id);
        showToast("Komoditas telah dihapus", "warning");
        renderCommoditiesPage();
    }
};

window.editUser = function (id) {
    const u = state.users.find(item => item.id === id);
    if (!u) return;

    document.getElementById("user-id").value = u.id;
    document.getElementById("user-name").value = u.name;
    document.getElementById("user-email").value = u.email;
    document.getElementById("user-role").value = u.role;
    document.getElementById("user-status").value = u.status;

    document.getElementById("user-modal-title").textContent = "Edit Pengguna";
    openModal("user-modal");
};

window.deleteUser = function (id) {
    if (id === 'u1') {
        showToast("Tidak dapat menghapus Kepala Dinas utama", "danger");
        return;
    }
    if (confirm("Hapus akun pengguna ini secara permanen?")) {
        state.users = state.users.filter(u => u.id !== id);
        showToast("Akun pengguna dihapus", "warning");
        renderUsersTable();
    }
};

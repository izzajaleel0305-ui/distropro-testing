// Configuration
const API_URL = 'http://localhost:5000/api';

// Initialize Lucide Icons
lucide.createIcons();

// State Management
const state = {
    currentPage: 'dashboard',
    companies: [],
    products: [],
    salesmen: [],
    shops: [],
    summary: {}
};

// --- Routing & Navigation ---
const navLinks = document.querySelectorAll('nav a');
const views = document.querySelectorAll('.content-view');

function navigateTo(pageId) {
    state.currentPage = pageId;

    // Update active link
    navLinks.forEach(link => {
        link.classList.toggle('active', link.dataset.page === pageId);
    });

    // Update view visibility
    views.forEach(view => {
        view.style.display = view.id === `${pageId}-content` ? 'block' : 'none';
    });

    // Update Header
    document.getElementById('page-title').textContent = pageId.charAt(0).toUpperCase() + pageId.slice(1);

    // Load Data for specific page
    loadPageData(pageId);
}

navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        navigateTo(link.dataset.page);
    });
});

// --- MOCK DATA ---
const MOCK_DATA = {
    companies: [{ id: 1, name: "Global Logistics", contact: "Alice Smith", address: "123 Port St." }],
    products: [{ id: 101, name: "Super Widget", sku: "SW-001", company_name: "Global Logistics", quantity: 50, fixed_price: 25.0, low_stock_threshold: 10 }],
    salesmen: [{ id: 201, name: "Charlie Brown", contact: "555-1234", commission_rate: 5 }],
    shops: [{ id: 301, name: "City Mart", address: "Downtown", credit_limit: 1000, current_credit: 200 }],
    summary: { sales: 4500.5, profit: 900.2, lowStock: 2, credit: 1540.0 }
};

// --- API Calls (with Mock Fallback) ---
async function fetchData(endpoint) {
    try {
        const response = await fetch(`${API_URL}${endpoint}`);
        if (!response.ok) throw new Error("Offline");
        return await response.json();
    } catch (err) {
        console.warn(`Falling back to Mock for ${endpoint}`);
        if (endpoint.includes('/reports/summary')) return MOCK_DATA.summary;
        if (endpoint.includes('/companies')) return MOCK_DATA.companies;
        if (endpoint.includes('/products')) return MOCK_DATA.products;
        if (endpoint.includes('/salesmen')) return MOCK_DATA.salesmen;
        if (endpoint.includes('/shops')) return MOCK_DATA.shops;
        return [];
    }
}

async function postData(endpoint, data) {
    try {
        const response = await fetch(`${API_URL}${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error("Offline");
        return await response.json();
    } catch (err) {
        console.warn(`Mock: Data saved locally (simulated success for ${endpoint})`);
        // Simple mock push
        if (endpoint.includes('/companies')) MOCK_DATA.companies.push({ id: Date.now(), ...data });
        if (endpoint.includes('/products')) MOCK_DATA.products.push({ id: Date.now(), ...data });
        return { id: Date.now(), status: 'mock_success' };
    }
}

// --- Page Data Loading ---
async function loadPageData(pageId) {
    switch (pageId) {
        case 'dashboard':
            updateDashboard();
            break;
        case 'companies':
            renderCompanies();
            break;
        case 'products':
            renderProducts();
            break;
        case 'shops':
            renderShops();
            break;
        case 'sales':
            renderSales();
            break;
        case 'purchases':
            renderPurchases();
            break;
    }
}

async function updateDashboard() {
    const summary = await fetchData('/reports/summary?period=monthly');
    if (summary) {
        document.getElementById('stat-sales').textContent = `$${summary.sales.toFixed(2)}`;
        document.getElementById('stat-low-stock').textContent = summary.lowStock;
        document.getElementById('stat-credit').textContent = `$${summary.credit.toFixed(2)}`;
        document.getElementById('stat-profit').textContent = `$${summary.profit.toFixed(2)}`;
    }
    initChart();
}

async function renderCompanies() {
    const data = await fetchData('/companies');
    const tbody = document.querySelector('#companies-table tbody');
    tbody.innerHTML = '';

    data.forEach(item => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${item.name}</td>
            <td>${item.contact || '-'}</td>
            <td>${item.address || '-'}</td>
            <td><span class="status-badge status-paid">Active</span></td>
            <td>
                <button class="btn btn-ghost" onclick="editCompany(${item.id})"><i data-lucide="edit-2" style="width: 14px;"></i></button>
            </td>
        `;
        tbody.appendChild(tr);
    });
    lucide.createIcons();
}

async function renderProducts() {
    const data = await fetchData('/products');
    const tbody = document.querySelector('#products-table tbody');
    tbody.innerHTML = '';

    data.forEach(item => {
        const status = item.quantity <= item.low_stock_threshold ? 'status-credit' : 'status-paid';
        const label = item.quantity <= item.low_stock_threshold ? 'Low Stock' : 'In Stock';

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${item.sku || '-'}</td>
            <td>${item.name}</td>
            <td>${item.company_name || '-'}</td>
            <td>${item.quantity}</td>
            <td>$${item.fixed_price}</td>
            <td><span class="status-badge ${status}">${label}</span></td>
            <td>
                <button class="btn btn-ghost"><i data-lucide="more-vertical" style="width: 14px;"></i></button>
            </td>
        `;
        tbody.appendChild(tr);
    });
    lucide.createIcons();
}

async function renderShops() {
    const data = await fetchData('/shops');
    const tbody = document.querySelector('#shops-table tbody');
    if (!tbody) return;
    tbody.innerHTML = '';

    data.forEach(item => {
        const ratio = item.current_credit / (item.credit_limit || 1);
        const statusClass = ratio > 0.9 ? 'status-credit' : (ratio > 0.5 ? 'status-partial' : 'status-paid');
        const statusText = ratio > 0.9 ? 'Limit Warning' : 'Healthy';

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${item.name}</td>
            <td>${item.address || '-'}</td>
            <td>$${item.credit_limit?.toFixed(2) || '0.00'}</td>
            <td>$${item.current_credit?.toFixed(2) || '0.00'}</td>
            <td><span class="status-badge ${statusClass}">${statusText}</span></td>
            <td>
                <button class="btn btn-ghost"><i data-lucide="eye" style="width: 14px;"></i></button>
            </td>
        `;
        tbody.appendChild(tr);
    });
    lucide.createIcons();
}

async function renderSales() {
    // Basic placeholder for transaction history
    const tbody = document.querySelector('#sales-table tbody');
    if (!tbody) return;
    tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; color: var(--text-muted);">Syncing with server...</td></tr>';
}

async function renderPurchases() {
    const tbody = document.querySelector('#purchases-table tbody');
    if (!tbody) return;
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; color: var(--text-muted);">Syncing with server...</td></tr>';
}

// --- Chart Initialization ---
let myChart = null;
function initChart() {
    const ctx = document.getElementById('salesChart').getContext('2d');
    if (myChart) myChart.destroy();

    myChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
            datasets: [{
                label: 'Sales Revenue',
                data: [1200, 1900, 3000, 2500],
                borderColor: '#0ea5e9',
                backgroundColor: 'rgba(14, 165, 233, 0.1)',
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            plugins: { legend: { display: false } },
            scales: {
                y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8' } },
                x: { grid: { display: false }, ticks: { color: '#94a3b8' } }
            }
        }
    });
}

// --- Modal Controls ---
window.openModal = (id) => {
    document.getElementById(id).style.display = 'flex';
    if (id === 'productModal') populateCompanySelect();
};

window.closeModal = (id) => {
    document.getElementById(id).style.display = 'none';
};

async function populateCompanySelect() {
    const companies = await fetchData('/companies');
    const select = document.getElementById('product_company_select');
    select.innerHTML = companies.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
}

// --- Form Submissions ---
document.getElementById('companyForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());

    const res = await postData('/companies', data);
    if (res) {
        closeModal('companyModal');
        renderCompanies();
        e.target.reset();
    }
});

document.getElementById('productForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());

    const res = await postData('/products', data);
    if (res) {
        closeModal('productModal');
        renderProducts();
        e.target.reset();
    }
});

// Startup
navigateTo('dashboard');
updateDashboard();

// ==================== PAYMENT HISTORY ====================

let allPayments = [];
let currentPage = 1;
const itemsPerPage = 10;

// Initialize History
function initializeHistory() {
    allPayments = StorageUtils.getItem(APP_CONFIG.STORAGE_KEYS.PAYMENTS) || [];
    populatePropertyFilter();
    displayPaymentHistory();
}

// Display Payment History
function displayPaymentHistory() {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedPayments = allPayments.slice(startIndex, endIndex);

    const tableBody = document.getElementById('payments-table-body');
    const noPaymentsMsg = document.getElementById('no-payments-message');

    if (!tableBody) {
        console.warn('Payment table body not found');
        return;
    }

    tableBody.innerHTML = '';

    if (paginatedPayments.length === 0) {
        if (noPaymentsMsg) {
            noPaymentsMsg.classList.remove('hidden');
        }
        tableBody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 40px;">No payment history found</td></tr>';
        return;
    }

    if (noPaymentsMsg) {
        noPaymentsMsg.classList.add('hidden');
    }

    const properties = StorageUtils.getItem(APP_CONFIG.STORAGE_KEYS.PROPERTIES) || [];

    paginatedPayments.forEach(payment => {
        const property = properties.find(p => p.property_id === payment.property_id);
        const ownerName = property ? property.owner_name : 'N/A';
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${payment.receipt_id}</td>
            <td>${payment.property_id}</td>
            <td>₹${payment.amount.toLocaleString('en-IN')}</td>
            <td>${FormatUtils.formatDate(payment.payment_date)}</td>
            <td><span class="status-badge status-${payment.payment_status.toLowerCase()}">${payment.payment_status}</span></td>
            <td>
                <a href="#" class="payment-action-link" onclick="viewPaymentReceipt('${payment.receipt_id}'); return false;">View</a>
                <span style="margin: 0 4px;">|</span>
                <a href="#" class="payment-action-link" onclick="downloadPaymentReceipt('${payment.receipt_id}'); return false;">Download</a>
            </td>
        `;
        tableBody.appendChild(row);
    });

    updatePaginationControls();
}

// Apply Filters
function applyFilters() {
    const fromDate = document.getElementById('filter-from-date')?.value;
    const toDate = document.getElementById('filter-to-date')?.value;
    const propertyId = document.getElementById('filter-property')?.value;

    let filtered = StorageUtils.getItem(APP_CONFIG.STORAGE_KEYS.PAYMENTS) || [];

    if (fromDate) {
        filtered = filtered.filter(p => new Date(p.payment_date) >= new Date(fromDate));
    }

    if (toDate) {
        const toDateObj = new Date(toDate);
        toDateObj.setDate(toDateObj.getDate() + 1);
        filtered = filtered.filter(p => new Date(p.payment_date) <= toDateObj);
    }

    if (propertyId) {
        filtered = filtered.filter(p => p.property_id === propertyId);
    }

    allPayments = filtered;
    currentPage = 1;
    displayPaymentHistory();

    UIUtils.showSuccess('Filters applied');
}

// Clear Filters
function clearFilters() {
    if (document.getElementById('filter-from-date')) {
        document.getElementById('filter-from-date').value = '';
    }
    if (document.getElementById('filter-to-date')) {
        document.getElementById('filter-to-date').value = '';
    }
    if (document.getElementById('filter-property')) {
        document.getElementById('filter-property').value = '';
    }

    allPayments = StorageUtils.getItem(APP_CONFIG.STORAGE_KEYS.PAYMENTS) || [];
    currentPage = 1;
    displayPaymentHistory();

    UIUtils.showSuccess('Filters cleared');
}

// Populate Property Filter
function populatePropertyFilter() {
    const filterSelect = document.getElementById('filter-property');
    if (!filterSelect) return;

    const properties = StorageUtils.getItem(APP_CONFIG.STORAGE_KEYS.PROPERTIES) || [];
    const paymentProperties = new Set(allPayments.map(p => p.property_id));

    filterSelect.innerHTML = '<option value="">All Properties</option>';

    properties.forEach(property => {
        if (paymentProperties.has(property.property_id)) {
            const option = document.createElement('option');
            option.value = property.property_id;
            option.textContent = `${property.property_id} - ${property.owner_name}`;
            filterSelect.appendChild(option);
        }
    });
}

// Update Pagination Controls
function updatePaginationControls() {
    const totalPages = Math.ceil(allPayments.length / itemsPerPage);
    const pageInfo = document.getElementById('page-info');
    const prevBtn = document.getElementById('prev-page-btn');
    const nextBtn = document.getElementById('next-page-btn');

    if (pageInfo) {
        pageInfo.textContent = `Page ${currentPage} of ${totalPages || 1}`;
    }

    if (prevBtn) {
        prevBtn.disabled = currentPage === 1;
    }

    if (nextBtn) {
        nextBtn.disabled = currentPage === totalPages || totalPages === 0;
    }
}

// Previous Page
function previousPage() {
    if (currentPage > 1) {
        currentPage--;
        displayPaymentHistory();
    }
}

// Next Page
function nextPage() {
    const totalPages = Math.ceil(allPayments.length / itemsPerPage);
    if (currentPage < totalPages) {
        currentPage++;
        displayPaymentHistory();
    }
}

// View Payment Receipt
function viewPaymentReceipt(receiptId) {
    console.log('Viewing receipt:', receiptId);
    
    const payments = StorageUtils.getItem(APP_CONFIG.STORAGE_KEYS.PAYMENTS) || [];
    const payment = payments.find(p => p.receipt_id === receiptId);
    
    if (!payment) {
        UIUtils.showError('Receipt not found');
        console.error('Payment not found for receipt:', receiptId);
        return;
    }

    console.log('Payment found:', payment);

    const properties = StorageUtils.getItem(APP_CONFIG.STORAGE_KEYS.PROPERTIES) || [];
    const property = properties.find(p => p.property_id === payment.property_id);
    
    if (!property) {
        UIUtils.showError('Property details not found');
        console.error('Property not found for:', payment.property_id);
        return;
    }

    console.log('Property found:', property);

    // Calculate tax for this property
    try {
        const calculation = calculatePropertyTax(property);
        console.log('Tax calculated:', calculation);

        // Store everything needed for receipt
        StorageUtils.setItem(APP_CONFIG.STORAGE_KEYS.CURRENT_PAYMENT, payment);
        StorageUtils.setItem(APP_CONFIG.STORAGE_KEYS.CURRENT_PROPERTY, property);
        StorageUtils.setItem('currentCalculation', calculation);

        console.log('Data stored, navigating to receipt page');
        navigateTo('receipt');
    } catch (error) {
        console.error('Error calculating tax:', error);
        UIUtils.showError('Unable to generate receipt. Please try again.');
    }
}


// Download Payment Receipt
function downloadPaymentReceipt(receiptId) {
    const payments = StorageUtils.getItem(APP_CONFIG.STORAGE_KEYS.PAYMENTS) || [];
    const payment = payments.find(p => p.receipt_id === receiptId);
    
    if (!payment) {
        UIUtils.showError('Receipt not found');
        return;
    }

    const properties = StorageUtils.getItem(APP_CONFIG.STORAGE_KEYS.PROPERTIES) || [];
    const property = properties.find(p => p.property_id === payment.property_id);
    
    if (!property) {
        UIUtils.showError('Property details not found');
        return;
    }

    const calculation = calculatePropertyTax(property);

    const receiptData = {
        receipt_id: payment.receipt_id,
        property_id: property.property_id,
        owner_name: property.owner_name,
        address: property.address,
        amount: payment.amount,
        transaction_id: payment.transaction_id,
        payment_date: payment.payment_date,
        payment_method: payment.payment_method,
        tax_calculation: calculation
    };

    const dataStr = JSON.stringify(receiptData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `receipt-${payment.receipt_id}.json`;
    link.click();
    
    UIUtils.showSuccess('Receipt downloaded');
}

// Update Dashboard Stats
function updateDashboardStats() {
    const user = getCurrentUser();
    if (!user) return;

    const allPayments = StorageUtils.getItem(APP_CONFIG.STORAGE_KEYS.PAYMENTS) || [];
    const properties = StorageUtils.getItem(APP_CONFIG.STORAGE_KEYS.PROPERTIES) || [];

    // Total Properties
    const totalProperties = properties.length;
    const totalPropertiesEl = document.getElementById('total-properties');
    if (totalPropertiesEl) {
        totalPropertiesEl.textContent = totalProperties;
    }

    // Pending Tax Amount
    let pendingTax = 0;
    properties.filter(p => p.tax_status === 'Pending' || p.tax_status === 'Overdue').forEach(p => {
        try {
            const calculation = calculatePropertyTax(p);
            pendingTax += calculation.total_tax;
        } catch (e) {
            console.warn('Error calculating tax for property:', p.property_id, e);
        }
    });
    
    const pendingTaxEl = document.getElementById('pending-tax');
    if (pendingTaxEl) {
        pendingTaxEl.textContent = '₹' + pendingTax.toLocaleString('en-IN');
    }

    // Last Payment Date
    if (allPayments.length > 0) {
        const lastPayment = allPayments.reduce((latest, p) => 
            new Date(p.payment_date) > new Date(latest.payment_date) ? p : latest
        );
        const lastPaymentEl = document.getElementById('last-payment');
        if (lastPaymentEl) {
            lastPaymentEl.textContent = FormatUtils.formatDate(lastPayment.payment_date);
        }
    } else {
        const lastPaymentEl = document.getElementById('last-payment');
        if (lastPaymentEl) {
            lastPaymentEl.textContent = 'N/A';
        }
    }

    // Recent Payments
    displayRecentPayments(allPayments.slice(-5).reverse());
}

function displayRecentPayments(payments) {
    const container = document.getElementById('recent-payments-container');
    if (!container) return;

    if (payments.length === 0) {
        container.innerHTML = '<p class="empty-state">No recent payments</p>';
        return;
    }

    let html = '<table class="payments-table"><thead><tr><th>Receipt ID</th><th>Property ID</th><th>Amount</th><th>Date</th><th>Status</th></tr></thead><tbody>';

    payments.forEach(payment => {
        html += `
            <tr>
                <td>${payment.receipt_id}</td>
                <td>${payment.property_id}</td>
                <td>₹${payment.amount.toLocaleString('en-IN')}</td>
                <td>${FormatUtils.formatDate(payment.payment_date)}</td>
                <td><span class="status-badge status-${payment.payment_status.toLowerCase()}">${payment.payment_status}</span></td>
            </tr>
        `;
    });

    html += '</tbody></table>';
    container.innerHTML = html;
}

// ==================== RECEIPT GENERATION ====================

function displayReceipt() {
    console.log('Displaying receipt...');
    
    const payment = StorageUtils.getItem(APP_CONFIG.STORAGE_KEYS.CURRENT_PAYMENT);
    const property = StorageUtils.getItem(APP_CONFIG.STORAGE_KEYS.CURRENT_PROPERTY);
    const calculation = StorageUtils.getItem('currentCalculation');

    console.log('Receipt data:', { payment, property, calculation });

    if (!payment) {
        console.error('Payment data not found');
        UIUtils.showError('Payment data not found. Redirecting to dashboard...');
        setTimeout(() => navigateTo('dashboard'), 2000);
        return;
    }

    if (!property) {
        console.error('Property data not found');
        UIUtils.showError('Property data not found. Redirecting to dashboard...');
        setTimeout(() => navigateTo('dashboard'), 2000);
        return;
    }

    if (!calculation) {
        console.error('Calculation data not found');
        UIUtils.showError('Tax calculation not found. Redirecting to dashboard...');
        setTimeout(() => navigateTo('dashboard'), 2000);
        return;
    }

    try {
        // Receipt Information
        setReceiptValue('receipt-id', payment.receipt_id);
        setReceiptValue('receipt-date', FormatUtils.formatDateTime(payment.payment_date));

        // Generate QR Code
        generateQRCode(payment.receipt_id);

        // Property Details
        setReceiptValue('receipt-prop-id', payment.property_id);
        setReceiptValue('receipt-address', property.address);
        setReceiptValue('receipt-owner', property.owner_name);
        setReceiptValue('receipt-type', property.property_type);

        // Tax Breakdown
        setReceiptValue('receipt-base-tax', calculation.base_tax);
        setReceiptValue('receipt-area-charge', calculation.area_charge.toLocaleString('en-IN'));
        setReceiptValue('receipt-age-factor', calculation.age_factor);
        setReceiptValue('receipt-location-mult', calculation.location_multiplier);
        setReceiptValue('receipt-total-tax', calculation.total_tax.toLocaleString('en-IN'));

        // Payment Details
        setReceiptValue('receipt-amount-paid', payment.amount.toLocaleString('en-IN'));
        setReceiptValue('receipt-payment-method', payment.payment_method);
        setReceiptValue('receipt-txn-id', payment.transaction_id);
        setReceiptValue('receipt-payment-date', FormatUtils.formatDateTime(payment.payment_date));

        console.log('Receipt displayed successfully');
    } catch (error) {
        console.error('Error displaying receipt:', error);
        UIUtils.showError('Error displaying receipt details');
    }

    console.log('Receipt displayed successfully');


}


// Helper function to safely set receipt values
function setReceiptValue(id, value) {
    const element = document.getElementById(id);
    if (element) {
        element.textContent = value || 'N/A';
        console.log('Set', id, '=', value);
    } else {
        console.warn('Receipt element not found:', id);
    }
}

// Generate QR Code (Simple representation for MVP)
function generateQRCode(text) {
    const qrElement = document.getElementById('receipt-qr');
    if (!qrElement) {
        console.warn('QR element not found');
        return;
    }

    // Simple QR code representation with data
    qrElement.innerHTML = `
        <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; padding: 8px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 8px; color: white;">
            <div style="font-weight: bold; font-size: 10px; word-break: break-all; text-align: center;">
                ${text}
            </div>
        </div>
    `;
}

// Download Receipt as PDF (Simulated - generates printable HTML)
function downloadReceiptPDF() {
    const receiptContent = document.getElementById('receipt-content');
    if (!receiptContent) {
        UIUtils.showError('Receipt content not found');
        return;
    }

    try {
        const printWindow = window.open('', '', 'width=800,height=600');
        printWindow.document.write('<html><head><title>Receipt</title>');
        printWindow.document.write('<style>');
        printWindow.document.write(getReceiptPrintStyles());
        printWindow.document.write('</style></head><body>');
        printWindow.document.write(receiptContent.innerHTML);
        printWindow.document.write('</body></html>');
        printWindow.document.close();

        setTimeout(() => {
            printWindow.print();
            printWindow.close();
        }, 250);

        UIUtils.showSuccess('Opening print dialog...');
    } catch (error) {
        console.error('Error generating PDF:', error);
        UIUtils.showError('Unable to generate PDF');
    }
}

function getReceiptPrintStyles() {
    return `
        body {
            font-family: Arial, sans-serif;
            margin: 20px;
            color: #1F2937;
        }
        .receipt {
            background: white;
            padding: 40px;
            border: 1px solid #E5E7EB;
        }
        .receipt-header {
            text-align: center;
            border-bottom: 3px solid #2563EB;
            padding-bottom: 20px;
            margin-bottom: 30px;
        }
        .receipt-section {
            margin-bottom: 24px;
        }
        .receipt-section h3 {
            font-size: 16px;
            border-bottom: 2px solid #F9FAFB;
            padding-bottom: 8px;
            margin-bottom: 16px;
        }
        .receipt-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 16px;
        }
        .receipt-row {
            display: flex;
            justify-content: space-between;
            padding: 8px 0;
            border-bottom: 1px solid #F9FAFB;
        }
        .receipt-table {
            width: 100%;
            border-collapse: collapse;
        }
        .receipt-table td {
            padding: 12px 0;
            border-bottom: 1px solid #F9FAFB;
        }
        .receipt-total {
            background: #F9FAFB;
            font-weight: bold;
            padding: 12px !important;
        }
        .receipt-footer {
            text-align: center;
            margin-top: 40px;
            padding-top: 20px;
            border-top: 2px solid #F9FAFB;
            font-size: 12px;
            color: #6B7280;
        }
        @media print {
            body { margin: 0; }
        }
    `;
}

// Download Receipt as JSON
function downloadReceiptJSON() {
    const payment = StorageUtils.getItem(APP_CONFIG.STORAGE_KEYS.CURRENT_PAYMENT);
    const property = StorageUtils.getItem(APP_CONFIG.STORAGE_KEYS.CURRENT_PROPERTY);
    const calculation = StorageUtils.getItem('currentCalculation');

    if (!payment) {
        UIUtils.showError('Receipt data not found');
        return;
    }

    const receiptData = {
        receipt: payment,
        property: property,
        tax_calculation: calculation,
        generated_at: new Date().toISOString()
    };

    try {
        const dataStr = JSON.stringify(receiptData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `receipt-${payment.receipt_id}.json`;
        link.click();
        
        UIUtils.showSuccess('Receipt downloaded as JSON');
    } catch (error) {
        console.error('Error downloading JSON:', error);
        UIUtils.showError('Unable to download receipt');
    }
}

// ==================== PAYMENT PROCESSING LOGIC ====================

let currentPayment = null;
let currentCalculation = null;

// Show Payment Form based on method
function showPaymentForm(method) {
    console.log('Showing payment form:', method);
    
    document.getElementById('upi-form').classList.add('hidden');
    document.getElementById('card-form').classList.add('hidden');
    document.getElementById('netbanking-form').classList.add('hidden');

    document.getElementById(method + '-form').classList.remove('hidden');

    // Clear previous errors
    clearPaymentErrors();
}

// Process Payment
async function processPayment(method) {
    console.log('Processing payment via:', method);
    
    clearPaymentErrors();

    let isValid = false;

    if (method === 'upi') {
        const upiId = document.getElementById('upi-id')?.value.trim();
        if (!upiId) {
            showPaymentError('upi', 'UPI ID is required');
            UIUtils.showError('Please enter UPI ID');
            return;
        }
        if (!ValidationUtils.validateUPI(upiId)) {
            showPaymentError('upi', 'Please enter a valid UPI ID (e.g., username@bank)');
            UIUtils.showError('Invalid UPI ID format');
            return;
        }
        isValid = true;
    } else if (method === 'card') {
        const cardNumber = document.getElementById('card-number')?.value.replace(/\s/g, '') || '';
        const cardHolder = document.getElementById('card-holder')?.value.trim() || '';
        const expiry = document.getElementById('card-expiry')?.value || '';
        const cvv = document.getElementById('card-cvv')?.value || '';

        console.log('Card details:', { cardNumber, cardHolder, expiry, cvv });

        if (!cardNumber) {
            showPaymentError('card-number', 'Card number is required');
            UIUtils.showError('Please enter card number');
            return;
        }
        if (cardNumber.length !== 16 || !/^\d+$/.test(cardNumber)) {
            showPaymentError('card-number', 'Card number must be 16 digits');
            UIUtils.showError('Invalid card number');
            return;
        }
        if (!cardHolder) {
            showPaymentError('card-holder', 'Card holder name is required');
            UIUtils.showError('Please enter card holder name');
            return;
        }
        if (!expiry || expiry.length !== 5 || !expiry.includes('/')) {
            showPaymentError('card-expiry', 'Expiry date must be in MM/YY format');
            UIUtils.showError('Invalid expiry date');
            return;
        }
        if (!cvv || (cvv.length !== 3 && cvv.length !== 4)) {
            showPaymentError('card-cvv', 'CVV must be 3 or 4 digits');
            UIUtils.showError('Invalid CVV');
            return;
        }
        isValid = true;
    } else if (method === 'netbanking') {
        const bank = document.getElementById('bank-select')?.value;
        if (!bank) {
            showPaymentError('bank', 'Please select a bank');
            UIUtils.showError('Please select a bank');
            return;
        }
        isValid = true;
    }

    if (!isValid) {
        UIUtils.showError('Please fill all payment details');
        return;
    }

    // Get property and calculation
    const property = StorageUtils.getItem(APP_CONFIG.STORAGE_KEYS.CURRENT_PROPERTY);
    const calculation = StorageUtils.getItem('currentCalculation');
    const user = getCurrentUser();

    if (!property || !calculation || !user) {
        UIUtils.showError('Payment data incomplete. Please try again.');
        console.error('Missing data:', { property, calculation, user });
        return;
    }

    console.log('Payment data:', { property: property.property_id, amount: calculation.total_tax, method });

    // Simulate payment processing
    UIUtils.showLoader();
    
    setTimeout(() => {
        try {
            // Create payment record
            currentPayment = {
                payment_id: Date.now(),
                receipt_id: generateReceiptID(),
                user_id: user.user_id,
                property_id: property.property_id,
                calculation_id: calculation.calculation_id,
                amount: calculation.total_tax,
                payment_method: method.charAt(0).toUpperCase() + method.slice(1),
                transaction_id: generateTransactionID(),
                payment_status: 'Success',
                payment_date: new Date().toISOString()
            };

            // Save payment
            const payments = StorageUtils.getItem(APP_CONFIG.STORAGE_KEYS.PAYMENTS) || [];
            payments.push(currentPayment);
            StorageUtils.setItem(APP_CONFIG.STORAGE_KEYS.PAYMENTS, payments);

            // Update property status
            property.tax_status = 'Paid';
            property.last_paid_date = new Date().toISOString().split('T')[0];
            
            const allProperties = StorageUtils.getItem(APP_CONFIG.STORAGE_KEYS.PROPERTIES) || [];
            const propIndex = allProperties.findIndex(p => p.property_id === property.property_id);
            if (propIndex !== -1) {
                allProperties[propIndex] = property;
                StorageUtils.setItem(APP_CONFIG.STORAGE_KEYS.PROPERTIES, allProperties);
            }

            StorageUtils.setItem(APP_CONFIG.STORAGE_KEYS.CURRENT_PAYMENT, currentPayment);

            console.log('Payment successful:', currentPayment);
            UIUtils.hideLoader();
            UIUtils.showSuccess('Payment processed successfully!');
            
            setTimeout(() => {
                navigateTo('payment-confirmation');
            }, 1000);
        } catch (error) {
            console.error('Payment processing error:', error);
            UIUtils.hideLoader();
            UIUtils.showError('Payment failed. Please try again.');
        }
    }, 2000); // 2 second delay to simulate processing
}

// Clear Payment Errors
function clearPaymentErrors() {
    const errorElements = document.querySelectorAll('.payment-form .error-message');
    errorElements.forEach(el => {
        el.textContent = '';
        el.style.display = 'none';
    });
}

// Show Payment Error
function showPaymentError(fieldName, message) {
    const errorId = 'error-' + fieldName;
    const errorElement = document.getElementById(errorId);
    
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.display = 'block';
    } else {
        console.warn('Error element not found:', errorId);
    }
}

// Show Payment Confirmation
function displayPaymentConfirmation() {
    console.log('Displaying payment confirmation...');
    
    const payment = StorageUtils.getItem(APP_CONFIG.STORAGE_KEYS.CURRENT_PAYMENT);
    const property = StorageUtils.getItem(APP_CONFIG.STORAGE_KEYS.CURRENT_PROPERTY);
    const user = getCurrentUser();

    console.log('Confirmation data:', { payment, property, user });

    if (!payment) {
        console.error('Payment data not found');
        UIUtils.showError('Payment data not found');
        setTimeout(() => navigateTo('dashboard'), 2000);
        return;
    }

    if (!property) {
        console.error('Property data not found');
        UIUtils.showError('Property data not found');
        setTimeout(() => navigateTo('dashboard'), 2000);
        return;
    }

    // Helper function to safely set text content
    const setTextContent = (id, value) => {
        const el = document.getElementById(id);
        if (el) {
            el.textContent = value || 'N/A';
            console.log('Set', id, '=', value);
        } else {
            console.warn('Element not found:', id);
        }
    };

    // Set all confirmation details
    setTextContent('conf-receipt-id', payment.receipt_id);
    setTextContent('conf-property-id', payment.property_id);
    setTextContent('conf-owner-name', property.owner_name);
    setTextContent('conf-amount', '₹' + payment.amount.toLocaleString('en-IN'));
    setTextContent('conf-date', FormatUtils.formatDateTime(payment.payment_date));
    setTextContent('conf-transaction-id', payment.transaction_id);
    setTextContent('conf-method', payment.payment_method);

    console.log('Confirmation page populated successfully');
}


// Display Payment Page Details
function displayPaymentPageDetails() {
    const property = StorageUtils.getItem(APP_CONFIG.STORAGE_KEYS.CURRENT_PROPERTY);
    const calculation = StorageUtils.getItem('currentCalculation');

    console.log('Payment page data:', { property, calculation });

    if (!property || !calculation) {
        UIUtils.showError('Payment data not found. Please select a property first.');
        navigateTo('dashboard');
        return;
    }

    const setTextContent = (id, value) => {
        const el = document.getElementById(id);
        if (el) el.textContent = value;
    };

    setTextContent('payment-prop-id', property.property_id);
    setTextContent('payment-amount', calculation.total_tax.toLocaleString('en-IN'));
    setTextContent('payment-due-date', FormatUtils.formatDate(calculation.due_date));
}

// Download Receipt (from confirmation page)
function downloadReceipt() {
    const payment = StorageUtils.getItem(APP_CONFIG.STORAGE_KEYS.CURRENT_PAYMENT);
    
    if (!payment) {
        UIUtils.showError('Receipt not found');
        return;
    }

    // For now, navigate to receipt page
    navigateTo('receipt');
}

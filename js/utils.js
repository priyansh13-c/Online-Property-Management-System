// ==================== UTILITY FUNCTIONS ====================

// Validation Functions
const ValidationUtils = {
    validateEmail: (email) => {
        const pattern = APP_CONFIG.VALIDATION.email.pattern;
        return pattern.test(email);
    },

    validatePassword: (password) => {
        const pattern = APP_CONFIG.VALIDATION.password.pattern;
        return pattern.test(password);
    },

    validateMobile: (mobile) => {
        const pattern = APP_CONFIG.VALIDATION.mobile.pattern;
        return pattern.test(mobile);
    },

    validateFullName: (name) => {
        const pattern = APP_CONFIG.VALIDATION.fullName.pattern;
        return pattern.test(name) && name.length >= 2 && name.length <= 100;
    },

    validateOTP: (otp) => {
        const pattern = APP_CONFIG.VALIDATION.otp.pattern;
        return pattern.test(otp);
    },

    validateCardNumber: (cardNumber) => {
        const pattern = APP_CONFIG.VALIDATION.cardNumber.pattern;
        return pattern.test(cardNumber.replace(/\s/g, ''));
    },

    validateCVV: (cvv) => {
        const pattern = APP_CONFIG.VALIDATION.cvv.pattern;
        return pattern.test(cvv);
    },

    validateUPI: (upiId) => {
        const pattern = APP_CONFIG.VALIDATION.upiId.pattern;
        return pattern.test(upiId);
    },

    validateField: (fieldName, value) => {
        switch (fieldName) {
            case 'email':
                return ValidationUtils.validateEmail(value);
            case 'password':
                return ValidationUtils.validatePassword(value);
            case 'mobile':
                return ValidationUtils.validateMobile(value);
            case 'fullName':
                return ValidationUtils.validateFullName(value);
            case 'otp':
                return ValidationUtils.validateOTP(value);
            case 'cardNumber':
                return ValidationUtils.validateCardNumber(value);
            case 'cvv':
                return ValidationUtils.validateCVV(value);
            case 'upiId':
                return ValidationUtils.validateUPI(value);
            default:
                return true;
        }
    }
};


// Storage Functions
const StorageUtils = {
    setItem: (key, value) => {
        try {
            localStorage.setItem(key, typeof value === 'object' ? JSON.stringify(value) : value);
            return true;
        } catch (e) {
            console.error('Storage error:', e);
            return false;
        }
    },

    getItem: (key, parse = true) => {
        try {
            const value = localStorage.getItem(key);
            if (!value) return null;
            
            // Try to parse if it looks like JSON
            if (parse && value.startsWith('{') || value.startsWith('[')) {
                try {
                    return JSON.parse(value);
                } catch (parseError) {
                    console.warn('Could not parse as JSON:', key);
                    return value;
                }
            }
            return value;
        } catch (e) {
            console.error('Storage error:', e);
            return null;
        }
    },

    removeItem: (key) => {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (e) {
            console.error('Storage error:', e);
            return false;
        }
    },

    clear: () => {
        try {
            localStorage.clear();
            return true;
        } catch (e) {
            console.error('Storage error:', e);
            return false;
        }
    }
};


// Formatting Functions
const FormatUtils = {
    formatCurrency: (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR'
        }).format(amount);
    },

    formatDate: (date) => {
        if (!date) return 'N/A';
        const d = new Date(date);
        return d.toLocaleDateString('en-IN', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
    },

    formatDateTime: (date) => {
        if (!date) return 'N/A';
        const d = new Date(date);
        return d.toLocaleString('en-IN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    },

    formatCardNumber: (cardNumber) => {
        const cleaned = cardNumber.replace(/\D/g, '');
        return cleaned.replace(/(\d{4})/g, '$1 ').trim();
    },

    formatExpiryDate: (expiry) => {
        const cleaned = expiry.replace(/\D/g, '');
        if (cleaned.length >= 2) {
            return cleaned.substring(0, 2) + '/' + cleaned.substring(2, 4);
        }
        return cleaned;
    }
};

// UI Functions
const UIUtils = {
    showLoader: () => {
        const loader = document.getElementById('loading-spinner');
        if (loader) loader.classList.remove('hidden');
    },

    hideLoader: () => {
        const loader = document.getElementById('loading-spinner');
        if (loader) loader.classList.add('hidden');
    },

    showNotification: (message, type = 'success') => {
        const container = document.getElementById('notifications-container');
        if (!container) return;

        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <span class="notification-icon">${type === 'success' ? '✓' : type === 'error' ? '✕' : 'ℹ'}</span>
                <span class="notification-message">${message}</span>
            </div>
        `;

        container.appendChild(notification);

        setTimeout(() => {
            notification.classList.add('show');
        }, 10);

        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, APP_CONFIG.UI.TOAST_DURATION);
    },

    showError: (message) => {
        UIUtils.showNotification(message, 'error');
    },

    showSuccess: (message) => {
        UIUtils.showNotification(message, 'success');
    },

    showInfo: (message) => {
        UIUtils.showNotification(message, 'info');
    }
};

// API Simulation
const APIUtils = {
    simulateDelay: (ms = APP_CONFIG.UI.API_DELAY) => {
        return new Promise(resolve => setTimeout(resolve, ms));
    },

    simulateAPICall: async (fn) => {
        UIUtils.showLoader();
        await APIUtils.simulateDelay();
        try {
            const result = await fn();
            UIUtils.hideLoader();
            return result;
        } catch (error) {
            UIUtils.hideLoader();
            throw error;
        }
    }
};

// HTML Escaping (Security)
const SecurityUtils = {
    escapeHTML: (text) => {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, m => map[m]);
    }
};

// Utility: Copy to Clipboard
const copyToClipboard = (elementId) => {
    const element = document.getElementById(elementId);
    if (!element) return;

    const text = element.textContent;
    navigator.clipboard.writeText(text).then(() => {
        UIUtils.showSuccess('Copied to clipboard!');
    }).catch(() => {
        UIUtils.showError('Failed to copy');
    });
};

// Utility: Generate OTP
const generateOTPCode = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};


// Utility: Generate Transaction ID
const generateTransactionID = () => {
    return 'TXN' + Date.now() + Math.floor(Math.random() * 10000).toString().padStart(4, '0');
};


// Utility: Generate Receipt ID
const generateReceiptID = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const dateStr = year + month + day;
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return 'REC' + dateStr + random;
};


// Notifications CSS (added dynamically)
const notificationStyles = `
    <style>
        #notifications-container {
            position: fixed;
            top: 80px;
            right: 20px;
            z-index: 10000;
            pointer-events: none;
        }

        .notification {
            background-color: white;
            border-radius: 8px;
            padding: 16px;
            margin-bottom: 12px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            display: flex;
            gap: 12px;
            align-items: center;
            transform: translateX(400px);
            transition: all 0.3s ease;
            max-width: 350px;
            pointer-events: auto;
        }

        .notification.show {
            transform: translateX(0);
        }

        .notification-success {
            border-left: 4px solid #10B981;
        }

        .notification-error {
            border-left: 4px solid #EF4444;
        }

        .notification-info {
            border-left: 4px solid #3B82F6;
        }

        .notification-icon {
            font-weight: 700;
            font-size: 18px;
        }

        .notification-success .notification-icon {
            color: #10B981;
        }

        .notification-error .notification-icon {
            color: #EF4444;
        }

        .notification-info .notification-icon {
            color: #3B82F6;
        }

        .notification-message {
            color: #1F2937;
            font-size: 14px;
        }

        @media (max-width: 768px) {
            #notifications-container {
                left: 20px;
                right: 20px;
            }

            .notification {
                max-width: none;
            }
        }
    </style>
`;

// Inject notification styles
document.head.insertAdjacentHTML('beforeend', notificationStyles);

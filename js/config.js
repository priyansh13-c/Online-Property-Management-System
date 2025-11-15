// ==================== CONFIGURATION ====================

const APP_CONFIG = {
    // App Information
    APP_NAME: 'Property Tax Manager',
    VERSION: '1.0.0',

    // Tax Configuration
    TAX_CONFIG: {
        base_values: {
            'Zone A': 10,
            'Zone B': 8,
            'Zone C': 6,
            'Zone D': 4
        },
        type_factors: {
            'Residential': 1.0,
            'Commercial': 1.5,
            'Industrial': 1.8,
            'Agricultural': 0.5
        },
        location_factors: {
            'Zone A': 1.5,
            'Zone B': 1.2,
            'Zone C': 1.0,
            'Zone D': 0.8
        }
    },

    // Validation Rules
    VALIDATION: {
        fullName: {
            pattern: /^[a-zA-Z\s]+$/,
            minLength: 2,
            maxLength: 100,
            message: 'Name should contain only letters and spaces'
        },
        mobile: {
            pattern: /^[6-9][0-9]{9}$/,
            message: 'Please enter a valid 10-digit mobile number'
        },
        email: {
            pattern: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
            message: 'Please enter a valid email address'
        },
        password: {
            pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/,
            message: 'Password must be 8+ chars with uppercase, lowercase, number and special character'
        },
        otp: {
            pattern: /^[0-9]{6}$/,
            message: 'OTP must be 6 digits'
        },
        cardNumber: {
            pattern: /^[0-9]{16}$/,
            message: 'Card number must be 16 digits'
        },
        cvv: {
            pattern: /^[0-9]{3,4}$/,
            message: 'CVV must be 3 or 4 digits'
        },
        upiId: {
            pattern: /^[a-zA-Z0-9.\-_]{2,}@[a-zA-Z]{2,}$/,
            message: 'Please enter a valid UPI ID'
        }
    },

    // Error Messages
    ERRORS: {
        REG_001: 'User already exists with this email',
        REG_002: 'User already exists with this mobile number',
        REG_003: 'OTP generation failed. Please try again',
        REG_004: 'Invalid OTP',
        REG_005: 'OTP expired. Please request a new one',
        LOGIN_001: 'Invalid email or password',
        LOGIN_002: 'Account not verified. Please verify your mobile number',
        LOGIN_003: 'Too many login attempts. Please try after 15 minutes',
        PROP_001: 'Property not found',
        PROP_002: 'Please provide Property ID or Owner Name',
        TAX_001: 'Unable to calculate - incomplete property data',
        PAY_001: 'Payment failed. Please try again',
        PAY_002: 'Invalid payment details',
        HIST_001: 'No payment history found'
    },

    // API Endpoints (Simulated)
    API_BASE: '/api',
    API_ENDPOINTS: {
        REGISTER: '/auth/register',
        LOGIN: '/auth/login',
        GENERATE_OTP: '/auth/generate-otp',
        VERIFY_OTP: '/auth/verify-otp',
        SEARCH_PROPERTY: '/property/search',
        GET_PROPERTY: '/property/{id}',
        CALCULATE_TAX: '/tax/calculate',
        INITIATE_PAYMENT: '/payment/initiate',
        CONFIRM_PAYMENT: '/payment/confirm'
    },

    // UI Config
    UI: {
        TOAST_DURATION: 3000,
        API_DELAY: 800,
        OTP_EXPIRY: 5 * 60 * 1000, // 5 minutes
        PAGINATION_SIZE: 10
    },

    // Storage Keys
    STORAGE_KEYS: {
        AUTH_TOKEN: 'authToken',
        USER: 'currentUser',
        REGISTERED_USERS: 'registeredUsers',
        PROPERTIES: 'properties',
        PAYMENTS: 'payments',
        CURRENT_PROPERTY: 'currentProperty',
        CURRENT_PAYMENT: 'currentPayment',
        CURRENT_OTP: 'currentOTP'
    }
};

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = APP_CONFIG;
}

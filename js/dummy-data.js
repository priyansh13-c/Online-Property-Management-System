// ==================== DUMMY DATA ====================

const DUMMY_DATA = {
    users: [
        {
            user_id: 1,
            full_name: 'Test User',
            email: 'test@example.com',
            mobile_number: '9876543210',
            password: 'Test@1234',
            is_verified: true,
            created_at: new Date('2025-10-01').toISOString()
        },
        {
            user_id: 2,
            full_name: 'Demo User',
            email: 'demo@example.com',
            mobile_number: '8765432109',
            password: 'Demo@1234',
            is_verified: true,
            created_at: new Date('2025-10-05').toISOString()
        }
    ],

    properties: [
        {
            property_id: 'PROP001',
            owner_name: 'Rajesh Kumar',
            address: '123, MG Road, Bangalore, Karnataka - 560001',
            property_type: 'Residential',
            size_sqft: 1200,
            construction_year: 2015,
            location_zone: 'Zone A',
            tax_status: 'Pending',
            last_paid_date: null
        },
        {
            property_id: 'PROP002',
            owner_name: 'Priya Sharma',
            address: '456, Nehru Street, Delhi - 110001',
            property_type: 'Commercial',
            size_sqft: 2500,
            construction_year: 2010,
            location_zone: 'Zone B',
            tax_status: 'Paid',
            last_paid_date: '2025-11-01'
        },
        {
            property_id: 'PROP003',
            owner_name: 'Amit Patel',
            address: '789, Park Avenue, Mumbai - 400001',
            property_type: 'Residential',
            size_sqft: 1500,
            construction_year: 2018,
            location_zone: 'Zone A',
            tax_status: 'Pending',
            last_paid_date: null
        },
        {
            property_id: 'PROP004',
            owner_name: 'Neha Singh',
            address: '321, Business Park, Hyderabad - 500001',
            property_type: 'Industrial',
            size_sqft: 5000,
            construction_year: 2008,
            location_zone: 'Zone C',
            tax_status: 'Overdue',
            last_paid_date: '2025-06-15'
        },
        {
            property_id: 'PROP005',
            owner_name: 'Vikram Desai',
            address: '654, Agricultural Lane, Pune - 411001',
            property_type: 'Agricultural',
            size_sqft: 10000,
            construction_year: 2000,
            location_zone: 'Zone D',
            tax_status: 'Paid',
            last_paid_date: '2025-10-20'
        },
        {
            property_id: 'PROP006',
            owner_name: 'Sarah Johnson',
            address: '987, Tech Plaza, Bangalore - 560034',
            property_type: 'Commercial',
            size_sqft: 3000,
            construction_year: 2012,
            location_zone: 'Zone A',
            tax_status: 'Pending',
            last_paid_date: null
        },
        {
            property_id: 'PROP007',
            owner_name: 'Kavya Reddy',
            address: '234, Tech Street, Chennai - 600001',
            property_type: 'Residential',
            size_sqft: 900,
            construction_year: 2020,
            location_zone: 'Zone B',
            tax_status: 'Paid',
            last_paid_date: '2025-11-05'
        },
        {
            property_id: 'PROP008',
            owner_name: 'Rohan Mehta',
            address: '567, Industrial Area, Gujarat - 360001',
            property_type: 'Industrial',
            size_sqft: 8000,
            construction_year: 2005,
            location_zone: 'Zone C',
            tax_status: 'Pending',
            last_paid_date: null
        }
    ],

    payments: [
        {
            payment_id: 1,
            receipt_id: 'REC20251108003',
            user_id: 1,
            property_id: 'PROP007',
            amount: 118800,
            payment_method: 'Card',
            transaction_id: 'TXN20251108003',
            payment_status: 'Success',
            payment_date: '2025-11-08T10:30:00.000Z'
        },
        {
            payment_id: 2,
            receipt_id: 'REC20251110002',
            user_id: 1,
            property_id: 'PROP005',
            amount: 450000,
            payment_method: 'UPI',
            transaction_id: 'TXN20251110002',
            payment_status: 'Success',
            payment_date: '2025-11-10T14:20:00.000Z'
        }
    ]
};

// Initialize localStorage with dummy data on first load
function initializeDummyData() {
    console.log('Initializing dummy data...');
    
    // Check if data already exists
    const existingUsers = localStorage.getItem(APP_CONFIG.STORAGE_KEYS.REGISTERED_USERS);
    
    if (!existingUsers) {
        console.log('No existing data found, loading dummy data...');
        localStorage.setItem(APP_CONFIG.STORAGE_KEYS.REGISTERED_USERS, JSON.stringify(DUMMY_DATA.users));
        localStorage.setItem(APP_CONFIG.STORAGE_KEYS.PROPERTIES, JSON.stringify(DUMMY_DATA.properties));
        localStorage.setItem(APP_CONFIG.STORAGE_KEYS.PAYMENTS, JSON.stringify(DUMMY_DATA.payments));
        console.log('Dummy data loaded successfully');
    } else {
        console.log('Existing data found');
    }
    
    // Log current data counts
    const users = JSON.parse(localStorage.getItem(APP_CONFIG.STORAGE_KEYS.REGISTERED_USERS) || '[]');
    const properties = JSON.parse(localStorage.getItem(APP_CONFIG.STORAGE_KEYS.PROPERTIES) || '[]');
    const payments = JSON.parse(localStorage.getItem(APP_CONFIG.STORAGE_KEYS.PAYMENTS) || '[]');
    
    console.log('Data loaded:', {
        users: users.length,
        properties: properties.length,
        payments: payments.length
    });
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = DUMMY_DATA;
}

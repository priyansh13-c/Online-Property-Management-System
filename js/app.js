// ==================== MAIN APP LOGIC ====================

// Page Navigation
function navigateTo(page) {
    console.log('Navigating to:', page);
    
    // Hide all pages
    document.querySelectorAll('.page-container').forEach(el => {
        el.classList.add('hidden');
    });

    // Show selected page
    const pageElement = document.getElementById(page + '-page');
    if (pageElement) {
        pageElement.classList.remove('hidden');
        console.log('Page shown:', page);

        // Initialize page-specific logic
        onPageLoad(page);
    } else {
        console.error('Page not found:', page + '-page');
    }
}

// Page Load Handlers
function onPageLoad(page) {
    console.log('Loading page:', page);
    
    switch (page) {
        case 'landing':
            // Landing page - no special initialization
            break;

        case 'register':
            // Reset registration form
            const registerForm = document.getElementById('register-form');
            if (registerForm) {
                registerForm.reset();
            }
            const otpSection = document.getElementById('otp-section');
            if (otpSection) {
                otpSection.classList.add('hidden');
            }
            const submitBtn = document.getElementById('submit-register-btn');
            if (submitBtn) {
                submitBtn.disabled = true;
            }
            clearAllFieldErrors();
            break;

        case 'login':
            const loginForm = document.getElementById('login-form');
            if (loginForm) {
                loginForm.reset();
            }
            const loginError = document.getElementById('login-error');
            if (loginError) {
                loginError.classList.add('hidden');
            }
            // Check if user is already authenticated
            if (isAuthenticated()) {
                navigateTo('dashboard');
                return;
            }
            break;

        case 'dashboard':
            if (!isAuthenticated()) {
                console.log('Not authenticated, redirecting to landing');
                navigateTo('landing');
                return;
            }
            
            console.log('Initializing dashboard...');
            
            // Set username
            const user = getCurrentUser();
            if (user) {
                const usernameEl = document.getElementById('dashboard-username');
                if (usernameEl) {
                    usernameEl.textContent = user.full_name;
                }
            }
            
            // Initialize properties first
            initializeProperties();
            
            // Initialize history
            initializeHistory();
            
            // Update stats
            updateDashboardStats();
            
            // Show overview section
            showDashboardSection('overview');
            
            console.log('Dashboard initialization complete');
            break;

        case 'property-details':
            if (!isAuthenticated()) {
                navigateTo('login');
                return;
            }
            displayPropertyDetails();
            break;

        case 'payment':
            if (!isAuthenticated()) {
                navigateTo('login');
                return;
            }
            displayPaymentPageDetails();
            // Reset payment method selection
            const paymentRadios = document.querySelectorAll('input[name="payment-method"]');
            paymentRadios.forEach(radio => radio.checked = false);
            clearPaymentErrors();
            break;

                case 'payment-confirmation':
            if (!isAuthenticated()) {
                navigateTo('login');
                return;
            }
            console.log('Loading payment confirmation page');
            displayPaymentConfirmation();
            break;


        case 'receipt':
            if (!isAuthenticated()) {
                navigateTo('login');
                return;
            }
            displayReceipt();
            break;

        default:
            console.warn('Unknown page:', page);
            navigateTo('landing');
    }
}

// Show Dashboard Section
function showDashboardSection(section) {
    console.log('Showing dashboard section:', section);
    
    // Hide all sections
    document.querySelectorAll('.dashboard-section').forEach(el => {
        el.classList.remove('active');
        el.classList.add('hidden');
    });

    // Show selected section
    const sectionElement = document.getElementById('dashboard-' + section);
    if (sectionElement) {
        sectionElement.classList.remove('hidden');
        sectionElement.classList.add('active');
    }

    // Update nav items
    document.querySelectorAll('.nav-item').forEach(el => {
        el.classList.remove('active');
    });

    const navItems = document.querySelectorAll('.nav-item');
    
    // Initialize section-specific content
    if (section === 'overview') {
        if (navItems[0]) navItems[0].classList.add('active');
        updateDashboardStats();
    } else if (section === 'my-properties') {
        if (navItems[1]) navItems[1].classList.add('active');
        displayMyProperties(); // NEW - Load properties
    } else if (section === 'history') {
        if (navItems[2]) navItems[2].classList.add('active');
        initializeHistory();
    }
}


// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    console.log('App initializing...');
    
    // Initialize dummy data FIRST
    initializeDummyData();
    
    // Small delay to ensure data is loaded
    setTimeout(() => {
        // Check if user is already logged in
        if (isAuthenticated()) {
            console.log('User authenticated, loading dashboard');
            navigateTo('dashboard');
        } else {
            console.log('No auth, showing landing page');
            navigateTo('landing');
        }

        // Set up event listeners for form inputs
        setupFormListeners();
    }, 100);
});

// Setup Form Input Listeners
function setupFormListeners() {
    // Card number formatting
    const cardNumberInput = document.getElementById('card-number');
    if (cardNumberInput) {
        cardNumberInput.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            e.target.value = value.slice(0, 16);
        });
    }

    // Expiry date formatting
    const expiryInput = document.getElementById('card-expiry');
    if (expiryInput) {
        expiryInput.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length >= 2) {
                value = value.slice(0, 2) + '/' + value.slice(2, 4);
            }
            e.target.value = value.slice(0, 5);
        });
    }

    // CVV - numbers only
    const cvvInput = document.getElementById('card-cvv');
    if (cvvInput) {
        cvvInput.addEventListener('input', (e) => {
            e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4);
        });
    }

    // Property ID - uppercase
    const propertyIdInput = document.getElementById('search-property-id');
    if (propertyIdInput) {
        propertyIdInput.addEventListener('input', (e) => {
            e.target.value = e.target.value.toUpperCase();
        });
    }
}

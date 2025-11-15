// ==================== AUTHENTICATION LOGIC ====================

let currentOTPCode = null;
let otpExpiryTime = null;

// Handle Registration
async function handleRegistration(event) {
    event.preventDefault();

    const fullName = document.getElementById('reg-fullname').value.trim();
    const mobile = document.getElementById('reg-mobile').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-password').value;
    const confirmPassword = document.getElementById('reg-confirm-password').value;

    // Validate fields
    if (!validateRegistrationForm(fullName, mobile, email, password, confirmPassword)) {
        return;
    }

    // Check if user already exists
    const users = StorageUtils.getItem(APP_CONFIG.STORAGE_KEYS.REGISTERED_USERS) || [];
    if (users.some(u => u.email === email)) {
        showFieldError('email', 'User already exists with this email');
        return;
    }
    if (users.some(u => u.mobile_number === mobile)) {
        showFieldError('mobile', 'User already exists with this mobile number');
        return;
    }

    // Create new user - MARK AS VERIFIED FOR MVP
    const newUser = {
        user_id: Math.max(...users.map(u => u.user_id), 0) + 1,
        full_name: fullName,
        email: email,
        mobile_number: mobile,
        password: password, // In production, hash this!
        is_verified: true,  // ← CHANGED: Set to true for MVP (skip OTP verification)
        created_at: new Date().toISOString()
    };

    // Save user
    users.push(newUser);
    StorageUtils.setItem(APP_CONFIG.STORAGE_KEYS.REGISTERED_USERS, users);

    UIUtils.showSuccess('Registration successful! Please login.');
    
    // Clear form
    document.getElementById('register-form').reset();
    document.getElementById('otp-section').classList.add('hidden');
    document.getElementById('submit-register-btn').disabled = true;
    
    setTimeout(() => {
        navigateTo('login');
    }, 1500);
}


// Generate OTP
async function generateOTP() {
    const fullName = document.getElementById('reg-fullname').value.trim();
    const mobile = document.getElementById('reg-mobile').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-password').value;
    const confirmPassword = document.getElementById('reg-confirm-password').value;

    // Validate basic fields
    if (!fullName) {
        showFieldError('reg-fullname', 'Full name is required');
        return;
    }
    if (!ValidationUtils.validateFullName(fullName)) {
        showFieldError('reg-fullname', 'Name should contain only letters and spaces');
        return;
    }
    if (!ValidationUtils.validateMobile(mobile)) {
        showFieldError('reg-mobile', 'Please enter a valid 10-digit mobile number');
        return;
    }
    if (!ValidationUtils.validateEmail(email)) {
        showFieldError('reg-email', 'Please enter a valid email address');
        return;
    }
    if (!ValidationUtils.validatePassword(password)) {
        showFieldError('reg-password', 'Password must be 8+ chars with uppercase, lowercase, number and special character');
        return;
    }
    if (password !== confirmPassword) {
        showFieldError('reg-confirm-password', 'Passwords do not match');
        return;
    }

    // Generate OTP
    currentOTPCode = generateOTPCode();
    otpExpiryTime = Date.now() + APP_CONFIG.UI.OTP_EXPIRY;

    StorageUtils.setItem(APP_CONFIG.STORAGE_KEYS.CURRENT_OTP, {
        otp_code: currentOTPCode,
        expires_at: otpExpiryTime,
        is_verified: false
    });

    // Show OTP in console for MVP
    console.log('%c🔐 OTP Generated: ' + currentOTPCode, 'color: #2563EB; font-size: 16px; font-weight: bold;');

    // Show OTP section
    document.getElementById('otp-section').classList.remove('hidden');
    document.getElementById('otp-btn').disabled = true;

    UIUtils.showSuccess('OTP sent! Check browser console. (MVP Mode)');
}

// Verify OTP
function verifyOTP() {
    const enteredOTP = document.getElementById('otp-input').value.trim();

    if (!ValidationUtils.validateOTP(enteredOTP)) {
        showFieldError('otp-input', 'OTP must be 6 digits');
        return;
    }

    if (Date.now() > otpExpiryTime) {
        showFieldError('otp-input', 'OTP expired. Please request a new one');
        return;
    }

    if (enteredOTP !== currentOTPCode) {
        showFieldError('otp-input', 'Invalid OTP');
        return;
    }

    // OTP verified
    clearFieldError('otp-input');
    document.getElementById('submit-register-btn').disabled = false;
    document.getElementById('otp-input').disabled = true;
    document.getElementById('otp-btn').textContent = '✓ OTP Verified';

    UIUtils.showSuccess('OTP verified successfully!');
}

// Handle Login
// Handle Login
async function handleLogin(event) {
    event.preventDefault();

    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;

    // Clear previous errors
    document.getElementById('login-error').classList.add('hidden');

    // Basic validation
    if (!email || !password) {
        showAlert('login-error', 'Please enter email and password', 'error');
        return false;
    }

    // Get users from storage
    const users = StorageUtils.getItem(APP_CONFIG.STORAGE_KEYS.REGISTERED_USERS) || [];
    
    console.log('Attempting login for:', email);
    console.log('Total users in system:', users.length);

    // Find user
    const user = users.find(u => u.email === email && u.password === password);

    if (!user) {
        showAlert('login-error', 'Invalid email or password', 'error');
        UIUtils.showError('Invalid credentials');
        return false;
    }

    if (!user.is_verified) {
        showAlert('login-error', 'Account not verified. Please verify your mobile number', 'error');
        UIUtils.showError('Account not verified');
        return false;
    }

    // Login successful
    const token = 'token_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    StorageUtils.setItem(APP_CONFIG.STORAGE_KEYS.AUTH_TOKEN, token);
    StorageUtils.setItem(APP_CONFIG.STORAGE_KEYS.USER, {
        user_id: user.user_id,
        full_name: user.full_name,
        email: user.email,
        mobile_number: user.mobile_number
    });

    console.log('Login successful for:', user.email);
    UIUtils.showSuccess('Login successful! Welcome ' + user.full_name);
    
    setTimeout(() => {
        navigateTo('dashboard');
    }, 1000);

    return false;
}


// Handle Logout
function handleLogout() {
    StorageUtils.removeItem(APP_CONFIG.STORAGE_KEYS.AUTH_TOKEN);
    StorageUtils.removeItem(APP_CONFIG.STORAGE_KEYS.USER);
    StorageUtils.removeItem(APP_CONFIG.STORAGE_KEYS.CURRENT_PROPERTY);
    StorageUtils.removeItem(APP_CONFIG.STORAGE_KEYS.CURRENT_PAYMENT);
    
    UIUtils.showSuccess('Logged out successfully');
    setTimeout(() => {
        navigateTo('landing');
    }, 1000);
}

// Check if user is authenticated
function isAuthenticated() {
    return StorageUtils.getItem(APP_CONFIG.STORAGE_KEYS.AUTH_TOKEN) !== null;
}

// Get current user
function getCurrentUser() {
    return StorageUtils.getItem(APP_CONFIG.STORAGE_KEYS.USER);
}

// Validation helper
function validateRegistrationForm(fullName, mobile, email, password, confirmPassword) {
    clearAllFieldErrors();

    if (!ValidationUtils.validateFullName(fullName)) {
        showFieldError('reg-fullname', 'Name should contain only letters and spaces (2-100 chars)');
        return false;
    }
    if (!ValidationUtils.validateMobile(mobile)) {
        showFieldError('reg-mobile', 'Please enter a valid 10-digit mobile number');
        return false;
    }
    if (!ValidationUtils.validateEmail(email)) {
        showFieldError('reg-email', 'Please enter a valid email address');
        return false;
    }
    if (!ValidationUtils.validatePassword(password)) {
        showFieldError('reg-password', 'Password must be 8+ chars with uppercase, lowercase, number and special character');
        return false;
    }
    if (password !== confirmPassword) {
        showFieldError('reg-confirm-password', 'Passwords do not match');
        return false;
    }
    return true;
}

// Form error helpers
function showFieldError(fieldId, message) {
    // Handle both with and without 'reg-' prefix
    const fullFieldId = fieldId.startsWith('reg-') ? fieldId : 'reg-' + fieldId;
    const errorElement = document.getElementById('error-' + fullFieldId);
    
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.display = 'block';
    } else {
        console.warn('Error element not found for:', fieldId);
    }
}

function clearFieldError(fieldId) {
    const fullFieldId = fieldId.startsWith('reg-') ? fieldId : 'reg-' + fieldId;
    const errorElement = document.getElementById('error-' + fullFieldId);
    
    if (errorElement) {
        errorElement.textContent = '';
        errorElement.style.display = 'none';
    }
}

function clearAllFieldErrors() {
    const errorElements = document.querySelectorAll('.error-message');
    errorElements.forEach(el => {
        el.textContent = '';
        el.style.display = 'none';
    });
}

function showAlert(elementId, message, type = 'error') {
    const alertElement = document.getElementById(elementId);
    if (alertElement) {
        alertElement.textContent = message;
        alertElement.className = 'alert alert-' + type;
        alertElement.classList.remove('hidden');
    }
}

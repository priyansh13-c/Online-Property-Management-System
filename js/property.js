// ==================== PROPERTY SEARCH & DETAILS ====================

let allProperties = [];
let currentProperty = null;

// Initialize properties
function initializeProperties() {
    allProperties = StorageUtils.getItem(APP_CONFIG.STORAGE_KEYS.PROPERTIES) || [];
    console.log('Properties initialized:', allProperties.length);
}

// Search Property
async function searchProperty() {
    const propertyIdInput = document.getElementById('search-property-id');
    const ownerNameInput = document.getElementById('search-owner-name');
    
    if (!propertyIdInput || !ownerNameInput) {
        console.error('Search inputs not found');
        return;
    }

    const propertyId = propertyIdInput.value.trim().toUpperCase();
    const ownerName = ownerNameInput.value.trim();

    const searchError = document.getElementById('search-error');
    if (searchError) {
        searchError.classList.add('hidden');
    }

    if (!propertyId && !ownerName) {
        if (searchError) {
            searchError.textContent = 'Please provide Property ID or Owner Name';
            searchError.classList.remove('hidden');
        }
        UIUtils.showError('Please provide Property ID or Owner Name');
        return;
    }

    console.log('Searching for:', { propertyId, ownerName });

    await APIUtils.simulateAPICall(async () => {
        let results = allProperties;

        if (propertyId) {
            results = results.filter(p => p.property_id === propertyId);
        }

        if (ownerName) {
            results = results.filter(p => 
                p.owner_name.toLowerCase().includes(ownerName.toLowerCase())
            );
        }

        console.log('Search results:', results.length);
        displaySearchResults(results);

        if (results.length === 0) {
            if (searchError) {
                searchError.textContent = 'No properties found matching your search';
                searchError.classList.remove('hidden');
            }
            UIUtils.showError('No properties found');
        } else {
            UIUtils.showSuccess(`Found ${results.length} property(ies)`);
        }
    });
}

// Display Search Results
function displaySearchResults(results) {
    const resultsContainer = document.getElementById('results-container');
    const searchResults = document.getElementById('search-results');

    if (!resultsContainer || !searchResults) {
        console.error('Search results container not found');
        return;
    }

    resultsContainer.innerHTML = '';

    if (results.length === 0) {
        resultsContainer.innerHTML = '<p class="empty-state">No properties found</p>';
        searchResults.classList.remove('hidden');
        return;
    }

    results.forEach(property => {
        const card = document.createElement('div');
        card.className = 'search-result-card';
        card.onclick = () => selectProperty(property);
        card.innerHTML = `
            <h4>${property.property_id}</h4>
            <p><strong>Owner:</strong> ${property.owner_name}</p>
            <p><strong>Address:</strong> ${property.address}</p>
            <p><strong>Type:</strong> ${property.property_type}</p>
            <p><strong>Size:</strong> ${property.size_sqft} sqft</p>
            <p><strong>Status:</strong> <span class="status-badge status-${property.tax_status.toLowerCase()}">${property.tax_status}</span></p>
            <button class="btn btn-primary btn-sm" style="width: 100%; margin-top: 12px;">View Details</button>
        `;
        resultsContainer.appendChild(card);
    });

    searchResults.classList.remove('hidden');
}

// Select Property
function selectProperty(property) {
    console.log('Property selected:', property.property_id);
    currentProperty = property;
    StorageUtils.setItem(APP_CONFIG.STORAGE_KEYS.CURRENT_PROPERTY, property);
    navigateTo('property-details');
}

// Clear Search
function clearSearch() {
    const propertyIdInput = document.getElementById('search-property-id');
    const ownerNameInput = document.getElementById('search-owner-name');
    const searchError = document.getElementById('search-error');
    const searchResults = document.getElementById('search-results');

    if (propertyIdInput) propertyIdInput.value = '';
    if (ownerNameInput) ownerNameInput.value = '';
    if (searchError) searchError.classList.add('hidden');
    if (searchResults) searchResults.classList.add('hidden');
}

// Display Property Details
function displayPropertyDetails() {
    const property = StorageUtils.getItem(APP_CONFIG.STORAGE_KEYS.CURRENT_PROPERTY);
    if (!property) {
        UIUtils.showError('No property selected');
        navigateTo('dashboard');
        return;
    }

    currentProperty = property;

    // Set property details
    const setTextContent = (id, value) => {
        const el = document.getElementById(id);
        if (el) el.textContent = value || 'N/A';
    };

    setTextContent('prop-id', property.property_id);
    setTextContent('prop-owner', property.owner_name);
    setTextContent('prop-address', property.address);
    setTextContent('prop-type', property.property_type);
    setTextContent('prop-size', property.size_sqft + ' sqft');
    setTextContent('prop-year', property.construction_year);
    setTextContent('prop-zone', property.location_zone);

    const statusElement = document.getElementById('prop-status');
    if (statusElement) {
        statusElement.textContent = property.tax_status;
        statusElement.className = 'status-badge status-' + property.tax_status.toLowerCase();
    }

    // Calculate and display tax
    calculateAndDisplayTax(property);
}

// Calculate Property Tax
function calculatePropertyTax(property) {
    const currentYear = 2025;
    const age = currentYear - property.construction_year;
    const ageFactor = Math.max(0.7, Math.min(1.0, 1 - (age * 0.01)));

    const baseValue = APP_CONFIG.TAX_CONFIG.base_values[property.location_zone] || 0;
    const typeFactor = APP_CONFIG.TAX_CONFIG.type_factors[property.property_type] || 1.0;
    const locationFactor = APP_CONFIG.TAX_CONFIG.location_factors[property.location_zone] || 1.0;

    const areaCharge = baseValue * property.size_sqft;
    const totalTax = areaCharge * ageFactor * typeFactor * locationFactor * 12;

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 30);

    return {
        base_tax: baseValue,
        area_charge: Math.round(areaCharge),
        age_factor: parseFloat(ageFactor.toFixed(2)),
        location_multiplier: locationFactor,
        total_tax: Math.round(totalTax),
        due_date: dueDate.toISOString().split('T')[0],
        calculation_id: Date.now()
    };
}

// Display Tax Calculation
function calculateAndDisplayTax(property) {
    try {
        const calculation = calculatePropertyTax(property);

        const setTextContent = (id, value) => {
            const el = document.getElementById(id);
            if (el) el.textContent = value;
        };

        setTextContent('tax-base', calculation.base_tax);
        setTextContent('tax-area', calculation.area_charge.toLocaleString('en-IN'));
        setTextContent('tax-age', calculation.age_factor);
        setTextContent('tax-location', calculation.location_multiplier);
        setTextContent('tax-total', calculation.total_tax.toLocaleString('en-IN'));
        setTextContent('tax-due-date', FormatUtils.formatDate(calculation.due_date));

        // Store calculation
        StorageUtils.setItem('currentCalculation', calculation);
    } catch (error) {
        console.error('Error calculating tax:', error);
        UIUtils.showError('Error calculating tax');
    }
}

// Get all properties for dropdowns
function getPropertiesList() {
    return allProperties;
}
// ==================== MY PROPERTIES SECTION ====================

function displayMyProperties() {
    console.log('Displaying My Properties...');
    
    const container = document.getElementById('my-properties-container');
    const noPropertiesMsg = document.getElementById('no-properties-message');
    
    if (!container) {
        console.error('My properties container not found');
        return;
    }

    container.innerHTML = '';

    const properties = StorageUtils.getItem(APP_CONFIG.STORAGE_KEYS.PROPERTIES) || [];
    
    if (properties.length === 0) {
        if (noPropertiesMsg) {
            noPropertiesMsg.classList.remove('hidden');
        }
        container.innerHTML = '<p class="empty-state">No properties found</p>';
        return;
    }

    if (noPropertiesMsg) {
        noPropertiesMsg.classList.add('hidden');
    }

    properties.forEach(property => {
        const card = createPropertyCard(property);
        container.appendChild(card);
    });

    console.log('Displayed', properties.length, 'properties');
}

function createPropertyCard(property) {
    const card = document.createElement('div');
    card.className = 'property-card';
    
    // Calculate tax
    let taxAmount = 0;
    let taxCalculation = null;
    try {
        taxCalculation = calculatePropertyTax(property);
        taxAmount = taxCalculation.total_tax;
    } catch (e) {
        console.error('Error calculating tax:', e);
    }

    const isPaid = property.tax_status === 'Paid';
    const isOverdue = property.tax_status === 'Overdue';
    
    card.innerHTML = `
        <div class="property-card-header">
            <div>
                <div class="property-id-badge">${property.property_id}</div>
            </div>
            <span class="status-badge status-${property.tax_status.toLowerCase()}">${property.tax_status}</span>
        </div>

        <h4>${property.owner_name}</h4>

        <div class="property-card-info">
            <div class="property-info-row">
                <span class="property-info-label">Type:</span>
                <span class="property-info-value">${property.property_type}</span>
            </div>
            <div class="property-info-row">
                <span class="property-info-label">Size:</span>
                <span class="property-info-value">${property.size_sqft} sqft</span>
            </div>
            <div class="property-info-row">
                <span class="property-info-label">Location:</span>
                <span class="property-info-value">${property.location_zone}</span>
            </div>
            <div class="property-info-row">
                <span class="property-info-label">Built:</span>
                <span class="property-info-value">${property.construction_year}</span>
            </div>
        </div>

        <div class="property-card-footer">
            <div class="pending-tax-info ${isPaid ? 'paid' : ''}">
                <span class="pending-tax-label">${isPaid ? 'Tax Paid ✓' : isOverdue ? 'Overdue Tax!' : 'Pending Tax'}</span>
                <span class="pending-tax-amount">₹${taxAmount.toLocaleString('en-IN')}</span>
            </div>

            <div class="property-card-actions">
                <button class="btn btn-outline btn-sm" onclick="viewPropertyDetails('${property.property_id}')">View Details</button>
                ${!isPaid ? `<button class="btn btn-primary btn-sm" onclick="payPropertyTax('${property.property_id}')">Pay Now</button>` : ''}
            </div>
        </div>
    `;

    return card;
}

function viewPropertyDetails(propertyId) {
    const properties = StorageUtils.getItem(APP_CONFIG.STORAGE_KEYS.PROPERTIES) || [];
    const property = properties.find(p => p.property_id === propertyId);
    
    if (!property) {
        UIUtils.showError('Property not found');
        return;
    }

    selectProperty(property);
}

function payPropertyTax(propertyId) {
    console.log('Pay tax for property:', propertyId);
    
    const properties = StorageUtils.getItem(APP_CONFIG.STORAGE_KEYS.PROPERTIES) || [];
    const property = properties.find(p => p.property_id === propertyId);
    
    if (!property) {
        UIUtils.showError('Property not found');
        return;
    }

    // Store property and calculate tax
    StorageUtils.setItem(APP_CONFIG.STORAGE_KEYS.CURRENT_PROPERTY, property);
    
    try {
        const calculation = calculatePropertyTax(property);
        StorageUtils.setItem('currentCalculation', calculation);
        
        // Navigate directly to payment page
        navigateTo('payment');
        
        UIUtils.showInfo('Proceeding to payment for ' + property.property_id);
    } catch (e) {
        console.error('Error calculating tax:', e);
        UIUtils.showError('Unable to calculate tax. Please try again.');
    }
}

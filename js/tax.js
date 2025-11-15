// ==================== TAX CALCULATION LOGIC ====================

function calculateTaxForProperty(property) {
    if (!property) {
        throw new Error('Property data is incomplete');
    }

    const currentYear = 2025;
    
    // Calculate age factor with depreciation
    const constructionAge = currentYear - property.construction_year;
    const ageFactor = Math.max(0.7, Math.min(1.0, 1 - (constructionAge * 0.01)));

    // Get configuration values
    const baseValue = APP_CONFIG.TAX_CONFIG.base_values[property.location_zone];
    const typeFactor = APP_CONFIG.TAX_CONFIG.type_factors[property.property_type];
    const locationFactor = APP_CONFIG.TAX_CONFIG.location_factors[property.location_zone];

    if (!baseValue || !typeFactor || !locationFactor) {
        throw new Error('Unable to calculate - incomplete property data');
    }

    // Calculate tax components
    const areaCharge = baseValue * property.size_sqft;
    const monthlyTax = areaCharge * ageFactor * typeFactor * locationFactor;
    const annualTax = monthlyTax * 12;

    // Calculate due date (30 days from today)
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 30);

    return {
        calculation_id: Date.now(),
        property_id: property.property_id,
        base_tax: baseValue,
        area_charge: Math.round(areaCharge),
        age_factor: parseFloat(ageFactor.toFixed(2)),
        location_multiplier: locationFactor,
        total_tax: Math.round(annualTax),
        tax_year: currentYear,
        due_date: dueDate.toISOString().split('T'),
        calculated_at: new Date().toISOString()
    };
}

function getTaxBreakdown(calculation) {
    return {
        baseTax: `₹${calculation.base_tax}`,
        areaCharge: `₹${calculation.area_charge.toLocaleString('en-IN')}`,
        ageFactor: calculation.age_factor.toFixed(2),
        locationMultiplier: calculation.location_multiplier.toFixed(2),
        totalTax: `₹${calculation.total_tax.toLocaleString('en-IN')}`,
        dueDate: FormatUtils.formatDate(calculation.due_date),
        annualBreakdown: `₹${(calculation.total_tax / 12).toLocaleString('en-IN')} per month`
    };
}

function validatePropertyForTaxCalculation(property) {
    const requiredFields = ['property_id', 'property_type', 'size_sqft', 'construction_year', 'location_zone'];
    for (let field of requiredFields) {
        if (!property[field]) {
            return { valid: false, error: `Missing field: ${field}` };
        }
    }
    return { valid: true };
}

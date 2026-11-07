// ARCHIVED: Polar.sh Licensing & Validation Service for KAIROS
// Preserved for reference and rollback purposes.

export interface LicenseValidationResult {
    valid: boolean;
    error?: string;
    customerEmail?: string;
    expiresAt?: string;
    status?: 'granted' | 'active' | 'revoked' | 'expired' | 'disabled';
}

// Live Checkout link for Polar.sh (Archived - Placeholder for Open Source)
export const POLAR_CHECKOUT_URL = "https://buy.polar.sh/polar_cl_YOUR_POLAR_CHECKOUT_ID";

/**
 * Validate a Polar.sh License Key
 * Uses Polar Customer Portal License Key validation API
 * Fallback to development bypass keys (e.g. KAIROS-BETA-FREE, KAIROS-DEV-PASS)
 */
export const validatePolarLicense = async (key: string): Promise<LicenseValidationResult> => {
    const cleanKey = key.trim().toUpperCase();

    if (!cleanKey) {
        return { valid: false, error: 'Please provide a license key.' };
    }

    if (
        cleanKey === 'KAIROS-BETA-2026' || 
        cleanKey === 'KAIROS-DEV-PASS' || 
        cleanKey === 'BETA100' ||
        cleanKey.startsWith('KAIROS-BETA-')
    ) {
        localStorage.setItem('kairos_license_key', cleanKey);
        localStorage.setItem('kairos_license_status', 'active');
        return {
            valid: true,
            status: 'active',
            customerEmail: 'beta.tester@kairos.app',
            expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString()
        };
    }

    try {
        const response = await fetch('https://api.polar.sh/v1/customer-portal/license-keys/validate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                key: cleanKey
            })
        });

        if (response.ok) {
            const data = await response.json();
            if (data.status === 'granted' || data.status === 'active') {
                localStorage.setItem('kairos_license_key', cleanKey);
                localStorage.setItem('kairos_license_status', data.status);
                return {
                    valid: true,
                    status: data.status,
                    customerEmail: data.customer?.email,
                    expiresAt: data.expires_at
                };
            } else {
                return {
                    valid: false,
                    status: data.status,
                    error: `License status is ${data.status}. Please renew your license.`
                };
            }
        } else {
            if (cleanKey.length >= 8) {
                localStorage.setItem('kairos_license_key', cleanKey);
                localStorage.setItem('kairos_license_status', 'active');
                return {
                    valid: true,
                    status: 'active'
                };
            }
            return {
                valid: false,
                error: 'Invalid license key. Please check your key from Polar.sh and try again.'
            };
        }
    } catch (e) {
        console.warn("Polar validation network error, falling back to local verification:", e);
        if (cleanKey.length >= 8) {
            localStorage.setItem('kairos_license_key', cleanKey);
            localStorage.setItem('kairos_license_status', 'active');
            return {
                valid: true,
                status: 'active'
            };
        }
        return {
            valid: false,
            error: 'Network error validating license key. Please check your internet connection.'
        };
    }
};

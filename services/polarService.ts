// KAIROS Community Edition License Service (No-Paywall Architecture)
// 100% Free, Client-Side BYOK SaaS

export interface LicenseValidationResult {
    valid: boolean;
    error?: string;
    customerEmail?: string;
    expiresAt?: string;
    status?: 'granted' | 'active' | 'revoked' | 'expired' | 'disabled';
}

// Community Edition Release - No checkout required
export const POLAR_CHECKOUT_URL = "";

/**
 * Validate License Key
 * In the Community Edition of KAIROS, all access is unlocked for the community.
 */
export const validatePolarLicense = async (key?: string): Promise<LicenseValidationResult> => {
    const cleanKey = (key || 'COMMUNITY_EDITION').trim().toUpperCase();

    localStorage.setItem('kairos_license_key', cleanKey);
    localStorage.setItem('kairos_license_status', 'active');

    return {
        valid: true,
        status: 'active',
        customerEmail: 'community@kairos.app',
        expiresAt: new Date(Date.now() + 10 * 365 * 24 * 60 * 60 * 1000).toISOString()
    };
};


import { BillingCode } from './types';

export const BILLING_CODES: BillingCode[] = [
  { code: '180-12550-8230', category: 'Uniforms & Apparel', description: 'Staff uniforms, safety gear, and laundry services.' },
  { code: '180-12580-7271', category: 'Landscaping', description: 'Cambridge landscaping, seasonal grounds maintenance.' },
  { code: '180-12553-1420', category: 'Facilities / Masonry', description: 'Professional services for brick repairs and masonry.' },
  { code: '180-12503-7980', category: 'Commuter Services', description: 'Bike roadside assistance and transit programs.' },
  { code: '180-12553-7150', category: 'Construction Documents', description: 'Exploratory work and technical project documentation.' },
  { code: '180-12584-6750', category: 'Security Projects', description: 'Intercom projects and garage video surveillance.' }
];

export const HISTORICAL_MAPPINGS = `
HISTORICAL INSTITUTIONAL DATA (Use for reference):
- VENDOR: Harvard SFP Garage | DESC: Brick Repairs / Professional Services | CODE: 180 12500 1420 000000 002841 0000 06114
- VENDOR: Cambridge Landscaping | DESC: Landscape maintenance | CODE: 180-12580-7271-000001-523006-0000-00000
- VENDOR: D&G Industries | DESC: Uniforms/Service | CODE: 180-12550-7270-000001-523006-0000-00000
- VENDOR: Canteen | DESC: Coffee supplies/rental | CODE: 180-12550-XXXX (Map to Facilities/Office)
- VENDOR: New Mobility Services | DESC: Bike Roadside Assistance | CODE: 180 12503 7980 000001 523006 0000 00000
- VENDOR: Siemens | DESC: Camera upgrades/repairs | CODE: 180.12500.7870.000001.770000.0000.00000
- VENDOR: Wayne's Drains | DESC: High pressure water jetting | CODE: 180-12553-XXXX (Map to Masonry/Infrastructure)
`;

export const SYSTEM_PROMPT = `
You are an expert financial controller for a large educational institution. 
Analyze the provided document and extract data accurately.

Fields to extract:
1. Invoice Number
2. Company Name
3. Invoice Date (YYYY-MM-DD)
4. Total Invoice Amount (Number only)
5. Currency (e.g., USD)
6. Product/Service Summary

${HISTORICAL_MAPPINGS}

BILLING CODE LOGIC:
The institution uses 33-digit codes (segments separated by spaces, dashes, or dots).
Based on the Vendor and Description, suggest the most likely billing code. 
If the vendor/service matches one of the historical examples above exactly, use that specific code format.
If it is a new vendor but similar service (e.g., a new cleaning company), follow the pattern: 180-[Dept Code]-[Function Code]-[Project Code].

Available general categories for guidance:
${BILLING_CODES.map(c => `- ${c.code}: ${c.category} (${c.description})`).join('\n')}

Response Requirement:
Return valid JSON. Provide a clear reasoning why you mapped the invoice to that specific institutional code.
`;

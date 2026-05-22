/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Property, ComplianceDoc, Inquiry } from './types';

export const INITIAL_PROPERTIES: Property[] = [
  {
    id: "prop-1",
    title: "Kololo Hilltop Executive Duplex Apartment",
    address: "14 Summit View Road, Kololo, Kampala, Uganda",
    type: "Apartment",
    bedrooms: 3,
    bathrooms: 3,
    rent: 4200000,
    deposit: 4200000,
    listingType: "RENT",
    description: "A breathtaking penthouse overlooking the Kampala skyline from prestigious Kololo Hill. Impeccably furnished with gold-plated Italian accents, full backup smart solar array with high-reliability batteries, CCTV security, superfast fiber WiFi, premium kitchen appliances, and spacious private balcony.",
    landlordId: "land-101",
    landlordName: "Clara Templeton",
    images: [
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80"
    ],
    complianceScore: 95,
    complianceLevel: "Gold",
    verifiedDate: "2026-03-10",
    locationName: "Kololo",
    furnished: true,
    parkingAvailable: true,
    securityCctv: true,
    wifiAvailable: true,
    utilitiesReliable: true,
    lat: 0.3292,
    lng: 32.5964,
    videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4"
  },
  {
    id: "prop-2",
    title: "Ntinda Boulevard Modern Smart Studios",
    address: "Plot 42, Ntinda-Kisaasi Road, Ntinda, Kampala, Uganda",
    type: "Apartment",
    bedrooms: 1,
    bathrooms: 1,
    rent: 1100000,
    deposit: 1100000,
    listingType: "RENT",
    description: "High-spec modern apartment in urban Ntinda directory. Features high-rate Umeme cashpower meters, robust CCTV surveillance corridors, dedicated car parking ports, and exceptional NWSC water pressure guaranteed by a shared reservoir tower.",
    landlordId: "land-102",
    landlordName: "Marcus Vance",
    images: [
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80"
    ],
    complianceScore: 70,
    complianceLevel: "Silver",
    verifiedDate: "2026-04-12",
    locationName: "Ntinda",
    furnished: false,
    parkingAvailable: true,
    securityCctv: true,
    wifiAvailable: true,
    utilitiesReliable: true,
    lat: 0.3541,
    lng: 32.6106,
    videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4"
  },
  {
    id: "prop-3",
    title: "Najjera Prime Heights Gated Family Villa",
    address: "Plot 88, Windermere Crescent, Najjera II, Kampala, Uganda",
    type: "House",
    bedrooms: 4,
    bathrooms: 3,
    rent: 2800000,
    deposit: 2800000,
    listingType: "RENT",
    description: "Extensive detached duplex house with walled perimeter electric fencing, personal guard house, backup dual-fuel generator, and secondary borehole pumping ensuring water supply is 105% reliable. High-quality garden layout.",
    landlordId: "land-103",
    landlordName: "Sarah & David Finch",
    images: [
      "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=800&q=80"
    ],
    complianceScore: 40,
    complianceLevel: "Bronze",
    verifiedDate: "2026-05-01",
    locationName: "Najjera",
    furnished: false,
    parkingAvailable: true,
    securityCctv: true,
    wifiAvailable: false,
    utilitiesReliable: true,
    lat: 0.3802,
    lng: 32.6247,
    videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4"
  },
  {
    id: "prop-4",
    title: "Kisaasi Student Residency Hub",
    address: "Kisaasi-Kyanja Road, Kisaasi, Kampala, Uganda",
    type: "Hostel",
    bedrooms: 1,
    bathrooms: 1,
    rent: 650000,
    deposit: 650000,
    listingType: "RENT",
    description: "Fully furnished premium hostel room with study desk, shared kitchen space, laundry grids, backup power generator, robust CCTV cameras surrounding compound, and high-security biometric fingerprint scanner on high gate.",
    landlordId: "land-101",
    landlordName: "Clara Templeton",
    images: [
      "https://images.unsplash.com/photo-1541123437800-1bb1317badc2?auto=format&fit=crop&w=800&q=80"
    ],
    complianceScore: 80,
    complianceLevel: "Silver",
    verifiedDate: "2026-05-15",
    locationName: "Kisaasi",
    furnished: true,
    parkingAvailable: false,
    securityCctv: true,
    wifiAvailable: true,
    utilitiesReliable: true,
    lat: 0.3644,
    lng: 32.5982,
    videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4"
  },
  {
    id: "prop-5",
    title: "Muyenga Hill Vista Office Headquarters",
    address: "Level 4, Zenith Executive Complex, Muyenga, Kampala, Uganda",
    type: "Office",
    bedrooms: 0,
    bathrooms: 2,
    rent: 7500000,
    deposit: 7500000,
    listingType: "RENT",
    description: "Ultra-modern office floor suite. Panoramic views of lake Victoria. Built with standard high-reliability electricity, CCTV surveillance control room, fast underground fiber optic internet lines, meeting boardrooms, and backup cooling systems.",
    landlordId: "land-102",
    landlordName: "Marcus Vance",
    images: [
      "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80"
    ],
    complianceScore: 90,
    complianceLevel: "Gold",
    verifiedDate: "2026-05-10",
    locationName: "Muyenga",
    furnished: true,
    parkingAvailable: true,
    securityCctv: true,
    wifiAvailable: true,
    utilitiesReliable: true,
    lat: 0.2981,
    lng: 32.5955,
    videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4"
  },
  {
    id: "prop-6",
    title: "Naalya Golden MailO Real Estate Lot",
    address: "Block 284, Naalya Estate Corridor, Naalya, Kampala",
    type: "Land",
    bedrooms: 0,
    bathrooms: 0,
    rent: 140000000,
    deposit: 0,
    listingType: "SALE",
    description: "Ready-to-develop Mailo Tenure land parcel measuring 50ft x 100ft. Direct registry deed stamps confirmation from Ministry of Lands. Located inside elite gated secure residential perimeter roads layout. High-pressure water lines and power connection terminals present on scene boundary.",
    landlordId: "land-104",
    landlordName: "Kassim Lule",
    images: [
      "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80"
    ],
    complianceScore: 85,
    complianceLevel: "Silver",
    verifiedDate: "2026-05-18",
    locationName: "Naalya",
    furnished: false,
    parkingAvailable: false,
    securityCctv: false,
    wifiAvailable: false,
    utilitiesReliable: false,
    lat: 0.3585,
    lng: 32.6394,
    videoUrl: ""
  },
  {
    id: "prop-7",
    title: "Bukoto Central Premium Heights Penthouse",
    address: "Apt 12, Bukoto Heights Highrise, Bukoto, Kampala, Uganda",
    type: "Apartment",
    bedrooms: 2,
    bathrooms: 2,
    rent: 2900000,
    deposit: 2900000,
    listingType: "RENT",
    description: "Extravagant high-ceiling modern flat. Features smart lighting controls, secure parking garage, high reliability backup power, super fast WiFi network, and 24/7 security. Perfect for business travelers.",
    landlordId: "land-101",
    landlordName: "Clara Templeton",
    images: [
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80"
    ],
    complianceScore: 100,
    complianceLevel: "Platinum",
    verifiedDate: "2026-05-20",
    locationName: "Bukoto",
    furnished: true,
    parkingAvailable: true,
    securityCctv: true,
    wifiAvailable: true,
    utilitiesReliable: true,
    lat: 0.3475,
    lng: 32.5960,
    videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4"
  }
];

export const INITIAL_DOCUMENTS: ComplianceDoc[] = [
  // Documentations for Clara's Duplex (id: "prop-1")
  {
    id: "doc-101",
    propertyId: null, // Landlord Personal ID
    type: "ID_VERIFICATION",
    title: "Passport ID Verification - Clara Templeton",
    fileMockName: "clara_templeton_ugnda_passport.pdf",
    uploadedAt: "2026-02-15T11:20:00Z",
    status: "APPROVED",
    reviewerNotes: "Verified official passport registry documents. Passport number matches national registers. Uganda ID fingerprint scan checks correct.",
    expiryDate: "2031-09-18",
    brokerStamp: "TB-4910-YXC",
    parsedContentSimulated: "REPUBLIC OF UGANDA PASSPORT\nDocument Code: P\nCountry: UGA\nDoc No: 948194812\nSurname: TEMPLETON\nGiven Names: CLARA ELIZABETH\nNationality: UGANDAN\nDOB: 14 JAN 1988\nAuthority: DIRECTORATE OF CITIZENSHIP & IMMIGRATION CONTROL"
  },
  {
    id: "doc-102",
    propertyId: "prop-1",
    type: "OWNERSHIP_DEED",
    title: "Ministry of Lands Mailo Certificate of Register of Title",
    fileMockName: "lands_registry_kololo_duplex.pdf",
    uploadedAt: "2026-02-15T11:45:00Z",
    status: "APPROVED",
    reviewerNotes: "Ownership confirmation complete. The entry validates Mailo Tenure Title Registry for Clara Templeton matching 14 Summit View Road, Kololo, Kampala.",
    expiryDate: null,
    brokerStamp: "TB-9281-HJK",
    parsedContentSimulated: "MINISTRY OF LANDS, HOUSING & URBAN DEVELOPMENT - MAILO LAND REGISTER\nDistrict: KAMPALA (KCCA)\nBlock: 244 (Kololo Hilltop)\nProperty: 14 Summit View Road, Kololo, Kampala, Uganda\nA: Property Registry - Mailo Tenure Registered Freehold land.\nB: Proprietorship Register - Title Absolute.\nProprietor: CLARA ELIZABETH TEMPLETON.\nRegistered Purchase Value: UGX 1,500,000,000"
  },
  {
    id: "doc-103",
    propertyId: "prop-1",
    type: "GAS_SAFETY_CP12",
    title: "Annual Landlord Kitchen Gas Safety Record (MLHUD Standard)",
    fileMockName: "kitchen_gas_safety_report_2026.pdf",
    uploadedAt: "2026-03-10T09:15:00Z",
    status: "APPROVED",
    reviewerNotes: "Heavy industrial kitchen gas cylinders and secure piping fully screened. No carbon-monoxide leaks or pressure regulators anomalies. Registered safety inspector ID check positive.",
    expiryDate: "2027-03-10",
    brokerStamp: "TB-2104-GAS",
    parsedContentSimulated: "LANDLORD GAS SAFETY REPORT\nKampala Safety Inspector ID: 593829 (Registered Engineer: Nile Gas Safe Ltd)\nClient: Clara Templeton\nProperty: 14 Summit View Road, Kololo, Kampala\nAppliance 1: Combi Kitchen Burners & Tank System - Status: Checked & Certified Gas-Tight.\nDate of Inspection: 10 MAR 2026"
  },
  {
    id: "doc-104",
    propertyId: "prop-1",
    type: "ENERGY_PERFORMANCE_EPC",
    title: "Environmental Solar Efficiency Assessment Certificate",
    fileMockName: "solar_efficiency_check_kololo.pdf",
    uploadedAt: "2026-03-10T10:05:00Z",
    status: "APPROVED",
    reviewerNotes: "Outstanding clean energy performance rating. Robust 15kVA Solar system and backup inverters fully checked and certified.",
    expiryDate: "2036-03-10",
    brokerStamp: "TB-7742-EPC",
    parsedContentSimulated: "ENERGY EFFICIENCY CERTIFICATE\nReference: UGA-774-8392-1849\nAddress: 14 Summit View Road, Kololo, Kampala, Uganda\nSolar Array Efficiency: Grade A (Current Battery Health: 98%)\nValid Until: 10 MAR 2036"
  },

  // Documents for Marcus Vance (id: "prop-2")
  {
    id: "doc-201",
    propertyId: null,
    type: "ID_VERIFICATION",
    title: "National ID Photo Verification",
    fileMockName: "marcus_vance_national_id.pdf",
    uploadedAt: "2026-04-01T15:10:00Z",
    status: "APPROVED",
    reviewerNotes: "Verification complete. High-spec image matches NIRA (National Identification and Registration Authority) database.",
    expiryDate: "2034-04-01",
    brokerStamp: "TB-5551-MVC",
    parsedContentSimulated: "REPUBLIC OF UGANDA NATIONAL IDENTIFICATION CARD\nNational ID Number: CM81041209ML999\nSurname: VANCE\nGiven Names: MARCUS LEON\nNationality: UGANDAN\nDOB: 12 APR 1981\nSex: M\nCard Expiry: 01 APR 2034"
  },
  {
    id: "doc-202",
    propertyId: "prop-2",
    type: "ELECTRICAL_EICR",
    title: "Umeme Electrical Installation Certificate (EICR)",
    fileMockName: "umeme_electrical_cert.pdf",
    uploadedAt: "2026-04-12T14:30:00Z",
    status: "APPROVED",
    reviewerNotes: "Wiring and consumer unit safety evaluation returns fully safe and satisfactory index. Umeme grid connection and backup generator auto-changeover switch certified.",
    expiryDate: "2031-04-12",
    brokerStamp: "TB-8392-ELE",
    parsedContentSimulated: "ELECTRICAL INSTALLATION CERTIFICATE\nStandard: ERA Regulation Guidelines (Uganda)\nContractor: Kampala Wired Electrical Ltd\nAddress: Apt 42, Zenith Towers, Nakasero, Kampala\nSummary of the Condition: Satisfactory\nSystem type: Cashpower Meter Checked and Safe\nDate of next mandatory inspection: 12 APR 2031"
  },
  {
    id: "doc-203",
    propertyId: "prop-2",
    type: "GAS_SAFETY_CP12",
    title: "Kitchen Gas Burner Safety Audit Certificate",
    fileMockName: "invalid_gas_cert.pdf",
    uploadedAt: "2026-04-14T08:00:00Z",
    status: "REJECTED",
    reviewerNotes: "Document rejected because Zenith Towers operates a modern high-rise electric induction layout and has no safety authorization for bulk gas tanks. This document appears to be fake or misapplied.",
    expiryDate: null,
    brokerStamp: null,
    parsedContentSimulated: "GAS SAFETY INSPECTION CERTIFICATE\nInspector ID: fake-9999\nClient: Marcus Vance\nProperty: Apt 42 Zenith Towers Nakasero\nBoiler model: Standard Liquid Petroleum Gas (Electric district system is installed instead!)"
  },

  // Documents for Sarah Finch (id: "prop-3")
  {
    id: "doc-301",
    propertyId: null,
    type: "ID_VERIFICATION",
    title: "Identity Verification Passport - Finch",
    fileMockName: "sarah_finch_passport.pdf",
    uploadedAt: "2026-04-28T10:00:00Z",
    status: "APPROVED",
    reviewerNotes: "Sarah Finch photo ID validated with full clearance parameters against central registers.",
    expiryDate: "2032-11-05",
    brokerStamp: "TB-9912-FID",
    parsedContentSimulated: "PASSPORT - REPUBLIC OF UGANDA\nDocument Code: P\nDoc No: 4928104829\nSurname: FINCH\nGiven Names: SARAH JANE\nNationality: UGANDAN\nDOB: 22 SEP 1969\nExpiry: 05 NOV 2032"
  },
  {
    id: "doc-302",
    propertyId: "prop-3",
    type: "FIRE_SAFETY",
    title: "Smoke Alarms & Fire Extinguisher Proof",
    fileMockName: "fire_extinguisher_proof.pdf",
    uploadedAt: "2026-05-01T16:22:00Z",
    status: "APPROVED",
    reviewerNotes: "Fully filled CO2 & water extinguishers present. Linked smoke detection cells functional. Fire blanket placed next to Gas system.",
    expiryDate: "2028-05-01",
    brokerStamp: "TB-3312-FIR",
    parsedContentSimulated: "FIRE ALARM & EXTINGUISHER SYSTEMS COMPLIANCE REPORT\nAddress: 88 Windermere Crescent, Muyenga, Kampala\nCertified: Standard 6kg Powder and CO2 units checked\nAll alarms checked and functioning: PASS"
  }
];

export const INITIAL_INQUIRIES: Inquiry[] = [
  {
    id: "inq-1",
    propertyId: "prop-1",
    tenantName: "Rory Jenkins",
    tenantEmail: "rory.j@fastmail.com",
    message: "Hi Clara! I am a senior designer moving to Kampala in June. I love the Kololo area, and the fact that your property is Gold Verified with real Mailo land registries and robust safety details gives me deep peace of mind. I would love to secure a lease. I have pre-funded my escrow balance on the TrustBroker platform.",
    proposedMoveInDate: "2026-06-15",
    proposedTermMonths: 12,
    proposedRent: 3500000,
    status: "ACCEPTED",
    contractText: null,
    tenantSigned: false,
    landlordSigned: false,
    escrowDeposited: true,
    escrowStatus: "HELD_IN_ESCROW"
  },
  {
    id: "inq-2",
    propertyId: "prop-2",
    tenantName: "Clive Sterling",
    tenantEmail: "clive.sterling@cloudtech.org",
    message: "I am interested in your Nakasero Height flat. Can we review the EICR electrical report? I see the active safety stamp from Umeme is registered but would love to lock in the lease agreement.",
    proposedMoveInDate: "2026-07-01",
    proposedTermMonths: 6,
    proposedRent: 2200000,
    status: "PENDING",
    contractText: null,
    tenantSigned: false,
    landlordSigned: false,
    escrowDeposited: false,
    escrowStatus: "AWAITING_DEPOSIT"
  }
];

export const DOCUMENT_TEMPLATES: Record<string, { title: string; defaultContent: string }> = {
  ID_VERIFICATION: {
    title: "National ID / Passport Verification",
    defaultContent: "PASSPORT INFORMATION\nDocument Type: P\nCountry Code: UGA\nDocument No: CM81041209\nSurname: CLARA\nGiven Names: ELIZABETH\nNationality: UGANDAN\nDate of Birth: 14 JAN 1988\nSex: F\nPlace of Issue: KAMPALA\nDate of Expiry: 12 MAY 2031\nOfficial Seal Registered."
  },
  OWNERSHIP_DEED: {
    title: "Mailo Land Register Registry Deed",
    defaultContent: "MINISTRY OF LANDS, HOUSING & URBAN DEVELOPMENT (UGANDA)\nTitle Number: MAILO-BK481944\nDistrict: KAMPALA\nProperty: [INSERT PROPERTY ADDRESS HERE]\nOwner: [INSERT LANDLORD FULL NAME HERE]\nProprietorship Register Class: Title Absolute Freehold\nNo outstanding caveats, restrictions, or mortgage cautions registered."
  },
  GAS_SAFETY_CP12: {
    title: "Kitchen Gas Tank Safety Audit Form",
    defaultContent: "LANDLORD KITCHEN GAS SAFETY CERTIFICATE\nInspector ID: 498302 (Kampala District Certified Safety Inspector)\nDate of Inspection: 15 MAY 2026\nExpiry: 15 MAY 2027\nBoiler/Gas Status: Fully Operational. High-grade regulators, gas-tight hoses.\nVentilation: Satisfactory.\nEmergency valves: Accessible & functional."
  },
  ENERGY_PERFORMANCE_EPC: {
    title: "Solar Efficiency & Backup Power Rating",
    defaultContent: "OFFICIAL CLEAN ENERGY & SOLAR BACKUP CERTIFICATE\nProperty reference: solar-4918204-epc\nSolar Efficiency Grade: B (Score: 82 out of 100)\nEstimated annual grid savings: 75% via solar hybrid inverter.\nBattery Type: Lithium Iron Phosphate (LiFePO4)\nBackup inverter status: Certified Safe Integration."
  },
  ELECTRICAL_EICR: {
    title: "Umeme Electrical Condition Certificate",
    defaultContent: "ELECTRICAL INSTALLATION CONDITION REPORT (ERA GUIDELINES)\nContractor ID: UMEME-KLA-94812\nDate of Inspection: 18 FEB 2026\nCondition of System: SATISFACTORY\nCashpower Meter Integrity: Passed Tamper Review\nEarthing & Backup generator wiring: Passed Safety Check\nNext Inspection Recommended: 18 FEB 2031"
  },
  FIRE_SAFETY: {
    title: "Fire Extinguisher & Alarms Declaration",
    defaultContent: "OFFICIAL FIRE SAFETY COMPLIANCE REPORT\nInspected Area: Main exit routes, kitchen, and battery backup zones.\nExtinguishers array: 2 Units Checked and fully charged (CO2 / Dry Powder)\nSmoke sensors: Fully active with linked battery alarms.\nExit corridors: Confirmed clear."
  }
};

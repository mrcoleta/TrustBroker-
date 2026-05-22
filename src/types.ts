/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Property {
  id: string;
  title: string;
  address: string;
  type: 'Apartment' | 'House' | 'Studio' | 'Flat' | 'Condominium' | 'Hostel' | 'Office' | 'Land';
  bedrooms: number;
  bathrooms: number;
  rent: number; // monthly rent or purchase price in UGX
  deposit: number; // security deposit in UGX (or 0 for SALE)
  listingType?: 'RENT' | 'SALE';
  description: string;
  landlordId: string;
  landlordName: string;
  images: string[];
  complianceScore: number; // 0 - 100
  complianceLevel: 'None' | 'Bronze' | 'Silver' | 'Gold' | 'Platinum';
  verifiedDate: string | null;
  registrationFeePaid?: boolean;
  registrationPaymentDetails?: {
    method: 'MOBILE_MONEY' | 'BANK_TRANSFER';
    provider?: string;
    phoneNumber?: string;
    bankName?: string;
    accountNumber?: string;
    routingCode?: string;
    amount: number;
    transactionId: string;
    paidAt: string;
  };
  // Kampala real estate filtration and location attributes
  locationName: string; // "Kololo" | "Ntinda" | "Najjera" | "Kisaasi" | "Muyenga" | "Naalya" | "Bukoto" | "Nakasero" | "Munyonyo"
  furnished: boolean;
  parkingAvailable: boolean;
  securityCctv: boolean;
  wifiAvailable: boolean;
  utilitiesReliable: boolean; // Water and Electricity (Umeme/NWSC) reliability level
  lat: number;
  lng: number;
  videoUrl?: string; // YouTube or mock video path
}

export type DocumentType = 
  | 'ID_VERIFICATION' 
  | 'OWNERSHIP_DEED' 
  | 'GAS_SAFETY_CP12' 
  | 'ENERGY_PERFORMANCE_EPC' 
  | 'ELECTRICAL_EICR' 
  | 'FIRE_SAFETY';

export interface ComplianceDoc {
  id: string;
  propertyId: string | null; // null means personal documents (e.g. landlord identity)
  type: DocumentType;
  title: string;
  fileMockName: string;
  uploadedAt: string;
  status: 'APPROVED' | 'PENDING' | 'REJECTED' | 'ACTION_REQUIRED';
  reviewerNotes: string;
  expiryDate: string | null;
  brokerStamp: string | null;
  parsedContentSimulated: string; // the simulated scanned text for compliance review
}

export interface Inquiry {
  id: string;
  propertyId: string;
  tenantName: string;
  tenantEmail: string;
  message: string;
  proposedMoveInDate: string;
  proposedTermMonths: number;
  proposedRent: number;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'CONTRACT_DRAFTED' | 'CONTRACT_SIGNED' | 'COMPLETED';
  contractText: string | null;
  tenantSigned: boolean;
  landlordSigned: boolean;
  escrowDeposited: boolean;
  escrowStatus: 'AWAITING_DEPOSIT' | 'HELD_IN_ESCROW' | 'RELEASED' | 'REFUNDED';
}

export interface AuditResult {
  status: 'APPROVED' | 'REJECTED' | 'ACTION_REQUIRED';
  reviewerNotes: string;
  expiryDate: string | null;
  confidenceRating: number; // percentage
  detectedIssues: string[];
  verifiedStampId: string | null;
  complianceScoreDiff: number;
}

export interface AppUser {
  id: string;
  name: string;
  email: string;
  role: 'landlord' | 'tenant';
  createdAt: string;
}


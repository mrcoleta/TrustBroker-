/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Building2, 
  Search, 
  Filter, 
  ShieldCheck, 
  ShieldAlert, 
  ShieldAlert as ShieldWarn,
  FilePlus, 
  CheckCircle2, 
  AlertCircle, 
  XCircle, 
  ArrowRight, 
  Lock, 
  Unlock, 
  User, 
  MapPin, 
  DollarSign, 
  BedDouble, 
  Bath, 
  FileText, 
  Clock, 
  RefreshCw, 
  Plus, 
  ClipboardCheck, 
  AlertTriangle, 
  Check, 
  MessageSquare,
  Sparkles,
  Download,
  Info,
  Heart,
  Phone,
  Mic,
  Bot,
  Calendar,
  Wifi,
  Video,
  Map,
  Volume2,
  Globe
} from 'lucide-react';
import { Property, ComplianceDoc, Inquiry, DocumentType, AppUser } from './types';
import { INITIAL_PROPERTIES, INITIAL_DOCUMENTS, INITIAL_INQUIRIES } from './mockData';
import DocumentUploadModal from './components/DocumentUploadModal';
import AdminPanel from './components/AdminPanel';
import MoMoPaymentModal from './components/MoMoPaymentModal';

const formatPrice = (value: number) => {
  return `${value.toLocaleString()} UGX`;
};

export default function App() {
  // Application roles and views
  const [activeTab, setActiveTab] = useState<'tenant' | 'landlord' | 'admin'>(() => {
    const searchParams = new URLSearchParams(window.location.search);
    if (searchParams.get('tab') === 'admin' || window.location.search.includes('admin') || window.location.hash === '#admin') {
      return 'admin';
    }
    return 'tenant';
  });
  
  // App state
  const [properties, setProperties] = useState<Property[]>(INITIAL_PROPERTIES);
  const [documents, setDocuments] = useState<ComplianceDoc[]>(INITIAL_DOCUMENTS);
  const [inquiries, setInquiries] = useState<Inquiry[]>(INITIAL_INQUIRIES);
  
  // Search & Filter state
  const [tenantSearch, setTenantSearch] = useState<string>('');
  const [selectedType, setSelectedType] = useState<string>('All');
  const [maxRent, setMaxRent] = useState<number>(150000000); // Expanded for Land / Sale prices
  const [minBedrooms, setMinBedrooms] = useState<number>(0);
  const [minCompliance, setMinCompliance] = useState<number>(0);
  
  // Luxury Kampala-Specific Advanced Filters
  const [selectedLocation, setSelectedLocation] = useState<string>('All'); // Ntinda, Najjera, Kololo, etc.
  const [selectedFurnished, setSelectedFurnished] = useState<string>('All'); // Yes, No, All
  const [parkingRequired, setParkingRequired] = useState<boolean>(false);
  const [securityRequired, setSecurityRequired] = useState<boolean>(false);
  const [wifiRequired, setWifiRequired] = useState<boolean>(false);
  const [utilitiesRequired, setUtilitiesRequired] = useState<boolean>(false);

  // Saved Favorites Persistent Array State
  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem('trustbroker_favorites_v1');
    return saved ? JSON.parse(saved) : [];
  });

  // AI Chatbot Assistant Core States
  const [chatbotOpen, setChatbotOpen] = useState<boolean>(false);
  const [chatbotMessages, setChatbotMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([
    {
      role: 'assistant',
      content: "👋 Karibu! I am your Kampala AI TrustBroker Guide. How can I help you find spectacular apartments, hostels, homes, offices, or plots around Kololo, Ntinda, Najjera, Muyenga, Bukoto, and Naalya? Ask me anything about property prices, legal lands registers and backup solar reliability!"
    }
  ]);
  const [userChatInput, setUserChatInput] = useState<string>('');
  const [isChatbotTyping, setIsChatbotTyping] = useState<boolean>(false);

  // Voice Search Core States
  const [isRecordingSpeech, setIsRecordingSpeech] = useState<boolean>(false);
  const [voiceStatus, setVoiceStatus] = useState<string>('');

  // viewing bookings state
  const [bookingModalOpen, setBookingModalOpen] = useState<boolean>(false);
  const [bookingPropId, setBookingPropId] = useState<string | null>(null);
  const [bookingDate, setBookingDate] = useState<string>('2026-05-24');
  const [bookingTime, setBookingTime] = useState<string>('10:00');
  const [bookedAppointments, setBookedAppointments] = useState<Array<{ id: string; propertyId: string; title: string; date: string; time: string; status: string }>>([]);

  // Smart Recommendations Engine
  const [showSmartRecommender, setShowSmartRecommender] = useState<boolean>(false);
  const [smartBudgetLimit, setSmartBudgetLimit] = useState<number>(5000000);
  const [smartPrefferedLocation, setSmartPrefferedLocation] = useState<string>('Ntinda');

  // Focus Property state (for detailed modal or side-drawer view)
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(INITIAL_PROPERTIES[0]);

  // Seller competitor separation & privacy identity
  const [selectedSeller, setSelectedSeller] = useState<string>('land-101'); // 'land-101', 'land-102', 'land-103', 'land-104', 'customer'

  // App Accounts & Sign In module states
  const [registeredUsers, setRegisteredUsers] = useState<AppUser[]>(() => {
    const saved = localStorage.getItem('trustbroker_users_v1');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return [
      { id: 'land-101', name: 'Clara Templeton', email: 'clara@templeton.co.ug', role: 'landlord', createdAt: '2026-01-01T00:00:00Z' },
      { id: 'land-102', name: 'Marcus Vance', email: 'marcus@vance.co.ug', role: 'landlord', createdAt: '2026-01-01T00:00:00Z' },
      { id: 'land-103', name: 'Sarah & David Finch', email: 'sarah@finch.co.ug', role: 'landlord', createdAt: '2026-01-01T00:00:00Z' },
      { id: 'land-104', name: 'Kassim Lule', email: 'kassim@lakeview.co.ug', role: 'landlord', createdAt: '2026-01-01T00:00:00Z' },
      { id: 'customer', name: 'General Public Seeker', email: 'tenant@trustbroker.co.ug', role: 'tenant', createdAt: '2026-01-01T00:00:00Z' },
    ];
  });

  const [currentUser, setCurrentUser] = useState<AppUser | null>(() => {
    const saved = localStorage.getItem('trustbroker_current_user_v1');
    if (saved) {
      try {
        const u = JSON.parse(saved);
        if (u) return u;
      } catch (e) {}
    }
    return {
      id: 'land-101',
      name: 'Clara Templeton',
      email: 'clara@templeton.co.ug',
      role: 'landlord',
      createdAt: '2026-01-01T00:00:00Z'
    };
  });

  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [authMode, setAuthMode] = useState<'SIGN_IN' | 'SIGN_UP'>('SIGN_IN');
  const [authEmail, setAuthEmail] = useState<string>('');
  const [authPassword, setAuthPassword] = useState<string>('');
  const [authName, setAuthName] = useState<string>('');
  const [authRole, setAuthRole] = useState<'landlord' | 'tenant'>('tenant');

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authEmail || !authPassword) {
      triggerNotification("Please enter both email and password.", "warn");
      return;
    }
    
    const user = registeredUsers.find(u => u.email.toLowerCase() === authEmail.toLowerCase().trim());
    if (user) {
      setCurrentUser(user);
      localStorage.setItem('trustbroker_current_user_v1', JSON.stringify(user));
      
      if (user.role === 'landlord') {
        setSelectedSeller(user.id);
        setActiveTab('landlord');
        const available = properties.filter(p => p.landlordId === user.id);
        setSelectedProperty(available[0] || null);
      } else {
        setSelectedSeller('customer');
        setActiveTab('tenant');
        setSelectedProperty(properties[0] || null);
      }
      
      setShowAuthModal(false);
      triggerNotification(`Signed in successfully as ${user.name}!`, "success");
      setAuthEmail('');
      setAuthPassword('');
    } else {
      triggerNotification("Account not found with this email. You can create a new account by clicking 'Sign Up' below.", "warn");
    }
  };

  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authName || !authEmail || !authPassword) {
      triggerNotification("Please fill in all registration fields.", "warn");
      return;
    }
    if (authPassword.length < 6) {
      triggerNotification("Password must be at least 6 characters long.", "warn");
      return;
    }

    const emailNorm = authEmail.toLowerCase().trim();
    if (registeredUsers.some(u => u.email.toLowerCase() === emailNorm)) {
      triggerNotification("An account with this email address already exists.", "warn");
      return;
    }

    const newId = authRole === 'landlord' ? `land-user-${Date.now()}` : `tenant-user-${Date.now()}`;
    const newUser: AppUser = {
      id: newId,
      name: authName.trim(),
      email: emailNorm,
      role: authRole,
      createdAt: new Date().toISOString()
    };

    const updatedUsers = [...registeredUsers, newUser];
    setRegisteredUsers(updatedUsers);
    localStorage.setItem('trustbroker_users_v1', JSON.stringify(updatedUsers));

    setCurrentUser(newUser);
    localStorage.setItem('trustbroker_current_user_v1', JSON.stringify(newUser));

    if (authRole === 'landlord') {
      setSelectedSeller(newId);
      setActiveTab('landlord');
      setSelectedProperty(null);
    } else {
      setSelectedSeller('customer');
      setActiveTab('tenant');
      setSelectedProperty(properties[0] || null);
    }

    setShowAuthModal(false);
    triggerNotification(`Success! Welcome to TrustBroker, ${newUser.name}. Your secure electronic signature profile is now active.`, "success");
    
    setAuthName('');
    setAuthEmail('');
    setAuthPassword('');
  };

  const handleLogOut = () => {
    setCurrentUser(null);
    localStorage.removeItem('trustbroker_current_user_v1');
    setSelectedSeller('customer');
    setActiveTab('tenant');
    setSelectedProperty(properties[0] || null);
    triggerNotification("Logged out successfully. Switched to General Public (Customer) view.", "info");
  };

  // Property creation and Step Wizard states for paid & email-verified listing
  const [showAddPropertyModal, setShowAddPropertyModal] = useState<boolean>(false);
  const [regStep, setRegStep] = useState<'PRE_REG' | 'PAYMENT' | 'VERIFICATION' | 'DB_INPUT'>('PRE_REG');
  const [newSellerName, setNewSellerName] = useState<string>('');
  const [newSellerEmail, setNewSellerEmail] = useState<string>('');
  const [newPropListingType, setNewPropListingType] = useState<'RENT' | 'SALE'>('RENT');
  const [generatedVerificationCode, setGeneratedVerificationCode] = useState<string>('');
  const [userEnteredVerificationCode, setUserEnteredVerificationCode] = useState<string>('');

  // Uganda Mobile Money Interactive Simulation system states
  const [showMoMoModal, setShowMoMoModal] = useState<boolean>(false);
  const [momoAmount, setMomoAmount] = useState<number>(180000);
  const [momoPurpose, setMomoPurpose] = useState<string>('Government Stamp Audit & Clearing fee');
  const [momoOnSuccessCallback, setMomoOnSuccessCallback] = useState<((phone: string, prov: string) => void) | null>(null);

  const [newPropTitle, setNewPropTitle] = useState<string>('');
  const [newPropAddress, setNewPropAddress] = useState<string>('');
  const [newPropType, setNewPropType] = useState<Property['type']>('Apartment');
  const [newPropBedrooms, setNewPropBedrooms] = useState<number>(2);
  const [newPropBathrooms, setNewPropBathrooms] = useState<number>(1.5);
  const [newPropRent, setNewPropRent] = useState<number>(2000000);
  const [newPropDeposit, setNewPropDeposit] = useState<number>(2000000);
  const [newPropDesc, setNewPropDesc] = useState<string>('');
  const [newPropImg, setNewPropImg] = useState<string>('');

  // Payment states for new property registration
  const [paymentMethod, setPaymentMethod] = useState<'MOBILE_MONEY' | 'BANK_TRANSFER'>('MOBILE_MONEY');
  const [momoProvider, setMomoProvider] = useState<string>('MTN Mobile Money');
  const [momoPhoneNumber, setMomoPhoneNumber] = useState<string>('');
  const [momoRefCode, setMomoRefCode] = useState<string>('');
  const [bankName, setBankName] = useState<string>('Stanbic Bank Uganda');
  const [bankAccountHolder, setBankAccountHolder] = useState<string>('Clara Templeton');
  const [bankAccountNumber, setBankAccountNumber] = useState<string>('');
  const [bankSortCode, setBankSortCode] = useState<string>('');
  const [isProcessingPayment, setIsProcessingPayment] = useState<boolean>(false);

  // Inquiry form states
  const [showInquiryForm, setShowInquiryForm] = useState<boolean>(false);
  const [tenantName, setTenantName] = useState<string>('');
  const [tenantEmail, setTenantEmail] = useState<string>('');
  const [inquiryMsg, setInquiryMsg] = useState<string>('');
  const [moveInDate, setMoveInDate] = useState<string>('2026-08-01');
  const [termMonths, setTermMonths] = useState<number>(12);
  const [proposedRent, setProposedRent] = useState<number>(2000000);
  const [submittingInquiry, setSubmittingInquiry] = useState<boolean>(false);

  // Form validity checking for pulse animations
  const isInquiryFormValid = 
    tenantName.trim().length > 0 && 
    tenantEmail.trim().length > 0 && 
    tenantEmail.includes('@') && 
    proposedRent > 0 && 
    termMonths > 0 && 
    moveInDate.trim().length > 0;

  // Document upload modal state
  const [showUploadModal, setShowUploadModal] = useState<boolean>(false);
  const [uploadSelectedPropertyId, setUploadSelectedPropertyId] = useState<string>('');

  // Lease draft reviewer states
  const [viewingLeaseInqId, setViewingLeaseInqId] = useState<string | null>(null);
  const [generatingLeaseId, setGeneratingLeaseId] = useState<string | null>(null);

  // Escrow simulator details
  const [escrowDepositingInqId, setEscrowDepositingInqId] = useState<string | null>(null);

  // Notification Banner
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'info' | 'warn' } | null>({
    message: "Welcome to TrustBroker Rental Compliance portal. Toggle the 'Tenant Portal' or 'Landlord Hub' tabs above to interact with mutual broker screens.",
    type: "info"
  });

  const triggerNotification = (message: string, type: 'success' | 'info' | 'warn' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(prev => prev?.message === message ? null : prev);
    }, 8500);
  };

  // Document Helpers
  const getDocsForProperty = (propId: string) => {
    return documents.filter(doc => doc.propertyId === propId);
  };

  const getDocTypeStatus = (propId: string, type: DocumentType) => {
    const doc = documents.find(d => d.propertyId === propId && d.type === type);
    return doc ? doc.status : 'NOT_PROVIDED';
  };

  // Re-calculate compliance rating for a given property
  const recalculateCompliance = (propId: string, updatedDocs: ComplianceDoc[]) => {
    const propDocs = updatedDocs.filter(d => d.propertyId === propId && d.status === 'APPROVED');
    // Scores:
    // Deed ownership: 30%
    // CP12 Gas: 20%
    // EICR Electrical: 25%
    // EPC energy: 15%
    // Fire checks: 10%
    let score = 0;
    propDocs.forEach(d => {
      if (d.type === 'OWNERSHIP_DEED') score += 30;
      else if (d.type === 'ELECTRICAL_EICR') score += 25;
      else if (d.type === 'GAS_SAFETY_CP12') score += 20;
      else if (d.type === 'ENERGY_PERFORMANCE_EPC') score += 15;
      else if (d.type === 'FIRE_SAFETY') score += 10;
    });

    // Check if landlord has global ID verification
    const idApproved = updatedDocs.some(d => d.propertyId === null && d.type === 'ID_VERIFICATION' && d.status === 'APPROVED');
    if (idApproved) {
      score = Math.min(100, score + 10);
    } else {
      score = Math.max(0, score - 20); // penalty for unverified landlord
    }

    let level: Property['complianceLevel'] = 'None';
    if (score >= 90) level = 'Platinum';
    else if (score >= 75) level = 'Gold';
    else if (score >= 50) level = 'Silver';
    else if (score > 0) level = 'Bronze';

    return { score, level };
  };

  // Called when a document completes analysis on the server
  const handleDocumentAdded = (newDoc: ComplianceDoc) => {
    const nextDocs = [newDoc, ...documents];
    setDocuments(nextDocs);

    triggerNotification(
      `Document "${newDoc.title}" audited. Auto-assigned status: ${newDoc.status} with Trust Stamp key.`,
      newDoc.status === 'APPROVED' ? 'success' : newDoc.status === 'ACTION_REQUIRED' ? 'warn' : 'warn'
    );

    // If assigned to a property, update its overall trust grade score
    if (newDoc.propertyId) {
      const { score, level } = recalculateCompliance(newDoc.propertyId, nextDocs);
      setProperties(prev => prev.map(p => {
        if (p.id === newDoc.propertyId) {
          return {
            ...p,
            complianceScore: score,
            complianceLevel: level,
            verifiedDate: score > 0 ? new Date().toISOString().split('T')[0] : null
          };
        }
        return p;
      }));

      // Update selected property ref if it matches
      if (selectedProperty && selectedProperty.id === newDoc.propertyId) {
        setSelectedProperty(prev => prev ? {
          ...prev,
          complianceScore: score,
          complianceLevel: level,
          verifiedDate: score > 0 ? new Date().toISOString().split('T')[0] : null
        } : null);
      }
    } else {
      // Re-evaluate health scores of all properties because global ID changed
      setProperties(prev => prev.map(p => {
        const { score, level } = recalculateCompliance(p.id, nextDocs);
        return {
          ...p,
          complianceScore: score,
          complianceLevel: level,
          verifiedDate: score > 0 ? new Date().toISOString().split('T')[0] : null
        };
      }));
    }
  };

  // Landlord wizard step transition handlers:
  const handleProceedToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSellerName.trim() || !newSellerEmail.trim() || !newPropTitle.trim()) {
      triggerNotification("Please fill in Seller Credentials and Listing Title.", "warn");
      return;
    }
    setRegStep('PAYMENT');
    triggerNotification("Seller profile pre-registered! Loading secured TrustBroker payment gateway.", "info");
  };

  const handleProcessPaymentAndSendOTP = (e: React.FormEvent) => {
    e.preventDefault();
    // Validate payments
    if (paymentMethod === 'MOBILE_MONEY') {
      if (!momoPhoneNumber || momoPhoneNumber.trim().length < 8) {
        triggerNotification("Please enter a valid Mobile Money phone number.", "warn");
        return;
      }
      
      setMomoAmount(180000);
      setMomoPurpose("Government Stamp Audit & Land Registry clearing fee");
      setMomoOnSuccessCallback(() => {
        return (payerNumber: string, providerName: string) => {
          setIsProcessingPayment(true);
          const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
          setGeneratedVerificationCode(otpCode);
          setIsProcessingPayment(false);
          setRegStep('VERIFICATION');
          triggerNotification(`Clearing payment verified from ${payerNumber} (${providerName})! Code [ ${otpCode} ] successfully dispatched to ${newSellerEmail}.`, "success");
        };
      });
      setShowMoMoModal(true);
    } else {
      if (!bankAccountNumber || bankAccountNumber.trim().length < 6) {
        triggerNotification("Please enter a valid Bank Account Number.", "warn");
        return;
      }
      if (!bankSortCode || bankSortCode.trim().length === 0) {
        triggerNotification("Please enter the Bank Sort Code / Routing key.", "warn");
        return;
      }

      setIsProcessingPayment(true);
      triggerNotification(`Processing 180,000 UGX registration listing fee via ${bankName}...`, "info");

      setTimeout(() => {
        // Generate randomized 6 digit code for email verification
        const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
        setGeneratedVerificationCode(otpCode);
        setIsProcessingPayment(false);
        setRegStep('VERIFICATION');
        triggerNotification(`Payment Cleared! Verification code [ ${otpCode} ] successfully dispatched to ${newSellerEmail}.`, "success");
      }, 2000);
    }
  };

  const handleVerifyOTP = (e: React.FormEvent) => {
    e.preventDefault();
    if (userEnteredVerificationCode.trim() !== generatedVerificationCode) {
      triggerNotification("Invalid security code. Please input the correct code sent to your email.", "warn");
      return;
    }
    setRegStep('DB_INPUT');
    triggerNotification("Email successfully verified! Access granted to core property database input registry.", "success");
  };

  // Landlord adds a new listing with secure fee payment after email verification
  const handleAddPropertyComplete = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPropAddress.trim()) {
      triggerNotification("Please fill in the physical landmark address.", "warn");
      return;
    }

    const defaultImg = newPropImg || "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80";
    const txId = `TX-${Date.now().toString().slice(-8).toUpperCase()}`;
    const dynamicLandlordId = `land-${Date.now().toString().slice(-4)}`;

    const newProp: Property = {
      id: `prop-${Date.now()}`,
      title: newPropTitle,
      address: newPropAddress,
      type: newPropType,
      bedrooms: Number(newPropBedrooms),
      bathrooms: Number(newPropBathrooms),
      rent: Number(newPropRent),
      deposit: newPropListingType === 'SALE' ? 0 : Number(newPropDeposit),
      listingType: newPropListingType,
      description: newPropDesc || "A newly verified premium project undergoing initial broker compliance audit cycles.",
      landlordId: dynamicLandlordId,
      landlordName: newSellerName,
      images: [defaultImg],
      complianceScore: 0,
      complianceLevel: "None",
      verifiedDate: null,
      locationName: newPropAddress.toLowerCase().includes("kololo") ? "Kololo" : 
                    newPropAddress.toLowerCase().includes("ntinda") ? "Ntinda" : 
                    newPropAddress.toLowerCase().includes("najjera") ? "Najjera" : 
                    newPropAddress.toLowerCase().includes("muyenga") ? "Muyenga" : 
                    newPropAddress.toLowerCase().includes("naalya") ? "Naalya" : 
                    newPropAddress.toLowerCase().includes("bukoto") ? "Bukoto" : "Ntinda",
      furnished: false,
      parkingAvailable: true,
      securityCctv: true,
      wifiAvailable: false,
      utilitiesReliable: true,
      lat: 0.3476,
      lng: 32.5825,
      videoUrl: "",
      registrationFeePaid: true,
      registrationPaymentDetails: {
        method: paymentMethod,
        provider: paymentMethod === 'MOBILE_MONEY' ? momoProvider : undefined,
        phoneNumber: paymentMethod === 'MOBILE_MONEY' ? momoPhoneNumber : undefined,
        bankName: paymentMethod === 'BANK_TRANSFER' ? bankName : undefined,
        accountNumber: paymentMethod === 'BANK_TRANSFER' ? bankAccountNumber : undefined,
        routingCode: paymentMethod === 'BANK_TRANSFER' ? bankSortCode : undefined,
        amount: 180000,
        transactionId: txId,
        paidAt: new Date().toISOString()
      }
    };

    setProperties([newProp, ...properties]);
    setSelectedProperty(newProp);
    
    // Automatically swith current logged-in seller to the newly registered one
    setSelectedSeller(dynamicLandlordId);

    // Reset wizard fields
    setShowAddPropertyModal(false);
    setRegStep('PRE_REG');
    setNewSellerName('');
    setNewSellerEmail('');
    setNewPropTitle('');
    setNewPropAddress('');
    setNewPropDesc('');
    setNewPropImg('');
    setMomoPhoneNumber('');
    setMomoRefCode('');
    setBankAccountNumber('');
    setBankSortCode('');
    setUserEnteredVerificationCode('');
    setGeneratedVerificationCode('');

    triggerNotification(`Property "${newProp.title}" registered & secure database access saved under your isolated Seller ID: ${dynamicLandlordId}!`, "success");
  };

  // Tenant submits legal tenancy offer / inquiry
  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProperty) return;

    setSubmittingInquiry(true);

    setTimeout(() => {
      const newInq: Inquiry = {
        id: `inq-${Date.now()}`,
        propertyId: selectedProperty.id,
        tenantName: tenantName || "Prospective Tenant",
        tenantEmail: tenantEmail || "tenant@securemail.com",
        message: inquiryMsg || "I am submitting this security-deposit-backed interest. I confirm compliance certificates checked.",
        proposedMoveInDate: moveInDate,
        proposedTermMonths: Number(termMonths),
        proposedRent: Number(proposedRent),
        status: "PENDING",
        contractText: null,
        tenantSigned: false,
        landlordSigned: false,
        escrowDeposited: false,
        escrowStatus: "AWAITING_DEPOSIT"
      };

      setInquiries([newInq, ...inquiries]);
      setSubmittingInquiry(false);
      setShowInquiryForm(false);
      triggerNotification(`Rental inquiry formally filed! Landlord has been notified. Neutral Escrow state updated to AWAITING_DEPOSIT.`, "success");
    }, 1000);
  };

  // Saved Favorites Toggle Handler
  const toggleFavorite = (propertyId: string) => {
    let nextFavorites = [...favorites];
    if (favorites.includes(propertyId)) {
      nextFavorites = nextFavorites.filter(id => id !== propertyId);
      triggerNotification("Removed from Saved Favorites.", "info");
    } else {
      nextFavorites.push(propertyId);
      triggerNotification("Successfully Saved to Favorites!", "success");
    }
    setFavorites(nextFavorites);
    localStorage.setItem('trustbroker_favorites_v1', JSON.stringify(nextFavorites));
  };

  // Book Customer Viewing Appointment Handler
  const handleBookViewingAppointment = (propertyId: string, date: string, time: string) => {
    const prop = properties.find(p => p.id === propertyId);
    if (!prop) return;

    const newBooking = {
      id: `booking-${Date.now()}`,
      propertyId,
      title: prop.title,
      date,
      time,
      status: "APPROVED_BY_BROKER"
    };

    setBookedAppointments([newBooking, ...bookedAppointments]);
    triggerNotification(`📅 viewing scheduled successfully for ${date} at ${time}! Safe meeting coordinates will correspond to recipients number.`, "success");
  };

  // AI Voice Recognition & Transcription Search Parameters Parser
  const handleVoiceSearch = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      const text = prompt("🎙️ Voice search simulator (Web Speech disabled in browser):\nDescribe what Kampala property you want to find (e.g., 'Looking for a 3 bedroom duplex in Kololo under 5 million'):");
      if (text) {
        processParsedVoiceQuery(text);
      }
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setIsRecordingSpeech(true);
    setVoiceStatus("Listening... Speak your Kampala search criteria now!");
    triggerNotification("🎙️ Listening to your voice query...", "info");

    recognition.onresult = (event: any) => {
      const speechToText = event.results[0][0].transcript;
      setVoiceStatus(`Heard: "${speechToText}"`);
      triggerNotification(`Voice heard: "${speechToText}"`, "success");
      processParsedVoiceQuery(speechToText);
    };

    recognition.onerror = (err: any) => {
      console.error("Speech recognition error:", err);
      setIsRecordingSpeech(false);
      setVoiceStatus("Failed to record. Please type your search query.");
      triggerNotification("Could not record audio.", "warn");
    };

    recognition.onend = () => {
      setIsRecordingSpeech(false);
    };

    recognition.start();
  };

  const processParsedVoiceQuery = async (queryText: string) => {
    setVoiceStatus("Analyzing search query with Gemini AI...");
    try {
      const res = await fetch("/api/voice/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: queryText })
      });
      const data = await res.json();
      
      if (data.location) {
        setSelectedLocation(data.location);
      }
      if (data.maxPrice) {
        setMaxRent(data.maxPrice);
      }
      if (data.bedrooms !== undefined && data.bedrooms !== null && data.bedrooms > 0) {
        setMinBedrooms(data.bedrooms);
      }
      if (data.type) {
        const norm = data.type.charAt(0).toUpperCase() + data.type.slice(1).toLowerCase();
        setSelectedType(norm);
      }
      if (data.furnished !== null && data.furnished !== undefined) {
        setSelectedFurnished(data.furnished ? 'Yes' : 'No');
      }
      if (data.cctvNeeded) {
        setSecurityRequired(true);
      }
      if (data.wifiNeeded) {
        setWifiRequired(true);
      }
      
      setTenantSearch(queryText);
      setVoiceStatus("");
      triggerNotification("🎯 Search parameters updated using AI!", "success");
    } catch (err) {
      console.error("Failed parsing query text:", err);
      setVoiceStatus("");
      triggerNotification("Offline: Search query set as text keyword.", "info");
      setTenantSearch(queryText);
    }
  };

  // AI Chatbot Assistant message sender
  const handleSendChatMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!userChatInput.trim()) return;

    const userMsgText = userChatInput;
    setUserChatInput('');
    setChatbotMessages(prev => [...prev, { role: 'user', content: userMsgText }]);
    setIsChatbotTyping(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMsgText, properties })
      });
      const data = await res.json();
      setChatbotMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
    } catch (err) {
      console.error("Chat message delivery failed:", err);
      setChatbotMessages(prev => [...prev, { role: 'assistant', content: "Mwebale nnyo! I had a connection hiccup with our remote neural cluster. Ask me something regarding Ntinda, Kololo, or Najjera!" }]);
    } finally {
      setIsChatbotTyping(false);
    }
  };

  // AI Generation of Tenancy Lease Agreement contract
  const handleGenerateContract = async (inqId: string) => {
    const inq = inquiries.find(i => i.id === inqId);
    if (!inq) return;

    const prop = properties.find(p => p.id === inq.propertyId);
    if (!prop) return;

    setGeneratingLeaseId(inqId);
    triggerNotification("TrustBroker AI drafting legal agreement based on validated certificates & terms...", "info");

    try {
      const response = await fetch('/api/contract/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ property: prop, inquiry: inq })
      });

      if (!response.ok) {
        throw new Error("Failed to contact contract generator.");
      }

      const result = await response.json();

      setInquiries(prev => prev.map(i => {
        if (i.id === inqId) {
          return {
            ...i,
            status: 'CONTRACT_DRAFTED',
            contractText: result.contractText
          };
        }
        return i;
      }));

      setViewingLeaseInqId(inqId);
      triggerNotification("Smart contract lease drafted! Document is ready for digital signature.", "success");
    } catch (err) {
      console.error(err);
      triggerNotification("Failed to generate contract. Please check API connection.", "warn");
    } finally {
      setGeneratingLeaseId(null);
    }
  };

  // Digital Contract Sign Actions
  const handleSignContract = (inqId: string, role: 'landlord' | 'tenant') => {
    setInquiries(prev => prev.map(i => {
      if (i.id === inqId) {
        const nextInq = { ...i };
        if (role === 'landlord') nextInq.landlordSigned = true;
        if (role === 'tenant') nextInq.tenantSigned = true;

        if (nextInq.landlordSigned && nextInq.tenantSigned) {
          nextInq.status = 'CONTRACT_SIGNED';
          // If contract is signed and escrow deposited, broker marks as COMPLETED
          if (nextInq.escrowDeposited) {
            nextInq.status = 'COMPLETED';
          }
        }
        return nextInq;
      }
      return i;
    }));
    triggerNotification(`Successfully signed digital lease as ${role.toUpperCase()}!`, "success");
  };

  // Simulated Escrow Funding (Directed to 0758010116)
  const handleDepositEscrow = (inqId: string) => {
    const inq = inquiries.find(i => i.id === inqId);
    const prop = properties.find(p => p.id === inq?.propertyId);
    if (!inq || !prop) return;

    setMomoAmount(prop.deposit);
    setMomoPurpose(`1-Month Deposit Escrow lock for property "${prop.title}" (${prop.locationName})`);
    
    // Create direct callback state payload
    setMomoOnSuccessCallback(() => {
      return (payerNumber: string, providerName: string) => {
        setInquiries(prev => prev.map(i => {
          if (i.id === inqId) {
            const nextInq = {
              ...i,
              escrowDeposited: true,
              escrowStatus: 'HELD_IN_ESCROW' as const
            };
            if (nextInq.landlordSigned && nextInq.tenantSigned) {
              nextInq.status = 'COMPLETED';
            }
            return nextInq;
          }
          return i;
        }));
        triggerNotification(`Escrow security deposit cleared! Received via ${providerName} from payer ${payerNumber} to agent clearing destination 0758010116.`, "success");
      };
    });
    setShowMoMoModal(true);
  };

  const triggerQuickPay = (amount?: number, label?: string) => {
    setMomoAmount(amount || 180000);
    setMomoPurpose(label || "Direct TrustBroker Clearing Deposit");
    setMomoOnSuccessCallback(() => {
      return (payerNum: string, providerName: string) => {
        triggerNotification(`Secure Sandbox Clearance successfully logged for ${payerNum} via ${providerName} to 0758010116! Thank you for using TrustBroker.`, "success");
      };
    });
    setShowMoMoModal(true);
  };

  const verifyEscrowRefund = (inqId: string) => {
    setInquiries(prev => prev.map(i => {
      if (i.id === inqId) {
        return {
          ...i,
          status: 'REJECTED',
          escrowStatus: 'REFUNDED'
        };
      }
      return i;
    }));
    triggerNotification("Inquiry declined. Escrow refund triggered instantly. Tenant refunded standard deposit.", "info");
  };

  const handleUpdateInqStatus = (inqId: string, nextStatus: Inquiry['status']) => {
    setInquiries(prev => prev.map(i => {
      if (i.id === inqId) {
        return { ...i, status: nextStatus };
      }
      return i;
    }));
    triggerNotification(`Inquiry status updated to ${nextStatus}.`, "success");
  };

  // Filter properties with competitor insulation and advanced Kampala filters
  const filteredProperties = properties.filter(prop => {
    // If a seller is logged in, hide all competitor properties in both customer and seller views
    if (selectedSeller !== 'customer' && prop.landlordId !== selectedSeller) {
      return false;
    }

    const matchesSearch = tenantSearch === '' || 
                          prop.title.toLowerCase().includes(tenantSearch.toLowerCase()) || 
                          prop.address.toLowerCase().includes(tenantSearch.toLowerCase()) ||
                          prop.description.toLowerCase().includes(tenantSearch.toLowerCase()) ||
                          (prop.locationName && prop.locationName.toLowerCase().includes(tenantSearch.toLowerCase()));
                          
    const matchesType = selectedType === 'All' || prop.type === selectedType;
    
    // Rent or purchase prices
    const matchesRent = prop.rent <= maxRent;
    
    // Bedrooms minimum criteria (Land/Office can have 0)
    const matchesBed = prop.bedrooms >= minBedrooms;
    
    // Trust score criteria
    const matchesCompliance = prop.complianceScore >= minCompliance;

    // Kampala neighborhood matching
    const matchesLocation = selectedLocation === 'All' || prop.locationName === selectedLocation;

    // Furnished criteria
    const matchesFurnished = selectedFurnished === 'All' || 
                             (selectedFurnished === 'Yes' && prop.furnished === true) || 
                             (selectedFurnished === 'No' && prop.furnished === false);

    // Modern amenities checks
    const matchesParking = !parkingRequired || prop.parkingAvailable === true;
    const matchesSecurity = !securityRequired || prop.securityCctv === true;
    const matchesWifi = !wifiRequired || prop.wifiAvailable === true;
    const matchesUtilities = !utilitiesRequired || prop.utilitiesReliable === true;

    return matchesSearch && matchesType && matchesRent && matchesBed && matchesCompliance && 
           matchesLocation && matchesFurnished && matchesParking && matchesSecurity && matchesWifi && matchesUtilities;
  });

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans selection:bg-indigo-500 selection:text-white pb-16 antialiased">
      
      {/* Platform Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col lg:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-600 text-white rounded-xl shadow-lg shadow-indigo-600/10">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-extrabold text-slate-900 tracking-tight font-sans">TrustBroker Real Estate</h1>
                <span className="text-[10px] uppercase tracking-widest font-bold font-mono bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full">
                  Compliance Layer Live
                </span>
              </div>
              <p className="text-xs text-slate-500">Uganda's verified residential platform linking certified sellers and customers</p>
            </div>
          </div>

          {/* Persona Switcher & Competitor Isolation Shield */}
          <div className="flex items-center flex-wrap gap-2.5 bg-slate-100 p-1.5 px-2.5 rounded-2xl border border-slate-200/80 shadow-inner">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-705">
              <span className="relative flex h-2 w-2">
                <span className={`relative inline-flex rounded-full h-2 w-2 ${currentUser ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
              </span>
              <span className="text-[10px] tracking-wide text-slate-550 font-mono uppercase">
                {currentUser && currentUser.role === 'landlord' ? 'Shield: Active' : 'Shield: Public'}
              </span>
            </div>
            
            <div className="h-4 w-px bg-slate-200" />

            {currentUser ? (
              <div className="flex items-center gap-2.5">
                <div 
                  className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-extrabold text-white shadow-xs ${
                    currentUser.role === 'landlord' ? 'bg-indigo-600' : 'bg-emerald-600'
                  }`}
                >
                  {currentUser.name.charAt(0).toUpperCase()}
                </div>
                <div className="text-left hidden sm:block">
                  <div className="text-xs font-bold leading-none text-slate-900">{currentUser.name}</div>
                  <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                    {currentUser.role === 'landlord' ? 'Seller Account' : 'Tenant View'}
                  </div>
                </div>
                
                <button
                  onClick={() => {
                    setAuthMode('SIGN_IN');
                    setShowAuthModal(true);
                  }}
                  className="p-1 px-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-lg transition-colors text-[10px] font-bold"
                >
                  Switch
                </button>

                <button
                  onClick={handleLogOut}
                  className="p-1 px-2 bg-slate-50 hover:bg-rose-50 border border-red-100 text-red-600 hover:text-red-700 rounded-lg transition-colors text-[10px] font-bold"
                  title="Sign Out"
                >
                  Logout
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setAuthMode('SIGN_IN');
                  setShowAuthModal(true);
                }}
                className="flex items-center gap-1.5 p-1 px-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-all text-xs font-bold shadow-md shadow-indigo-600/10"
              >
                <Lock className="w-3.5 h-3.5" /> Sign In / Register
              </button>
            )}
          </div>

          {/* Quick Stats Header */}
          <div className="flex items-center gap-4 text-xs font-medium">
            <div className="bg-slate-50 border border-slate-100 px-3 py-1.5 rounded-lg flex items-center gap-2">
              <span className="text-pink-600 font-bold">🏠</span>
              <span className="text-slate-600">Total Stocks: <strong className="text-slate-900">{properties.length}</strong></span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 space-y-6">
        
        {/* Notification Alert Bar */}
        {notification && (
          <div className={`p-4 rounded-xl border flex items-start gap-3.5 shadow-xs transition-opacity duration-300 ${
            notification.type === 'success' 
            ? 'bg-emerald-50/90 border-emerald-200 text-emerald-800' 
            : notification.type === 'warn'
            ? 'bg-amber-50/90 border-amber-200/80 text-amber-800'
            : 'bg-indigo-50/90 border-indigo-200/80 text-indigo-900'
          }`}>
            {notification.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
            ) : notification.type === 'warn' ? (
              <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            ) : (
              <Info className="w-5 h-5 text-indigo-600 flex-shrink-0 mt-0.5" />
            )}
            <div className="text-sm leading-relaxed flex-1">
              {notification.message}
            </div>
            <button 
              onClick={() => setNotification(null)}
              className="text-slate-400 hover:text-slate-600 font-mono text-xs px-1.5 py-0.5 rounded-md hover:bg-black/5"
            >
              ✕
            </button>
          </div>
        )}

        {/* Action Role Toggles */}
        <div className="bg-white p-2 rounded-2xl shadow-xs border border-slate-200/80 flex flex-col lg:flex-row gap-2">
          <button
            id="tab-tenant"
            onClick={() => {
              setActiveTab('tenant');
              const url = new URL(window.location.href);
              url.searchParams.set('tab', 'tenant');
              window.history.replaceState({}, '', url.toString());
            }}
            className={`flex-1 py-3 px-4 rounded-xl font-semibold text-xs sm:text-sm transition-all flex items-center justify-center gap-2.5 ${
              activeTab === 'tenant' 
                ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/10' 
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Search className="w-4 h-4" />
            🔍 Tenant Portal: Browse Certified Rentals
          </button>
          
          <button
            id="tab-landlord"
            onClick={() => {
              setActiveTab('landlord');
              const url = new URL(window.location.href);
              url.searchParams.set('tab', 'landlord');
              window.history.replaceState({}, '', url.toString());
            }}
            className={`flex-1 py-3 px-4 rounded-xl font-semibold text-xs sm:text-sm transition-all flex items-center justify-center gap-2.5 ${
              activeTab === 'landlord' 
                ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/10' 
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <User className="w-4 h-4" />
            🔑 Landlord certified Hub: Run Audits
          </button>

          <button
            id="tab-admin"
            onClick={() => {
              setActiveTab('admin');
              const url = new URL(window.location.href);
              url.searchParams.set('tab', 'admin');
              window.history.replaceState({}, '', url.toString());
              triggerNotification("💼 Welcome to the Regulatory Admin Desk. Share this URL with partners for full auditing access.", "success");
            }}
            className={`flex-1 py-3 px-4 rounded-xl font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2.5 ${
              activeTab === 'admin' 
                ? 'bg-amber-500 text-slate-950 shadow-md' 
                : 'bg-amber-500/10 text-amber-950 border border-amber-500/20 hover:bg-amber-500/20'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-amber-700 font-black" />
            💼 Back-Office Admin Desk: Verify Deeds & Escrow
          </button>
        </div>

        {/* ==================== TENANT VIEW ==================== */}
        {activeTab === 'tenant' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Search Filters Column - Luxury Kampala Edition */}
            <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-200/85 shadow-md space-y-6 h-fit sticky top-28">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-widest flex items-center gap-2">
                  <Filter className="w-4 h-4 text-amber-500 animate-spin-slow" /> Advanced Filters
                </h3>
                <button 
                  onClick={() => {
                    setTenantSearch('');
                    setSelectedType('All');
                    setMaxRent(150000000);
                    setMinBedrooms(0);
                    setMinCompliance(0);
                    setSelectedLocation('All');
                    setSelectedFurnished('All');
                    setParkingRequired(false);
                    setSecurityRequired(false);
                    setWifiRequired(false);
                    setUtilitiesRequired(false);
                    triggerNotification("Filters restored to Kampala default baseline.", "info");
                  }}
                  className="text-xs text-indigo-600 font-bold hover:underline bg-indigo-50/70 px-2.5 py-1 rounded-lg transition-all"
                >
                  Reset All
                </button>
              </div>

              {/* Keyword & AI Voice Search Bar combined */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-extrabold text-slate-800 uppercase tracking-widest">Kampala Smart Search</label>
                  {isRecordingSpeech && (
                    <span className="text-[10px] text-rose-500 font-mono animate-pulse font-bold">● RECORDING</span>
                  )}
                </div>
                <div className="relative flex gap-2">
                  <div className="relative flex-1">
                    <input
                      id="search-input"
                      type="text"
                      placeholder="Search Ntinda, Najjera, Kololo..."
                      value={tenantSearch}
                      onChange={(e) => setTenantSearch(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all font-sans text-slate-800 font-medium"
                    />
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                  </div>
                  
                  {/* AI Voice Search Trigger Button */}
                  <button
                    type="button"
                    title="Search via Kampala AI Voice Assistant"
                    onClick={handleVoiceSearch}
                    className={`p-2.5 rounded-xl border flex items-center justify-center transition-all ${
                      isRecordingSpeech
                      ? 'bg-rose-500 border-rose-500 text-white animate-bounce'
                      : 'bg-indigo-50 border-indigo-100 hover:border-indigo-200 text-indigo-700 hover:bg-indigo-100/50'
                    }`}
                  >
                    <Mic className="w-4 h-4" />
                  </button>
                </div>
                {voiceStatus && (
                  <p className="text-[10px] text-indigo-600 font-semibold animate-pulse font-mono bg-indigo-50/50 px-2.5 py-1 rounded">
                    🎙️ {voiceStatus}
                  </p>
                )}
              </div>

              {/* Show Favorites Only Switcher */}
              <div className="flex items-center justify-between p-3 bg-amber-500/5 rounded-xl border border-amber-500/15">
                <div className="flex items-center gap-2">
                  <Heart className={`w-4 h-4 ${favorites.length > 0 ? 'text-rose-500 fill-rose-500 animate-pulse' : 'text-slate-400'}`} />
                  <div>
                    <span className="block text-xs font-extrabold text-slate-900">Saved Favorites</span>
                    <span className="block text-[10px] text-slate-500">{favorites.length} properties saved</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (favorites.length === 0) {
                      triggerNotification("You haven't saved any listings to your favorites yet. Click the heart icon on any card!", "warn");
                      return;
                    }
                    // Filter down by search to favorites only by loading their ids
                    setTenantSearch("");
                    setSelectedLocation('All');
                    setSelectedType('All');
                    triggerNotification("Showing only saved favorites list.", "success");
                  }}
                  className="text-xs text-indigo-600 hover:text-indigo-800 font-extrabold bg-white border border-slate-200 px-3 py-1.5 rounded-lg active:scale-95 transition-all shadow-2xs"
                >
                  View Saved List
                </button>
              </div>

              {/* Kampala Neighborhood Segmented Select */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">Kampala Location Sector</label>
                <select
                  value={selectedLocation}
                  onChange={(e) => setSelectedLocation(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all text-slate-800 font-semibold"
                >
                  <option value="All">📍 Anywhere inside Kampala</option>
                  <option value="Kololo">Kololo Hill (High Luxury)</option>
                  <option value="Ntinda">Ntinda Corridor (Urban Centers)</option>
                  <option value="Najjera">Najjera Enclave (Modern Villas)</option>
                  <option value="Kisaasi">Kisaasi Heights (Hostels & Homes)</option>
                  <option value="Muyenga">Muyenga (Bungalows & Offices)</option>
                  <option value="Naalya">Naalya Estates (Gated plots & land)</option>
                  <option value="Bukoto">Bukoto Heights (High-rises)</option>
                </select>
              </div>

              {/* Premises Style Category Buttons - Supporting Land, Hostel, Office classifications */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">Premises Classification</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {['All', 'Apartment', 'House', 'Hostel', 'Office', 'Land'].map(type => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => {
                        setSelectedType(type);
                        if (type === 'Land') {
                          setMaxRent(150000000); // Set high max scale for purchase price
                        }
                      }}
                      className={`px-2 py-2 text-xs rounded-lg font-medium border text-center transition-all ${
                        selectedType === type
                        ? 'border-indigo-600 bg-indigo-500/10 text-indigo-700 font-extrabold shadow-2xs'
                        : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-600'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {/* Furnished status buttons */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">Interior Fitting Status</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {['All', 'Yes', 'No'].map(fit => (
                    <button
                      key={fit}
                      type="button"
                      onClick={() => setSelectedFurnished(fit)}
                      className={`px-2.5 py-1.5 text-xs rounded-lg font-medium border text-center transition-all ${
                        selectedFurnished === fit
                        ? 'border-indigo-600 bg-indigo-50/50 text-indigo-700 font-extrabold'
                        : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-600'
                      }`}
                    >
                      {fit === 'All' ? 'Any Style' : fit === 'Yes' ? 'Furnished' : 'Unfurnished'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Minimum Bed count choices */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">Minimum Bedrooms (0 for Land)</label>
                <div className="grid grid-cols-4 gap-1.5">
                  {[0, 1, 2, 3].map(count => (
                    <button
                      key={count}
                      type="button"
                      onClick={() => setMinBedrooms(count)}
                      className={`px-2 py-1.5 text-xs rounded-lg font-medium border text-center transition-all ${
                        minBedrooms === count
                        ? 'border-indigo-600 bg-indigo-50/50 text-indigo-700 font-extrabold'
                        : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-600'
                      }`}
                    >
                      {count === 0 ? 'Any' : `${count}+`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Dynamic logarithmic price slider */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs text-slate-700 font-bold">
                  <span>Price Constraint Limit</span>
                  <span className="text-indigo-600 font-mono font-extrabold">{formatPrice(maxRent)}</span>
                </div>
                <input
                  id="rent-slider"
                  type="range"
                  min={500000}
                  max={150000000}
                  step={500000}
                  value={maxRent}
                  onChange={(e) => setMaxRent(Number(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer h-2 bg-slate-100 rounded-lg appearance-none"
                />
                <div className="flex justify-between text-[10px] text-slate-400 font-bold font-mono">
                  <span>500K UGX (Rent)</span>
                  <span>150M UGX (Sale)</span>
                </div>
              </div>

              {/* Compliance Trust Score slider */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <div className="flex justify-between text-xs text-slate-755 font-bold">
                  <span className="flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 animate-pulse" /> Minimum Legal rating
                  </span>
                  <span className="text-emerald-700 font-mono font-bold">{minCompliance}%</span>
                </div>
                <input
                  id="compliance-slider"
                  type="range"
                  min={0}
                  max={90}
                  step={10}
                  value={minCompliance}
                  onChange={(e) => setMinCompliance(Number(e.target.value))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
                <span className="text-[10px] text-slate-500 block leading-tight">Audits verified landlord absolute title stamps and electrical certificates.</span>
              </div>

              {/* Advanced Utilities & Amenities Checkbox Matrix */}
              <div className="space-y-2.5 pt-3 border-t border-slate-100">
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-widest">Amenities Verified (Kampala Standards)</label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-600 hover:text-slate-900">
                    <input
                      type="checkbox"
                      checked={securityRequired}
                      onChange={(e) => setSecurityRequired(e.target.checked)}
                      className="accent-indigo-600 rounded"
                    />
                    <span>CCTV & Security</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-600 hover:text-slate-900">
                    <input
                      type="checkbox"
                      checked={wifiRequired}
                      onChange={(e) => setWifiRequired(e.target.checked)}
                      className="accent-indigo-600 rounded"
                    />
                    <span>High-Speed WiFi</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-600 hover:text-slate-900">
                    <input
                      type="checkbox"
                      checked={parkingRequired}
                      onChange={(e) => setParkingRequired(e.target.checked)}
                      className="accent-indigo-600 rounded"
                    />
                    <span>Private Parking</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-600 hover:text-slate-900">
                    <input
                      type="checkbox"
                      checked={utilitiesRequired}
                      onChange={(e) => setUtilitiesRequired(e.target.checked)}
                      className="accent-indigo-600 rounded"
                    />
                    <span>NWSC/Umeme OK</span>
                  </label>
                </div>
              </div>

              {/* Smart AI Matchmaker trigger widget */}
              <div className="p-4 bg-slate-900 text-white rounded-xl border border-slate-800 space-y-3.5 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 bg-amber-500/5 rounded-full blur-xl pointer-events-none"></div>
                <div className="flex items-center gap-2">
                  <div className="p-1 bg-amber-500 text-slate-950 rounded-lg">
                    <Sparkles className="w-4 h-4 animate-bounce" />
                  </div>
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-widest text-amber-400">Kampala AI Advisor</h4>
                    <p className="text-[10px] text-slate-400">Generate budget recommendations</p>
                  </div>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400">Preferred Location</label>
                    <select
                      value={smartPrefferedLocation}
                      onChange={(e) => setSmartPrefferedLocation(e.target.value)}
                      className="w-full bg-slate-800 text-white px-2 py-1.5 rounded border border-slate-750 font-semibold focus:outline-none focus:ring-1 focus:ring-amber-500 mt-1"
                    >
                      <option value="Ntinda">Ntinda</option>
                      <option value="Kololo">Kololo</option>
                      <option value="Najjera">Najjera</option>
                      <option value="Muyenga">Muyenga</option>
                      <option value="Kisaasi">Kisaasi</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400">Maximum Budget (UGX)</label>
                    <input
                      type="number"
                      value={smartBudgetLimit}
                      onChange={(e) => setSmartBudgetLimit(Number(e.target.value))}
                      className="w-full bg-slate-800 text-white px-2 py-1.5 rounded border border-slate-750 font-mono focus:outline-none focus:ring-1 focus:ring-amber-500 mt-1"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      // Apply these parameters in real-time instantly
                      setSelectedLocation(smartPrefferedLocation);
                      setMaxRent(smartBudgetLimit);
                      triggerNotification(`🎯 Applied AI Recommended filters: ${smartPrefferedLocation} up to ${smartBudgetLimit.toLocaleString()} UGX! Check out matched residences!`, "success");
                    }}
                    className="w-full py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-sans font-black uppercase tracking-widest text-[10px] rounded-lg transition-all flex items-center justify-center gap-1 shadow-md shadow-amber-500/10 active:scale-95"
                  >
                    Recommend Best Match
                  </button>
                </div>
              </div>
            </div>

            {/* Properties List and Focused Detail Column */}
            <div className="lg:col-span-8 space-y-6">

              {/* 🗺️ TrustBroker Kampala Interactive Sector Map */}
              <div className="bg-slate-900 border border-slate-800 text-white rounded-2xl p-5 relative overflow-hidden shadow-xl">
                <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl pointer-events-none"></div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Map className="w-5 h-5 text-amber-500" />
                    <div>
                      <h4 className="text-sm font-extrabold uppercase tracking-widest text-amber-100 font-sans">
                        Kampala Sector Map
                      </h4>
                      <p className="text-[10px] text-slate-450 font-medium">Click neighborhood sector pins to filter listings instantly</p>
                    </div>
                  </div>
                  <span className="text-[10px] bg-indigo-500/20 text-indigo-300 font-mono font-bold px-2 py-0.5 rounded-lg border border-indigo-500/10 uppercase">
                    Map Integrator Active
                  </span>
                </div>

                {/* Simulated Geographic Sector layout using detailed premium SVG Vectors */}
                <div className="relative bg-slate-950/80 rounded-xl border border-slate-800/80 h-44 overflow-hidden flex items-center justify-center">
                  <div className="absolute inset-0 bg-radial-grid opacity-15 pointer-events-none"></div>
                  
                  {/* Decorative Nile-fed Kampala Wetland lines to look authentic */}
                  <svg className="absolute inset-0 w-full h-full text-indigo-500/10" fill="none" viewBox="0 0 500 200">
                    <path d="M-20,105 C110,130 180,60 310,140 C410,190 440,110 520,130" stroke="currentColor" strokeWidth="2.5" />
                    <path d="M-20,110 C110,135 185,65 310,145 M120,40 C170,100 200,10 290,60" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
                  </svg>

                  {/* Render sectors as styled pins */}
                  {[
                    { name: 'Kololo', x: '50%', y: '45%', desc: 'Kololo Hill (High Luxury)', color: 'border-cyan-400 bg-cyan-950 text-cyan-200' },
                    { name: 'Ntinda', x: '72%', y: '35%', desc: 'Ntinda Central (Urban Life)', color: 'border-emerald-400 bg-emerald-950 text-emerald-200' },
                    { name: 'Najjera', x: '82%', y: '20%', desc: 'Najjera (Modern Duplexes)', color: 'border-orange-400 bg-orange-950 text-orange-200' },
                    { name: 'Kisaasi', x: '42%', y: '24%', desc: 'Kisaasi Heights', color: 'border-amber-400 bg-amber-950 text-amber-200' },
                    { name: 'Muyenga', x: '55%', y: '80%', desc: 'Muyenga Bungalows', color: 'border-blue-400 bg-blue-950 text-blue-200' },
                    { name: 'Naalya', x: '90%', y: '48%', desc: 'Naalya Gated Estates', color: 'border-purple-400 bg-purple-950 text-purple-200' },
                    { name: 'Bukoto', x: '58%', y: '30%', desc: 'Bukoto high-rises', color: 'border-rose-400 bg-rose-950 text-rose-200' }
                  ].map(sec => {
                    const matchedCount = filteredProperties.filter(p => p.locationName === sec.name).length;
                    const isActive = selectedLocation === sec.name;
                    return (
                      <button
                        type="button"
                        key={sec.name}
                        onClick={() => {
                          setSelectedLocation(sec.name);
                          triggerNotification(`📍 Location set to: ${sec.name}! Filtering matched items.`, "success");
                        }}
                        style={{ left: sec.x, top: sec.y }}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 px-2 py-1 rounded-lg border text-[9px] font-bold transition-all flex items-center gap-1 hover:scale-110 active:scale-95 shadow-md shadow-black/40 z-10 ${
                          isActive
                          ? 'border-amber-500 bg-amber-500 text-slate-950 ring-2 ring-white/20 scale-105'
                          : sec.color
                        }`}
                      >
                        <MapPin className="w-2.5 h-2.5" />
                        <span>{sec.name}</span>
                        <span className={`px-1 py-0.2 rounded text-[8px] font-mono ${isActive ? 'bg-slate-900/30' : 'bg-white/10'}`}>
                          {matchedCount}
                        </span>
                      </button>
                    );
                  })}

                  {/* Interactive compass layout & coordinates metadata overlay */}
                  <div className="absolute bottom-2.5 left-3 text-[9px] font-mono text-slate-500 space-y-0.5 bg-slate-950/50 p-1.5 rounded-lg border border-slate-900">
                    <p>Kampala Center: 0.3476° N, 32.5825° E</p>
                    <p>Altitude: 1,190m above sea level</p>
                  </div>
                </div>
              </div>
              
              {/* Count and Filter Stats overview */}
              <div className="bg-slate-100 p-4 rounded-xl flex items-center justify-between text-xs text-slate-700 border border-slate-200/50">
                <span>Displaying <strong>{filteredProperties.length}</strong> matching premium residences</span>
                <span className="text-slate-500">Filtered results are sorted by Verified Platform Trust Rating</span>
              </div>

              {/* Loop Properties */}
              {filteredProperties.length === 0 ? (
                <div className="bg-white p-12 text-center rounded-2xl border border-slate-200 flex flex-col items-center justify-center space-y-3">
                  <ShieldAlert className="w-12 h-12 text-slate-300" />
                  <p className="text-slate-700 font-semibold">No Rent matches your current safety constraints.</p>
                  <p className="text-xs text-slate-500 max-w-sm">Try dropping the minimum Trust rating filter on the left menu, or increase maximum Rent limits.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredProperties.map(prop => {
                    const isFocused = selectedProperty?.id === prop.id;
                    const ratingColor = 
                      prop.complianceLevel === 'Platinum' ? 'bg-indigo-600 text-white' :
                      prop.complianceLevel === 'Gold' ? 'bg-amber-500 text-slate-950' :
                      prop.complianceLevel === 'Silver' ? 'bg-slate-300 text-slate-900' :
                      prop.complianceLevel === 'Bronze' ? 'bg-orange-300 text-orange-950' :
                      'bg-slate-200 text-slate-600';

                    return (
                      <div 
                        key={prop.id}
                        id={`property-card-${prop.id}`}
                        onClick={() => {
                          setSelectedProperty(prop);
                          setShowInquiryForm(false);
                          setProposedRent(prop.rent);
                        }}
                        className={`bg-white rounded-2xl overflow-hidden border transition-all duration-300 cursor-pointer text-left relative flex flex-col justify-between ${
                          isFocused 
                            ? 'border-indigo-600 ring-4 ring-indigo-500/10 scale-[1.01]' 
                            : 'border-slate-200 hover:border-slate-300 shadow-xs'
                        }`}
                      >
                        {/* Img Overlay Badges */}
                        <div className="relative h-44 overflow-hidden">
                          <img 
                            src={prop.images[0]} 
                            alt={prop.title}
                            className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                          />
                          <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-md px-3 py-1 rounded-lg text-xs font-extrabold text-white">
                            {formatPrice(prop.rent)} <span className="text-[10px] text-slate-300 font-normal">/ mo</span>
                          </div>
                          
                          <div className={`absolute top-3 right-3 px-2.5 py-1 rounded-lg text-[10px] font-extrabold tracking-wide uppercase flex items-center gap-1 ${ratingColor}`}>
                            <ShieldCheck className="w-3 h-3" />
                            {prop.complianceLevel === 'None' ? 'Not Audited' : `${prop.complianceLevel} Verified`}
                          </div>

                          {/* Heart Icon to toggle Favorite Status */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleFavorite(prop.id);
                            }}
                            className="absolute bottom-3 left-3 bg-slate-950/80 hover:bg-slate-900 border border-slate-700/40 p-2 rounded-full text-white transition-all shadow-md z-10 hover:scale-110 active:scale-95"
                            title="Save listing to favorites"
                          >
                            <Heart className={`w-3.5 h-3.5 ${favorites.includes(prop.id) ? 'text-rose-500 fill-rose-500 animate-pulse' : 'text-slate-300'}`} />
                          </button>

                          {prop.complianceScore > 0 && (
                            <div className="absolute bottom-3 right-3 bg-emerald-950/90 text-emerald-450 border border-emerald-500/30 px-2 py-0.5 rounded-md font-mono text-[10px] font-bold">
                              Score: {prop.complianceScore}%
                            </div>
                          )}
                        </div>

                        {/* Text description */}
                        <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                          <div>
                            <div className="flex items-center gap-1.5 text-slate-500 text-[11px] font-bold tracking-widest uppercase">
                              <span>{prop.type}</span>
                              <span>•</span>
                              <span>{prop.bedrooms} Bed</span>
                              <span>•</span>
                              <span>{prop.bathrooms} Bath</span>
                            </div>

                            <h4 className="text-base font-bold text-slate-900 font-sans tracking-tight mt-1 line-clamp-1">{prop.title}</h4>
                            <div className="flex items-center gap-1 text-xs text-slate-500 mt-1">
                              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span className="truncate">{prop.address}</span>
                            </div>

                            {/* Verified Kampala Amenity Badges in Property Card */}
                            <div className="flex flex-wrap gap-1 mt-2 pt-1.5 border-t border-dashed border-slate-100">
                              {prop.furnished === 'Yes' || prop.furnished === true ? (
                                <span className="text-[9px] bg-amber-500/10 text-amber-800 px-1.5 py-0.5 rounded font-black">🛋️ Furnished</span>
                              ) : (
                                <span className="text-[9px] bg-slate-50 text-slate-500 px-1.5 py-0.5 rounded">Unfurnished</span>
                              )}
                              {prop.wifiAvailable && (
                                <span className="text-[9px] bg-blue-500/10 text-blue-800 px-1.5 py-0.5 rounded font-bold">📡 WiFi</span>
                              )}
                              {prop.securityCctv && (
                                <span className="text-[9px] bg-emerald-500/10 text-emerald-800 px-1.5 py-0.5 rounded font-bold">📹 CCTV</span>
                              )}
                              {prop.parkingAvailable && (
                                <span className="text-[9px] bg-indigo-500/10 text-indigo-800 px-1.5 py-0.5 rounded font-bold">🅿️ Parking</span>
                              )}
                            </div>
                          </div>

                          <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px]">
                            <div className="text-slate-500 flex items-center gap-1">
                              <span className="font-semibold text-slate-800">{prop.landlordName}</span>
                              <span className="text-[10px] bg-slate-100 px-1.5 py-0.5 rounded text-slate-500 uppercase font-mono">Owner</span>
                            </div>
                            <span className="text-indigo-600 font-bold group hover:underline flex items-center gap-0.5">
                              Audit Breakdown <ArrowRight className="w-3.5 h-3.5 inline translate-y-[-0.5px]" />
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* FOCUSED PROPERTY DETAIL PREVIEW WITH DOCUMENTS COMPLIANCE BREAKDOWN */}
              {selectedProperty && (
                <div id="focused-property-container" className="bg-white rounded-2xl border border-indigo-100 shadow-md p-6 space-y-6">
                  
                  {/* Detailed Title */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="bg-indigo-50 text-indigo-700 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md font-mono">
                          {selectedProperty.type} REF: #{selectedProperty.id}
                        </span>
                        {selectedProperty.verifiedDate ? (
                          <span className="text-[10px] text-slate-400">Verified date: {selectedProperty.verifiedDate}</span>
                        ) : (
                          <span className="text-[10px] text-rose-500 font-semibold bg-rose-50 px-1.5 py-0.5 rounded">Not yet compliant</span>
                        )}
                      </div>
                      <h3 className="text-xl font-extrabold text-slate-900 tracking-tight mt-1">{selectedProperty.title}</h3>
                      <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" /> {selectedProperty.address}
                      </p>
                    </div>

                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100/80 flex items-center gap-3">
                      <div className="text-right">
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Trust Score</p>
                        <p className="text-lg font-black text-slate-900">{selectedProperty.complianceScore}/100</p>
                      </div>
                      <div className={`p-2.5 rounded-xl ${
                        selectedProperty.complianceScore >= 90 ? 'bg-indigo-100 text-indigo-700' :
                        selectedProperty.complianceScore >= 75 ? 'bg-amber-100 text-amber-700' :
                        selectedProperty.complianceScore >= 50 ? 'bg-slate-100 text-slate-700' :
                        'bg-rose-100 text-rose-700'
                      }`}>
                        <ShieldCheck className="w-6 h-6" />
                      </div>
                    </div>
                  </div>

                  {/* Highlights Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-slate-50/75 p-3.5 rounded-xl border border-slate-100">
                    <div className="p-2">
                      <span className="block text-[10px] uppercase tracking-wider font-semibold text-slate-400">Monthly Rent</span>
                      <span className="text-sm font-bold text-indigo-600">{formatPrice(selectedProperty.rent)}</span>
                    </div>
                    <div className="p-2">
                      <span className="block text-[10px] uppercase tracking-wider font-semibold text-slate-400">Security Deposit</span>
                      <span className="text-sm font-bold text-slate-800">{formatPrice(selectedProperty.deposit)}</span>
                    </div>
                    <div className="p-2">
                      <span className="block text-[10px] uppercase tracking-wider font-semibold text-slate-400">Bedrooms Count</span>
                      <span className="text-sm font-bold text-slate-800">{selectedProperty.bedrooms} Double Beds</span>
                    </div>
                    <div className="p-2">
                      <span className="block text-[10px] uppercase tracking-wider font-semibold text-slate-400">Bathrooms</span>
                      <span className="text-sm font-bold text-slate-800">{selectedProperty.bathrooms} Baths</span>
                    </div>
                  </div>

                  {/* Landlord verification badge info */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 bg-indigo-50/40 border border-indigo-100/50 rounded-xl gap-4">
                    <div className="space-y-1">
                      <span className="text-[10px] uppercase font-mono font-extrabold text-indigo-700 tracking-wider">Registered Landlord Profile</span>
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-sm">
                          {selectedProperty.landlordName.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900">{selectedProperty.landlordName}</p>
                          <span className="text-[10px] text-slate-500 bg-slate-100/80 px-1.5 py-0.5 rounded font-mono">
                            ID Certified (Passport approved on system)
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="text-xs text-slate-600 max-w-sm">
                      🔒 This Landlord's passport bio and title absolute have been pre-approved instantly via OCR extraction by TrustBroker AI.
                    </div>
                  </div>

                  {/* Description text */}
                  <div className="space-y-2 text-slate-700 text-sm leading-relaxed">
                    <h4 className="font-extrabold text-slate-800 font-sans">Broker Overview</h4>
                    <p>{selectedProperty.description}</p>
                  </div>

                  {/* BROKER LEGAL AND SAFETY COMPLIANCE CHECKLIST */}
                  <div className="space-y-4 pt-4 border-t border-slate-100">
                    <div className="flex items-center justify-between">
                      <h4 className="font-extrabold text-slate-900 font-sans flex items-center gap-2 text-sm uppercase tracking-wider">
                        <ShieldCheck className="w-4 h-4 text-emerald-600" /> Active Safety & Legal Audits Checked ({getDocsForProperty(selectedProperty.id).filter(d => d.status === 'APPROVED').length}/5 Complete)
                      </h4>
                      <span className="text-xs text-indigo-600 font-medium">Auto-renew tracked securely</span>
                    </div>

                    {/* Audit matrix checklist */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      
                      {/* Document Type: OWNERSHIP_DEED */}
                      <div className={`p-3.5 rounded-xl border flex gap-3 ${
                        getDocTypeStatus(selectedProperty.id, 'OWNERSHIP_DEED') === 'APPROVED' 
                          ? 'bg-emerald-50/40 border-emerald-200 text-emerald-900' 
                          : 'bg-slate-50 border-slate-200 text-slate-600'
                      }`}>
                        {getDocTypeStatus(selectedProperty.id, 'OWNERSHIP_DEED') === 'APPROVED' ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                        ) : (
                          <AlertTriangle className="w-5 h-5 text-slate-400 flex-shrink-0 mt-0.5" />
                        )}
                        <div className="text-xs flex-1 min-w-0">
                          <p className="font-bold text-slate-800">1. Land Registry Deed (Ownership)</p>
                          {getDocTypeStatus(selectedProperty.id, 'OWNERSHIP_DEED') === 'APPROVED' ? (
                            <div className="mt-1 space-y-1">
                              <span className="text-[10px] text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded font-mono">VERIFIED TITLE OK</span>
                              <p className="text-[11px] text-slate-500 mt-1 truncate">Stamp: {documents.find(d => d.propertyId === selectedProperty.id && d.type === 'OWNERSHIP_DEED')?.brokerStamp}</p>
                            </div>
                          ) : (
                            <p className="text-slate-500 mt-0.5 text-[11px]">Unverified or pending registry review. Potential score penalty active.</p>
                          )}
                        </div>
                      </div>

                      {/* Document Type: GAS_SAFETY_CP12 */}
                      <div className={`p-3.5 rounded-xl border flex gap-3 ${
                        getDocTypeStatus(selectedProperty.id, 'GAS_SAFETY_CP12') === 'APPROVED' 
                          ? 'bg-emerald-50/40 border-emerald-200' 
                          : getDocTypeStatus(selectedProperty.id, 'GAS_SAFETY_CP12') === 'REJECTED'
                          ? 'bg-rose-50 border-rose-200 text-rose-900'
                          : 'bg-slate-50 border-slate-200 text-slate-600'
                      }`}>
                        {getDocTypeStatus(selectedProperty.id, 'GAS_SAFETY_CP12') === 'APPROVED' ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                        ) : getDocTypeStatus(selectedProperty.id, 'GAS_SAFETY_CP12') === 'REJECTED' ? (
                          <XCircle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
                        ) : (
                          <AlertTriangle className="w-5 h-5 text-slate-400 flex-shrink-0 mt-0.5" />
                        )}
                        <div className="text-xs flex-1 min-w-0">
                          <p className="font-bold text-slate-800">2. Gas Safety CP12 Certificate</p>
                          {getDocTypeStatus(selectedProperty.id, 'GAS_SAFETY_CP12') === 'APPROVED' ? (
                            <div className="mt-1">
                              <span className="text-[10px] text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded font-mono">BOILER SAFE</span>
                              <p className="text-[11px] text-slate-500 mt-0.5">Expires: {documents.find(d => d.propertyId === selectedProperty.id && d.type === 'GAS_SAFETY_CP12')?.expiryDate}</p>
                            </div>
                          ) : getDocTypeStatus(selectedProperty.id, 'GAS_SAFETY_CP12') === 'REJECTED' ? (
                            <div className="mt-1">
                              <span className="text-[10px] text-rose-700 bg-rose-100 px-1.5 py-0.2 rounded font-mono">REJECTED / ACTION REQUIRED</span>
                              <p className="text-[11px] text-rose-600 mt-0.5">AI Flagged mismatch parameters on utility report.</p>
                            </div>
                          ) : (
                            <p className="text-slate-500 mt-0.5 text-[11px]">No gas inspection proof present. Annual check required.</p>
                          )}
                        </div>
                      </div>

                      {/* Document Type: ELECTRICAL_EICR */}
                      <div className={`p-3.5 rounded-xl border flex gap-3 ${
                        getDocTypeStatus(selectedProperty.id, 'ELECTRICAL_EICR') === 'APPROVED' 
                          ? 'bg-emerald-50/40 border-emerald-200 text-emerald-950' 
                          : 'bg-slate-50 border-slate-200 text-slate-600'
                      }`}>
                        {getDocTypeStatus(selectedProperty.id, 'ELECTRICAL_EICR') === 'APPROVED' ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                        ) : (
                          <AlertTriangle className="w-5 h-5 text-slate-400 flex-shrink-0 mt-0.5" />
                        )}
                        <div className="text-xs flex-1 min-w-0">
                          <p className="font-bold text-slate-800">3. Electrical wiring EICR Inspection</p>
                          {getDocTypeStatus(selectedProperty.id, 'ELECTRICAL_EICR') === 'APPROVED' ? (
                            <div className="mt-1">
                              <span className="text-[10px] text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded font-mono">BS 7671 COMPLIANT</span>
                              <p className="text-[11px] text-slate-500 mt-0.5">Expires: {documents.find(d => d.propertyId === selectedProperty.id && d.type === 'ELECTRICAL_EICR')?.expiryDate}</p>
                            </div>
                          ) : (
                            <p className="text-slate-500 mt-0.5 text-[11px]">Unverified. Mandatory 5-year landlord report check absent.</p>
                          )}
                        </div>
                      </div>

                      {/* Document Type: EPC REPORT */}
                      <div className={`p-3.5 rounded-xl border flex gap-3 ${
                        getDocTypeStatus(selectedProperty.id, 'ENERGY_PERFORMANCE_EPC') === 'APPROVED' 
                          ? 'bg-emerald-50/40 border-emerald-200' 
                          : 'bg-slate-50 border-slate-200 text-slate-600'
                      }`}>
                        {getDocTypeStatus(selectedProperty.id, 'ENERGY_PERFORMANCE_EPC') === 'APPROVED' ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                        ) : (
                          <AlertTriangle className="w-5 h-5 text-slate-400 flex-shrink-0 mt-0.5" />
                        )}
                        <div className="text-xs flex-1 min-w-0">
                          <p className="font-bold text-slate-800">4. Energy Performance EPC Validation</p>
                          {getDocTypeStatus(selectedProperty.id, 'ENERGY_PERFORMANCE_EPC') === 'APPROVED' ? (
                            <div className="mt-1">
                              <span className="text-[10px] text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded font-mono">RATING PASS</span>
                              <p className="text-[11px] text-slate-500 mt-0.5">Rating B certified (Excellent co2 footprint)</p>
                            </div>
                          ) : (
                            <p className="text-slate-500 mt-0.5 text-[11px]">Unverified. Required certificate showing CO2 emissions and heating status.</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* READABLE DOCUMENT TEXT EXPANDER - Tenant can investigate the deeds */}
                  <div className="space-y-3 pt-4 border-t border-slate-150">
                    <span className="text-xs font-extrabold text-slate-800 uppercase tracking-widest block font-sans">
                      📖 View Audited Cryptographic Scans & Deeds Archive
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {getDocsForProperty(selectedProperty.id).map(doc => (
                        <button
                          key={doc.id}
                          type="button"
                          onClick={() => {
                            triggerNotification(`Showing internal certified text for tracking reference: ${doc.title}. Stamp: ${doc.brokerStamp}`, "info");
                            alert(`📋 Certified text log from: ${doc.title}\n\nSCANNED PARSED TEXT:\n${doc.parsedContentSimulated}\n\nBROKER NOTES:\n${doc.reviewerNotes}`);
                          }}
                          className={`text-xs px-3 py-2 rounded-xl flex items-center gap-2 border font-medium transition-all ${
                            doc.status === 'APPROVED' 
                            ? 'bg-white hover:bg-emerald-50 text-emerald-800 border-emerald-200 hover:border-emerald-300' 
                            : 'bg-rose-50/50 hover:bg-rose-50 text-rose-800 border-rose-200'
                          }`}
                        >
                          <FileText className="w-4 h-4 text-emerald-600" />
                          <span className="truncate max-w-[140px]">{doc.title}</span>
                          <span className="text-[9px] bg-slate-900/10 px-1 py-0.2 rounded uppercase font-mono">{doc.status}</span>
                        </button>
                      ))}
                      {getDocsForProperty(selectedProperty.id).length === 0 && (
                        <span className="text-xs text-slate-500 bg-slate-100 px-3 py-2 rounded-xl block">This landlord hasn't registered individual unit safety logs here.</span>
                      )}
                    </div>
                  </div>

                  {/* 📞 DIRECT COMMUNICATIONS (WHATSAPP, PHONE, EMAIL) */}
                  <div className="pt-5 border-t border-slate-100 space-y-3">
                    <span className="text-xs font-extrabold text-slate-800 uppercase tracking-widest block font-sans">
                      📞 Direct Authorized Communication Channels
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {/* WhatsApp Connection */}
                      <a
                        href={`https://wa.me/256776085941?text=Hello%20TrustBroker%2C%20I%20am%20interested%20in%20viewing%20the%20Kampala%20listing%3A%20%22${encodeURIComponent(selectedProperty.title)}%22%20Ref%23%20${selectedProperty.id}.%20Please%20advise%20on%20physical%20location%20tour.`}
                        target="_blank"
                        rel="noreferrer"
                        className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-all shadow-sm shadow-emerald-600/10 active:scale-95 text-center"
                      >
                        <MessageSquare className="w-4 h-4" />
                        WhatsApp Agent
                      </a>

                      {/* Direct Phone Call Link */}
                      <button
                        type="button"
                        onClick={() => {
                          setMomoAmount(selectedProperty.deposit);
                          setMomoPurpose(`1-Month Deposit Escrow funding for property "${selectedProperty.title}"`);
                          setMomoOnSuccessCallback(() => {
                            return (payerNum: string, providerName: string) => {
                              triggerNotification(`Escrow Deposit of ${selectedProperty.deposit.toLocaleString()} UGX processed successfully via ${providerName} to 0758010116!`, "success");
                            };
                          });
                          setShowMoMoModal(true);
                        }}
                        className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-amber-400 border border-slate-800 font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-all active:scale-95 text-center cursor-pointer"
                      >
                        <Phone className="w-4 h-4 text-amber-500 animate-pulse" />
                        📱 MoMo Pay / Call: 0758010116
                      </button>

                      {/* Direct Email Integration */}
                      <a
                        href={`mailto:rent@trustbroker.co.ug?subject=Inquiry%20for%20TrustBroker%20Property%20${selectedProperty.id}&body=Hi%2C%20I%20have%20investigated%2520your%2520audited%2520regulatory%2520status%2520and%2520deed%2520credentials%2520for%2520%22${encodeURIComponent(selectedProperty.title)}%22.%20I%20wish%20to%20schedule%20an%20agent-guided%20tour.`}
                        className="px-4 py-2.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-150 font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-all active:scale-95 text-center"
                      >
                        <FileText className="w-4 h-4" />
                        Email Inquiry
                      </a>
                    </div>
                  </div>

                  {/* 📅 PHYSICAL VIEWING APPOINTMENT SCHEDULER WIDGET */}
                  <div className="pt-5 border-t border-slate-100 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-slate-800 uppercase tracking-widest flex items-center gap-1.5 font-sans">
                        <Calendar className="w-4 h-4 text-indigo-600" /> Book Property Viewing Slot
                      </span>
                      <span className="text-[10px] text-indigo-600 font-bold bg-indigo-50 px-2 py-0.5 rounded-full font-mono">
                        Broker Safe Coordinate Meeting
                      </span>
                    </div>

                    <div className="bg-slate-50 border border-slate-200/60 p-4 rounded-xl space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Select Tour Date</label>
                          <input
                            type="date"
                            value={bookingDate}
                            onChange={(e) => setBookingDate(e.target.value)}
                            required
                            className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-semibold cursor-pointer"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Select Arrival Time</label>
                          <select
                            value={bookingTime}
                            onChange={(e) => setBookingTime(e.target.value)}
                            className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-semibold cursor-pointer"
                          >
                            <option value="09:00 AM">09:00 AM (Morning Session)</option>
                            <option value="11:30 AM">11:30 AM (Midday Session)</option>
                            <option value="02:00 PM">02:00 PM (Afternoon Session)</option>
                            <option value="04:30 PM">04:30 PM (Evening Tour)</option>
                          </select>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (!bookingDate) {
                            triggerNotification("Please choose a valid scheduling date.", "warn");
                            return;
                          }
                          handleBookViewingAppointment(selectedProperty.id, bookingDate, bookingTime);
                        }}
                        className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs uppercase tracking-wider rounded-lg transition-all active:scale-95 shadow-xs shadow-indigo-600/10"
                      >
                        Schedule Authorized Viewing Tour
                      </button>
                    </div>

                    {/* Booked list render */}
                    {bookedAppointments.filter(b => b.propertyId === selectedProperty.id).length > 0 && (
                      <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3 flex items-center justify-between text-xs animate-fadeIn text-emerald-950 font-medium">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>
                            Viewing tour scheduled on <strong>{bookedAppointments.find(b => b.propertyId === selectedProperty.id)?.date}</strong> at <strong>{bookedAppointments.find(b => b.propertyId === selectedProperty.id)?.time}</strong>
                          </span>
                        </div>
                        <span className="text-[9px] bg-emerald-200/75 text-emerald-800 px-2 py-0.2 rounded font-black font-mono">CONFIRMED</span>
                      </div>
                    )}
                  </div>

                  {/* SECURE RENTAL LEASE APPLICATION BUTTON */}
                  <div className="pt-6 border-t border-slate-100 flex justify-between items-center bg-slate-50 -mx-6 -mb-6 p-6 rounded-b-2xl">
                    <div>
                      <p className="text-xs text-slate-500">Security deposit held via Independent Broker Escrow</p>
                      <span className="text-xs font-extrabold text-slate-800">TrustBroker Escrow Active</span>
                    </div>

                    <button
                      id="btn-apply-rental"
                      onClick={() => {
                        setShowInquiryForm(true);
                        setProposedRent(selectedProperty.rent);
                        setTenantName("Clive Jenkins");
                        setTenantEmail("clive.j@gmail.com");
                        setInquiryMsg(`Hi ${selectedProperty.landlordName}, I have carefully analyzed your property's verified ${selectedProperty.complianceLevel} compliance records on this platform. I am happy with the Mailo Land Title proofs, and would like to propose an immediate lease. I have pre-funded my digital escrow wallet with the required ${formatPrice(selectedProperty.deposit)} deposit.`);
                      }}
                      className="px-6 py-3 bg-indigo-600 text-white font-bold text-sm rounded-xl hover:bg-indigo-700 shadow-md shadow-indigo-600/15 flex items-center gap-2 transition-all"
                    >
                      <Sparkles className="w-4 h-4" />
                      Secure This Residence Now
                    </button>
                  </div>

                </div>
              )}

              {/* RENTAL INQUIRY SUBMISSION FORM MODAL-LIKE IN-LINE CONTAINER */}
              {showInquiryForm && selectedProperty && (
                <div id="inquiry-form-container" className="bg-slate-900 text-white rounded-3xl border border-slate-800 p-6 space-y-6 animate-fadeIn">
                  <div className="flex justify-between items-center border-b border-slate-800 pb-4">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-xl">
                        <MessageSquare className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-base font-extrabold font-sans">Propose Secure Tenancy</h4>
                        <p className="text-xs text-slate-400">Apply for {selectedProperty.title}</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => setShowInquiryForm(false)}
                      className="text-slate-500 hover:text-white font-mono text-sm uppercase font-bold"
                    >
                      ✕ Close
                    </button>
                  </div>

                  <form onSubmit={handleInquirySubmit} className="space-y-4">
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Your Full Legal Name</label>
                        <input
                          id="inquiring-name"
                          type="text"
                          required
                          value={tenantName}
                          onChange={(e) => setTenantName(e.target.value)}
                          placeholder="e.g. Jack Avery"
                          className="w-full px-3.5 py-2 text-sm bg-slate-800/80 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/45 focus:border-indigo-500 transition-all font-sans"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Tenant Email Address</label>
                        <input
                          id="inquiring-email"
                          type="email"
                          required
                          value={tenantEmail}
                          onChange={(e) => setTenantEmail(e.target.value)}
                          placeholder="e.g. jack@averydesign.com"
                          className="w-full px-3.5 py-2 text-sm bg-slate-800/80 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/45 focus:border-indigo-500 transition-all font-sans"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Proposed Rent (UGX / mo)</label>
                        <input
                          id="inquiring-rent"
                          type="number"
                          required
                          value={proposedRent}
                          onChange={(e) => setProposedRent(Number(e.target.value))}
                          className="w-full px-3.5 py-2 text-sm bg-slate-800/80 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/45 focus:border-indigo-500 transition-all font-sans"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Lease Duration (Months)</label>
                        <input
                          id="inquiring-term"
                          type="number"
                          required
                          value={termMonths}
                          onChange={(e) => setTermMonths(Number(e.target.value))}
                          className="w-full px-3.5 py-2 text-sm bg-slate-800/80 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/45 focus:border-indigo-500 transition-all font-sans"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Desired Move-in Date</label>
                        <input
                          id="inquiring-date"
                          type="date"
                          required
                          value={moveInDate}
                          onChange={(e) => setMoveInDate(e.target.value)}
                          className="w-full px-3.5 py-2 text-sm bg-slate-800/80 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/45 focus:border-indigo-500 transition-all font-sans"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-1.5">
                        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">Message to Landlord</label>
                        <span className="text-[10px] text-emerald-400 font-semibold font-mono">Compliance Checks Confirmed</span>
                      </div>
                      <textarea
                        id="inquiring-msg"
                        rows={3}
                        value={inquiryMsg}
                        onChange={(e) => setInquiryMsg(e.target.value)}
                        placeholder="Detail your profession and verification status..."
                        className="w-full p-4 text-xs bg-slate-800/80 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/45 focus:border-indigo-500 transition-all font-sans"
                      />
                    </div>

                    {/* Interactive Escrow Wallet Deposit Notice */}
                    <div className="p-4 bg-indigo-950/40 border border-indigo-500/30 rounded-2xl flex gap-3 text-xs text-indigo-200 leading-relaxed">
                      <Lock className="w-5 h-5 text-indigo-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-white block mb-0.5">Automated Escrow Secure Guarantee:</span>
                        <span>
                          Submit application now. Once accepted, you will fund the 1-month rent deposit of <strong>{formatPrice(selectedProperty.deposit)}</strong> into neutral escrow holding (directed to recipient number: <button type="button" onClick={() => triggerQuickPay(selectedProperty.deposit, `1-Month Deposit Escrow lock for property "${selectedProperty.title}"`)} className="hover:scale-[1.05] transition-all text-white font-mono bg-indigo-900 border border-indigo-500 px-1.5 py-0.5 rounded font-bold cursor-pointer text-[11px] inline-flex items-center gap-1">0758010116 ⚡ click to pay</button>). Funds are released exclusively upon checked move-in or Mutual Agreement default keys.
                        </span>
                      </div>
                    </div>

                    {/* Form submit buttons */}
                    <div className="flex items-center justify-end gap-3.5 pt-2">
                      <button
                        type="button"
                        onClick={() => setShowInquiryForm(false)}
                        className="px-4 py-2 bg-slate-805 text-slate-400 rounded-lg text-xs font-medium hover:text-white"
                      >
                        Cancel
                      </button>
                      <button
                        id="btn-submit-inquiry"
                        type="submit"
                        disabled={submittingInquiry}
                        className={`px-5 py-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg text-xs font-bold transition-all shadow-sm flex items-center gap-1 ${
                          isInquiryFormValid && !submittingInquiry 
                            ? 'animate-pulse ring-2 ring-indigo-450/45 shadow-md shadow-indigo-550/35 scale-[1.01]' 
                            : ''
                        }`}
                      >
                        {submittingInquiry ? 'Sending...' : 'File Application to Broker Queue'}
                      </button>
                    </div>

                  </form>
                </div>
              )}

              {/* SECURE ESCROW & TRANSACTIONS MEDIATOR MONITOR (Tenants and Landlords overview of money flow) */}
              <div id="escrow-registry-subsystem" className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg">
                      <Lock className="w-4 h-4" />
                    </div>
                    <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider font-sans">Neutral Secure Escrow Subsystem</h3>
                  </div>
                  <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-md font-mono font-bold">Safe Deposit Active</span>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  To eliminate rental fraud, tenants deposit their holding safety reserves directly with the neutral TrustBroker Escrow. The system securely locks the reserves until both parties digitally stamp the AI-generated lease contract.
                </p>

                {/* Direct recipient notice block */}
                <div className="p-3.5 bg-indigo-50 border border-indigo-150 rounded-xl flex items-start gap-2.5 text-xs leading-relaxed">
                  <span className="text-base">📢</span>
                  <div>
                    <span className="font-bold text-indigo-950 block">Direct Payment Instructions</span>
                    <p className="text-indigo-800">
                      All platform listing clearance fees and escrow tenancy deposit transactions must be directed to the designated recipient mobile money number: <button type="button" onClick={() => triggerQuickPay(180000, "TrustBroker Platform Clearance Fee")} className="hover:scale-[1.05] transition-all font-mono text-indigo-900 bg-white px-2 py-0.5 rounded border border-indigo-300 font-extrabold cursor-pointer inline-flex items-center gap-1 shadow-xs">0758010116 ⚡ Instant Clearing Bridge</button>.
                    </p>
                  </div>
                </div>

                {/* List of inquiries matching escrow status */}
                <div className="space-y-3 pt-2">
                  {inquiries.map(inq => {
                    const prop = properties.find(p => p.id === inq.propertyId);
                    if (!prop) return null;

                    return (
                      <div key={inq.id} className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-bold text-slate-950 font-sans">{inq.tenantName}</span>
                            <span className="text-slate-400">→</span>
                            <span className="text-slate-700 font-semibold">{prop.title}</span>
                          </div>
                          <p className="text-slate-500 text-[10px]">
                            Required Deposit: <strong className="text-slate-800">{formatPrice(prop.deposit)}</strong> | Proposed Rent: <strong>{formatPrice(inq.proposedRent)}</strong>
                          </p>
                        </div>

                        {/* Financial Ledger status representation */}
                        <div className="flex items-center gap-3 self-end md:self-auto">
                          
                          {/* Neutral Escrow State Badge */}
                          <div className="flex items-center gap-1.5">
                            {inq.escrowStatus === 'HELD_IN_ESCROW' ? (
                              <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 font-extrabold flex items-center gap-1">
                                <Lock className="w-3.5 h-3.5" /> Held in Escrow
                              </span>
                            ) : inq.escrowStatus === 'REFUNDED' ? (
                              <span className="px-2.5 py-1 rounded-lg bg-red-100 text-red-800 font-extrabold flex items-center gap-1">
                                <Unlock className="w-3.5 h-3.5" /> Refunded
                              </span>
                            ) : (
                              <span className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-800 font-extrabold flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5" /> Awaiting Deposit
                              </span>
                            )}
                          </div>

                          {/* Action for Tenant to fund escrow directly on UI */}
                          {inq.escrowStatus === 'AWAITING_DEPOSIT' && (
                            <button
                              type="button"
                              onClick={() => handleDepositEscrow(inq.id)}
                              disabled={escrowDepositingInqId === inq.id}
                              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg transition-all"
                            >
                              {escrowDepositingInqId === inq.id ? 'Transferring...' : '🔒 Deposit Reserves Now'}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

              </div>

            </div>

          </div>
        )}

        {/* ==================== LANDLORD HUB ==================== */}
        {activeTab === 'landlord' && (
          <div className="space-y-6">
            {selectedSeller === 'customer' ? (
              <div className="bg-white p-10 rounded-3xl border border-slate-200 text-center space-y-5 max-w-xl mx-auto my-8 shadow-sm">
                <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center text-3xl mx-auto border border-indigo-100">
                  🔐
                </div>
                <h3 className="text-xl font-black text-slate-800 font-sans tracking-tight">Isolated Seller Database Control Portal</h3>
                <p className="text-sm text-slate-500 leading-relaxed">
                  You are currently simulating a <strong>General Public Customer (Tenant/Buyer)</strong>.
                </p>
                <p className="text-xs text-slate-400">
                  To access direct database inputs and see transactions/financial reports, please switch to an active Seller Profile in the top header, or click the CTA below to register.
                </p>
                <div className="flex flex-col sm:flex-row justify-center gap-3 pt-4">
                  <button
                    onClick={() => {
                      setSelectedSeller('land-101');
                      const available = properties.filter(p => p.landlordId === 'land-101');
                      setSelectedProperty(available[0] || null);
                      triggerNotification("Logged in as Clara Templeton. Competitor separation is live.", "success");
                    }}
                    className="px-5 py-2.5 text-xs font-bold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 transition-all font-sans"
                  >
                    Simulate Clara Templeton
                  </button>
                  <button
                    onClick={() => {
                      setRegStep('PRE_REG');
                      setShowAddPropertyModal(true);
                    }}
                    className="px-5 py-2.5 text-xs font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition-all font-sans flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-4 h-4 text-indigo-500" /> Start Direct Seller Registration
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* Top Landlord Welcome banner & Add property CTA */}
                <div className="bg-slate-900 text-white p-6 rounded-3xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="space-y-1">
                    <span className="text-indigo-400 font-bold uppercase tracking-widest text-[9px] font-mono">Isolated Seller Dashboard</span>
                    <h3 className="text-xl font-extrabold font-sans">
                      {properties.find(p => p.landlordId === selectedSeller)?.landlordName || 'Verified Independent Seller'} Portfolio
                    </h3>
                    <p className="text-xs text-slate-400">Manage compliance deeds, review secure escrow transactions, and verify automated land title checks securely</p>
                  </div>

                  <div className="flex items-center gap-3.5">
                    {/* Global Identity Verifier */}
                    <div className="p-3 bg-white/5 border border-white/10 rounded-2xl text-xs flex items-center gap-3">
                      <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-xl">
                        <ShieldCheck className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="text-slate-400 uppercase tracking-wider block text-[9px] font-bold">Seller Security Rating</span>
                        <strong className="text-emerald-400">VERIFIED OFFICIAL</strong>
                      </div>
                    </div>

                    <button
                      id="btn-register-property"
                      onClick={() => {
                        setRegStep('PRE_REG');
                        setShowAddPropertyModal(true);
                      }}
                      className="px-5 py-3 bg-indigo-500 hover:bg-indigo-600 font-bold text-sm text-white rounded-2xl flex items-center gap-2 transition-all shadow-md shadow-indigo-500/10"
                    >
                      <Plus className="w-4 h-4" /> Register New Property
                    </button>
                  </div>
                </div>

                {/* Landlord Main layout split */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  
                  {/* Properties selector columns */}
                  <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-6">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                      <h4 className="text-sm font-extrabold text-slate-800 uppercase tracking-widest">
                        My Registered Listings ({properties.filter(p => p.landlordId === selectedSeller).length})
                      </h4>
                      <span className="text-xs text-indigo-600 font-medium">Competitor Shield Mask Active</span>
                    </div>

                    <div className="space-y-3">
                      {properties.filter(p => p.landlordId === selectedSeller).map(prop => {
                    const propDocs = documents.filter(d => d.propertyId === prop.id);
                    const isFocused = selectedProperty?.id === prop.id;

                    return (
                      <div
                        key={prop.id}
                        onClick={() => setSelectedProperty(prop)}
                        className={`p-4 rounded-2xl border transition-all cursor-pointer text-left ${
                          isFocused 
                          ? 'bg-slate-50 border-indigo-500 ring-2 ring-indigo-500/10'
                          : 'bg-white border-slate-100 hover:border-slate-200'
                        }`}
                      >
                        <div className="flex justify-between items-start gap-2">
                          <div>
                            <span className="text-[10px] uppercase font-mono bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                              {prop.type}
                            </span>
                            <h5 className="font-bold text-slate-950 font-sans tracking-tight mt-1">{prop.title}</h5>
                            <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{prop.address}</p>
                          </div>

                          <div className="text-right">
                            <span className="text-[10px] text-slate-400 block font-bold">MUTUAL DEPOSIT</span>
                            <span className="text-xs font-bold text-slate-800">{formatPrice(prop.deposit)}</span>
                          </div>
                        </div>

                        {/* Audit checks indicator grid */}
                        <div className="mt-3 pt-3 border-t border-slate-100/70 flex items-center justify-between text-xs">
                          <div className="flex items-center gap-1 text-slate-500 text-[10px]">
                            <span>Compliance score:</span>
                            <strong className="text-slate-800 font-mono font-bold">{prop.complianceScore}%</strong>
                          </div>

                          <div className="flex items-center gap-1.5">
                            {propDocs.map(d => (
                              <span 
                                key={d.id} 
                                title={`${d.title} (${d.status})`}
                                className={`w-2.5 h-2.5 rounded-full ${
                                  d.status === 'APPROVED' ? 'bg-emerald-500' :
                                  d.status === 'REJECTED' ? 'bg-rose-500' :
                                  'bg-amber-400'
                                }`}
                              />
                            ))}
                            {propDocs.length === 0 && (
                              <span className="text-[10px] text-red-500 font-medium flex items-center gap-1">
                                <AlertCircle className="w-3.5 h-3.5 inline" /> No Safety Certificates Loaded
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Simulated test cases guide to help testing user triggers */}
                <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100 space-y-2 text-xs text-amber-900 leading-relaxed">
                  <div className="flex items-center gap-2 text-amber-950 font-bold">
                    <Info className="w-4 h-4 text-amber-700" />
                    <span>How to Test the Auditor Simulator:</span>
                  </div>
                  <ul className="list-disc pl-4 space-y-1">
                    <li>Our AI flags properties if document scanned texts have out-of-date calendar dates. Try changing the year to 2023 or 2024 to force a REJECTED outcome!</li>
                    <li>Try changing the name in the scanned text to trigger mismatched landlord warning checks.</li>
                    <li>Submitting valid documents awards compliance badges dynamically.</li>
                  </ul>
                </div>
              </div>

              {/* Document verification grid list */}
              <div className="lg:col-span-7 space-y-6">
                
                {selectedProperty && (
                  <div className="bg-white p-6 rounded-3xl border border-slate-200 space-y-6">
                    
                    {/* Selected Property Title Header */}
                    <div className="flex justify-between items-start gap-3 pb-4 border-b border-slate-100">
                      <div>
                        <span className="text-xs text-indigo-600 font-bold font-mono uppercase tracking-wider">Currently Editing Audits for</span>
                        <h4 className="text-base font-extrabold text-slate-900 font-sans">{selectedProperty.title}</h4>
                        <p className="text-xs text-slate-500">{selectedProperty.address}</p>
                      </div>

                      <button
                        id="btn-upload-direct"
                        onClick={() => {
                          setUploadSelectedPropertyId(selectedProperty.id);
                          setShowUploadModal(true);
                        }}
                        className="px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors"
                      >
                        <FilePlus className="w-4 h-4" /> Upload Document
                      </button>
                    </div>

                    {/* Payment Receipt / Verification Badge */}
                    <div className="p-3.5 bg-slate-50 border border-slate-150 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs transition-all">
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-indigo-600 text-white rounded-xl">
                          <DollarSign className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[9px] uppercase tracking-wider font-bold">Listing Fee Status</span>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <strong className="text-indigo-800 font-sans text-xs">PAID & COMPLIANT OUTLET</strong>
                            <span className="px-1.5 py-0.5 bg-emerald-100 text-emerald-800 text-[9px] rounded-md font-bold font-mono">SECURE</span>
                          </div>
                        </div>
                      </div>

                      <div className="sm:text-right font-mono text-[10px] text-slate-500">
                        {selectedProperty.registrationPaymentDetails ? (
                          <div className="space-y-0.5">
                            <span className="block">Portal: <strong className="text-indigo-700">{selectedProperty.registrationPaymentDetails.method === 'MOBILE_MONEY' ? `Mobile Money (${selectedProperty.registrationPaymentDetails.provider})` : `Bank Transfer (${selectedProperty.registrationPaymentDetails.bankName})`}</strong></span>
                            {selectedProperty.registrationPaymentDetails.method === 'MOBILE_MONEY' && selectedProperty.registrationPaymentDetails.phoneNumber && (
                              <span className="block">Mobile No: <strong className="text-slate-700">{selectedProperty.registrationPaymentDetails.phoneNumber}</strong></span>
                            )}
                            {selectedProperty.registrationPaymentDetails.method === 'BANK_TRANSFER' && selectedProperty.registrationPaymentDetails.accountNumber && (
                              <span className="block">Account No: <strong className="text-slate-700">************{selectedProperty.registrationPaymentDetails.accountNumber.slice(-4)}</strong></span>
                            )}
                            <span className="block">Trans ID: <strong className="text-slate-700">{selectedProperty.registrationPaymentDetails.transactionId}</strong></span>
                            <span className="block">Cleared At: <strong className="text-slate-700">{new Date(selectedProperty.registrationPaymentDetails.paidAt).toLocaleTimeString()}</strong></span>
                          </div>
                        ) : (
                          <div className="space-y-0.5">
                            <span className="block">Portal: <strong className="text-indigo-700">Accredited Legacy Listing</strong></span>
                            <span className="block">Trans ID: <strong className="text-slate-700">TX-LEGACY-SECURE</strong></span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Listing Documents Loop inside Landlord portal */}
                    <div className="space-y-4">
                      <h5 className="text-xs font-bold text-slate-800 uppercase tracking-widest block">Uploaded Compliance Documents Log</h5>
                      
                      {documents.filter(d => d.propertyId === selectedProperty.id || (d.propertyId === null && d.type === 'ID_VERIFICATION')).map(doc => {
                        return (
                          <div key={doc.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-3 text-xs">
                            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                              <div>
                                <span className="text-[9px] bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-mono font-bold uppercase">
                                  {doc.type}
                                </span>
                                <h6 className="font-bold text-slate-900 font-sans tracking-tight mt-1 flex items-center gap-1.5">
                                  {doc.title} {doc.propertyId === null && <span className="text-[10px] text-indigo-500 font-medium">(Global profile)</span>}
                                </h6>
                                <p className="text-slate-400 font-mono text-[10px] mt-0.5">Mocked file: {doc.fileMockName} • Uploaded: {new Date(doc.uploadedAt).toLocaleDateString()}</p>
                              </div>

                              <div className="self-start sm:self-auto flex items-center gap-2">
                                {/* Expiry information */}
                                {doc.expiryDate && (
                                  <span className="text-[10px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                                    Expires: {doc.expiryDate}
                                  </span>
                                )}

                                {/* Status Icon representing state broker check */}
                                {doc.status === 'APPROVED' ? (
                                  <span className="px-2.5 py-1 rounded bg-emerald-100 text-emerald-800 font-bold tracking-wider uppercase text-[9px] flex items-center gap-1">
                                    <Check className="w-3 h-3 text-emerald-700" /> APPROVED
                                  </span>
                                ) : doc.status === 'ACTION_REQUIRED' ? (
                                  <span className="px-2.5 py-1 rounded bg-amber-100 text-amber-800 font-bold tracking-wider uppercase text-[9px] flex items-center gap-1">
                                    <AlertCircle className="w-3 h-3 text-amber-700 animate-pulse" /> ACTION REQ.
                                  </span>
                                ) : (
                                  <span className="px-2.5 py-1 rounded bg-rose-100 text-rose-800 font-bold tracking-wider uppercase text-[9px] flex items-center gap-1">
                                    <XCircle className="w-3 h-3 text-rose-700" /> REJECTED
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Broker Cryptographic Trust Stamp */}
                            {doc.status === 'APPROVED' && doc.brokerStamp && (
                              <div className="p-2 bg-emerald-50 border border-emerald-100 text-emerald-900 rounded-lg flex items-center justify-between font-mono text-[10px]">
                                <span>🛡️ cryptographically stamped by TrustBroker AI:</span>
                                <strong className="bg-[#effef5] px-2 py-0.5 rounded text-emerald-800 border border-emerald-250">
                                  {doc.brokerStamp}
                                </strong>
                              </div>
                            )}

                            {/* Reviewer comments parsed */}
                            <p className="text-slate-600 italic leading-relaxed text-[11px] bg-white p-3 rounded-lg border border-slate-100">
                              "<strong>Broker Notes:</strong> {doc.reviewerNotes}"
                            </p>

                            {/* Simulated text toggle for testing parameters */}
                            <div className="pt-2">
                              <details className="text-[10px] text-slate-500 cursor-pointer">
                                <summary className="font-semibold text-slate-650 hover:underline">Inspect Scanned Parsed Document Text</summary>
                                <pre className="p-3 bg-slate-900 text-cyan-400 mt-2 rounded-lg font-mono overflow-x-auto text-left leading-relaxed">
                                  {doc.parsedContentSimulated}
                                </pre>
                              </details>
                            </div>
                          </div>
                        );
                      })}

                      {documents.filter(d => d.propertyId === selectedProperty.id || (d.propertyId === null && d.type === 'ID_VERIFICATION')).length === 0 && (
                        <div className="p-8 text-center bg-slate-50 border border-slate-100 rounded-2xl">
                          <p className="text-sm font-bold text-slate-700">No safety documents registered yet.</p>
                          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">Upload Land Deeds, gas inspection record CP12, or electrical report EICR to achieve Gold/Platinum trust status badges.</p>
                        </div>
                      )}
                    </div>

                  </div>
                )}

                {/* TENANT RENTAL OFFERS & AI SMART LEASE CONTRACTS GENERATION */}
                <div id="landlord-inquiries-queue" className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-6">
                  
                  <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                    <h4 className="text-sm font-extrabold text-slate-800 uppercase tracking-widest flex items-center gap-2">
                      <MessageSquare className="w-4 h-4 text-indigo-600 animate-pulse" /> Tenant Applications & Leasing Queue
                    </h4>
                    <span className="text-xs text-slate-500 font-mono">Held under Escrow Safety</span>
                  </div>

                  <div className="space-y-4">
                    {inquiries.map(inq => {
                      const prop = properties.find(p => p.id === inq.propertyId);
                      if (!prop) return null;

                      // Competitor database protection: hide other sellers' tenant applications
                      if (selectedSeller !== 'customer' && prop.landlordId !== selectedSeller) return null;

                      const generatedContract = inq.contractText !== null;

                      return (
                        <div key={inq.id} className="p-5 bg-slate-50 rounded-2xl border border-slate-100 space-y-4 text-xs">
                          
                          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-extrabold text-slate-905 text-sm">{inq.tenantName}</span>
                                <span className="text-slate-400">•</span>
                                <span className="text-slate-500 font-medium">{inq.tenantEmail}</span>
                              </div>
                              <p className="text-slate-500 text-[10px] mt-0.5">
                                Proposing rent: <strong className="text-indigo-650">{formatPrice(inq.proposedRent)}/mo</strong> for <strong className="text-slate-800">{inq.proposedTermMonths} Months</strong> • Move-in: {inq.proposedMoveInDate}
                              </p>
                            </div>

                            <div className="self-start sm:self-auto flex items-center gap-2.5">
                              {/* Application Status badge */}
                              <span className={`px-2.5 py-1 rounded text-[10px] font-extrabold font-sans uppercase ${
                                inq.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-800' :
                                inq.status === 'CONTRACT_SIGNED' ? 'bg-indigo-100 text-indigo-700' :
                                inq.status === 'CONTRACT_DRAFTED' ? 'bg-purple-100 text-purple-700 animate-pulse' :
                                inq.status === 'ACCEPTED' ? 'bg-indigo-100 text-indigo-700' :
                                inq.status === 'REJECTED' ? 'bg-red-100 text-red-800' :
                                'bg-amber-100 text-amber-800'
                              }`}>
                                {inq.status}
                              </span>

                              {/* Escrow Status info */}
                              <span className="text-[10px] bg-slate-200/85 px-2 py-1 rounded font-mono font-medium">
                                Escrow: {inq.escrowStatus}
                              </span>
                            </div>
                          </div>

                          {/* Message body */}
                          <div className="p-3 bg-white rounded-xl border border-slate-100 leading-relaxed text-slate-600">
                            <strong>Tenant message:</strong> "{inq.message}"
                          </div>

                          {/* Action controls based on status */}
                          <div className="pt-2 border-t border-slate-200/60 flex flex-wrap items-center justify-between gap-3">
                            <div>
                              {inq.escrowStatus === 'HELD_IN_ESCROW' && (
                                <span className="text-emerald-700 text-[11px] font-semibold flex items-center gap-1">
                                  ✓ Security Deposit Verified ({formatPrice(prop.deposit)} Secured in Escrow)
                                </span>
                              )}
                            </div>

                            <div className="flex-1 sm:flex-none flex justify-end gap-2.5">
                              {/* Accept Applications / Reject buttons */}
                              {inq.status === 'PENDING' && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => verifyEscrowRefund(inq.id)}
                                    className="px-3.5 py-2 bg-white hover:bg-rose-50 border border-slate-200 text-slate-650 rounded-lg text-xs font-bold transition-all"
                                  >
                                    Decline Inquiry
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleUpdateInqStatus(inq.id, 'ACCEPTED')}
                                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-all shadow-sm"
                                  >
                                    Accept Application
                                  </button>
                                </>
                              )}

                              {/* Trigger AI contract lease draft generation */}
                              {inq.status === 'ACCEPTED' && (
                                <button
                                  type="button"
                                  onClick={() => handleGenerateContract(inq.id)}
                                  disabled={generatingLeaseId === inq.id}
                                  className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs transition-all shadow-xs flex items-center gap-1.5"
                                >
                                  {generatingLeaseId === inq.id ? (
                                    <>
                                      <svg className="animate-spin -ml-1 mr-2 h-4.5 w-4.5 text-white inline-block" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                      </svg>
                                      Drafting Tenancy Lease Agreement...
                                    </>
                                  ) : (
                                    <>
                                      <FileText className="w-4 h-4" /> Draft Tenancy Lease Agreement
                                    </>
                                  )}
                                </button>
                              )}

                              {/* Preview generated lease contract / Sign lease */}
                              {generatedContract && (
                                <button
                                  type="button"
                                  onClick={() => setViewingLeaseInqId(inq.id)}
                                  className="px-4 py-2 bg-white hover:bg-slate-50 border border-indigo-200 text-indigo-750 font-bold rounded-xl text-xs transition-colors flex items-center gap-1.5"
                                >
                                  <ClipboardCheck className="w-4 h-4 text-indigo-600" />
                                  Review Lease Agreement
                                </button>
                              )}
                            </div>
                          </div>

                        </div>
                      );
                    })}
                  </div>

                </div>

              </div>

            </div>
          </>)}
          </div>
        )}

      </main>

      {/* RENTAL LEASE CONTRACT VIEWER & ACTION DIGITAL SIGNING PANEL */}
      {viewingLeaseInqId && (
        (() => {
          const inq = inquiries.find(i => i.id === viewingLeaseInqId);
          if (!inq || !inq.contractText) return null;

          const prop = properties.find(p => p.id === inq.propertyId);
          if (!prop) return null;

          return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
              <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                
                {/* Header */}
                <div className="flex items-center justify-between p-6 bg-slate-900 text-white border-b border-slate-800">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-indigo-500/15 text-indigo-400 rounded-xl">
                      <ClipboardCheck className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold font-sans">Official Tenancy Contract Reviewer</h3>
                      <p className="text-xs text-slate-400">TrustBroker Mutual Agreement Portal • Secured via Escrow Ledger</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setViewingLeaseInqId(null)} 
                    className="p-1 px-3 bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors text-xs font-semibold"
                  >
                    ✕ Close
                  </button>
                </div>

                {/* Body - Contains generating Markdown */}
                <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6 bg-slate-50">
                  
                  {/* Digital seal signature trackers */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    
                    {/* Landlord validation stamp state */}
                    <div className="p-4 bg-white rounded-2xl border border-slate-200 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">Landlord Signature</span>
                        <strong className="text-slate-900 text-sm font-sans">{prop.landlordName}</strong>
                      </div>
                      <div>
                        {inq.landlordSigned ? (
                          <span className="px-3 py-1 bg-emerald-100 text-emerald-800 font-bold rounded-lg text-xs flex items-center gap-1 font-mono">
                            ✓ CERTIFIED SIGNED
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSignContract(inq.id, 'landlord')}
                            className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 font-bold text-white rounded-lg text-xs transition-colors"
                          >
                            Sign as Landlord
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Tenant verification stamp state */}
                    <div className="p-4 bg-white rounded-2xl border border-slate-200 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">Tenant Signature</span>
                        <strong className="text-slate-900 text-sm font-sans">{inq.tenantName}</strong>
                      </div>
                      <div>
                        {inq.tenantSigned ? (
                          <span className="px-3 py-1 bg-emerald-100 text-emerald-800 font-bold rounded-lg text-xs flex items-center gap-1 font-mono">
                            ✓ CERTIFIED SIGNED
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSignContract(inq.id, 'tenant')}
                            className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 font-bold text-white rounded-lg text-xs transition-colors"
                          >
                            Sign as Tenant
                          </button>
                        )}
                      </div>
                    </div>

                  </div>

                  {/* Escrow lock state info */}
                  <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-2xl flex items-start gap-4">
                    <div className="p-2.5 bg-emerald-100 text-emerald-700 rounded-xl">
                      <Lock className="w-5 h-5" />
                    </div>
                    <div className="text-xs leading-relaxed">
                      <span className="font-bold text-emerald-950 block mb-1">Escrow Clearance Status Check</span>
                      {inq.escrowStatus === 'HELD_IN_ESCROW' ? (
                        <span>The security deposit of <strong>{formatPrice(prop.deposit)}</strong> is confirmed received and securely archived in TrustBroker escrow. Both parties must sign this document to authorize move-in release logs.</span>
                      ) : (
                        <span>The deposit of <strong>{formatPrice(prop.deposit)}</strong> has not been cleared yet. The tenant must deposit funds to lock in the rental deal.</span>
                      )}
                    </div>
                  </div>

                  {/* Actual lease Markdown parsed simply in beautiful preview panel */}
                  <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm font-serif text-slate-850 text-sm space-y-4 max-w-full overflow-x-auto leading-relaxed">
                    <div className="whitespace-pre-wrap font-sans text-xs sm:text-sm text-slate-800 font-mono">
                      {inq.contractText}
                    </div>
                  </div>

                </div>

                {/* Footer */}
                <div className="p-5 bg-slate-900 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                  <span>Secured contract key: TB-CON-SEC-{inq.id}</span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setViewingLeaseInqId(null)}
                      className="px-4 py-2 bg-slate-800 hover:bg-slate-705 text-white font-bold rounded-lg"
                    >
                      Dismiss View
                    </button>
                  </div>
                </div>

              </div>
            </div>
          );
        })()
      )}

      {/* LANDLORD REGISTER NEW PROPERTY MODAL */}
      {showAddPropertyModal && (
        <div id="add-property-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Secure payment gate status transition screen */}
            {isProcessingPayment && (
              <div className="absolute inset-0 z-50 bg-slate-900/95 backdrop-blur-md flex flex-col items-center justify-center text-center p-8 text-white space-y-6">
                <div className="p-4 bg-indigo-500/10 text-indigo-400 rounded-full border border-indigo-500/20 relative">
                  <RefreshCw className="w-12 h-12 animate-spin text-indigo-400" />
                  <span className="absolute -bottom-2 -right-2 text-2xl animate-pulse">🔒</span>
                </div>
                <div className="space-y-2 max-w-sm">
                  <h4 className="text-lg font-black tracking-tight font-sans text-white">TrustBroker Pay Secured Gateway</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Clearing mandatory listing registration fee of <strong className="text-indigo-400">$50.00</strong> via <strong className="text-white">{paymentMethod === 'MOBILE_MONEY' ? momoProvider : bankName}</strong>.
                  </p>
                  <p className="text-[11px] text-slate-500">Contacting billing registry to emit verification OTP and secure transactional audit rails...</p>
                </div>
                <div className="w-48 bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-indigo-500 h-full animate-pulse rounded-full w-2/3"></div>
                </div>
                <p className="text-[10px] font-mono text-slate-500">Please do not exit or refresh this portal.</p>
              </div>
            )}

            {/* Header */}
            <div className="flex items-center justify-between p-6 bg-slate-50 border-b border-slate-100 flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
                  <Building2 className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold font-sans tracking-tight text-slate-100 text-slate-900">Direct Seller Registration Wizard</h3>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[10px] uppercase font-bold tracking-widest text-[#4f46e5] bg-indigo-55 bg-indigo-50 border border-indigo-100 px-1.5 py-0.5 rounded">
                      Step {regStep === 'PRE_REG' ? '1/4' : regStep === 'PAYMENT' ? '2/4' : regStep === 'VERIFICATION' ? '3/4' : '4/4'}
                    </span>
                    <span className="text-xs text-slate-500 font-medium">
                      {regStep === 'PRE_REG' ? 'Seller Credentials & Pitch' : regStep === 'PAYMENT' ? 'Gateway Registration Fee' : regStep === 'VERIFICATION' ? 'Secure OTP Verification' : 'Database Spec Input Mode'}
                    </span>
                  </div>
                </div>
              </div>
              <button 
                onClick={() => setShowAddPropertyModal(false)}
                className="p-1 px-3.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg transition-colors text-xs font-semibold"
              >
                ✕ Close
              </button>
            </div>

            {/* Stepper progress tracker bar */}
            <div className="bg-slate-100 h-1.5 w-full flex flex-shrink-0">
              <div className={`h-full bg-indigo-500 transition-all duration-300 ${
                regStep === 'PRE_REG' ? 'w-1/4' : regStep === 'PAYMENT' ? 'w-2/4' : regStep === 'VERIFICATION' ? 'w-3/4' : 'w-full'
              }`} />
            </div>

            {/* STEP 1: PRE-REGISTRATION DETAILS */}
            {regStep === 'PRE_REG' && (
              <form onSubmit={handleProceedToPayment} className="flex-1 overflow-y-auto p-6 space-y-5">
                <div className="bg-slate-900 text-slate-200 p-4 rounded-2xl text-xs space-y-1.5 border border-slate-800">
                  <span className="text-amber-400 font-bold uppercase tracking-widest text-[9px] block">⚠️ UGANDA REGULATORY DIRECTIVE</span>
                  <p className="leading-relaxed text-slate-300">
                    To combat estate fraud and secure digital leases, all condominiums, land plots, and housing listings require full seller documentation checks. Registration involves a mandatory **180,000 UGX** clearance fee and dynamic email OTP verification before database entry.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-widest mb-1.5">Seller Full Name</label>
                    <input
                      type="text"
                      required
                      value={newSellerName}
                      onChange={(e) => setNewSellerName(e.target.value)}
                      placeholder="e.g. Kassim Lule"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-sans"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-widest mb-1.5">Seller Active Email (OTP Delivery)</label>
                    <input
                      type="email"
                      required
                      value={newSellerEmail}
                      onChange={(e) => setNewSellerEmail(e.target.value)}
                      placeholder="e.g. kassim@lakeview.co.ug"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-sans"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-widest mb-1.5">Listing Title / Project Name</label>
                    <input
                      type="text"
                      required
                      value={newPropTitle}
                      onChange={(e) => setNewPropTitle(e.target.value)}
                      placeholder="e.g. Munyonyo Heights Condominium Block B"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-sans"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-widest mb-1.5">Property Style</label>
                    <select
                      value={newPropType}
                      onChange={(e) => setNewPropType(e.target.value as Property['type'])}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-sans"
                    >
                      <option value="Apartment">Apartment</option>
                      <option value="House">House</option>
                      <option value="Condominium">Condominium</option>
                      <option value="Studio">Studio</option>
                      <option value="Flat">Flat</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-widest mb-1.5">Listing Category (Intent)</label>
                  <p className="text-[11px] text-slate-500 mb-2">Specify whether this estate project is intended for outright purchasable sales or standard leasing cycles</p>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setNewPropListingType('RENT')}
                      className={`p-3.5 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-1 ${
                        newPropListingType === 'RENT'
                          ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-500/10'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <span className="text-sm">🔑</span>
                      <strong className="text-xs font-bold text-slate-800">For Rent Listings</strong>
                      <span className="text-[9px] text-slate-400">Regular Monthly Rental Lease</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setNewPropListingType('SALE')}
                      className={`p-3.5 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-1 ${
                        newPropListingType === 'SALE'
                          ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-500/10'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <span className="text-sm">🤝</span>
                      <strong className="text-xs font-bold text-slate-800">For Sale Listings</strong>
                      <span className="text-[9px] text-slate-400">Condominiums & House Purchases</span>
                    </button>
                  </div>
                </div>

                {/* Submit button in footer */}
                <div className="pt-4 border-t border-slate-100 flex justify-end gap-3.5 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowAddPropertyModal(false)}
                    className="px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-indigo-600/10"
                  >
                    Proceed to License Payment (Step 2)
                  </button>
                </div>
              </form>
            )}

            {/* STEP 2: BILLING CLEARANCE PAYMENT */}
            {regStep === 'PAYMENT' && (
              <form onSubmit={handleProcessPaymentAndSendOTP} className="flex-1 overflow-y-auto p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-100">
                  <div className="space-y-0.5">
                    <h4 className="text-xs font-extrabold text-slate-950 uppercase tracking-widest flex items-center gap-1.5">
                      <DollarSign className="w-4 h-4 text-indigo-600" /> Platform Audit Fee (UGX)
                    </h4>
                    <p className="text-[11px] text-slate-505">Government stamp audits, electronic land title checks, and escrow setup</p>
                  </div>
                  <div className="bg-indigo-50 border border-indigo-100 p-2 rounded-xl text-center self-start sm:self-auto min-w-[120px]">
                    <span className="text-[9px] text-indigo-500 font-bold uppercase tracking-wider block">FEE TOTAL</span>
                    <strong className="text-sm font-extrabold text-indigo-700 font-mono">180,000 UGX</strong>
                  </div>
                </div>

                {/* Direct Recipient Instruction Banner */}
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex gap-3 text-xs text-amber-900 leading-relaxed shadow-xs">
                  <span className="text-lg">📲</span>
                  <div>
                    <span className="font-extrabold text-amber-955 block uppercase tracking-wider text-[10px] mb-0.5 font-sans">Direct Recipient Instruction</span>
                    <span>To guarantee secure platform clearance, please direct all listing fee payments and tenancy deposits to mobile number: <button type="button" onClick={() => triggerQuickPay(180000, "Government Stamp Audit & Clearing fee")} className="hover:scale-[1.05] transition-all font-mono text-indigo-900 bg-white px-2 py-0.5 rounded border border-indigo-300 font-extrabold cursor-pointer inline-flex items-center gap-1 shadow-xs text-xs">0758010116 ⚡ Instant Clear</button>.</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('MOBILE_MONEY')}
                    className={`p-3.5 rounded-2xl border text-center transition-all flex flex-col items-center justify-center gap-1.5 ${
                      paymentMethod === 'MOBILE_MONEY'
                        ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-500/15'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <span className="text-lg">📱</span>
                    <span className="text-xs font-extrabold text-slate-800">Mobile Money ( MoMo )</span>
                    <span className="text-[9px] text-slate-400">MTN, Airtel, M-Sente</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('BANK_TRANSFER')}
                    className={`p-3.5 rounded-2xl border text-center transition-all flex flex-col items-center justify-center gap-1.5 ${
                      paymentMethod === 'BANK_TRANSFER'
                        ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-500/15'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <span className="text-lg">🏛️</span>
                    <span className="text-xs font-extrabold text-slate-800">Direct Ugandan Bank</span>
                    <span className="text-[9px] text-slate-400">Stanbic, Centenary, Absa</span>
                  </button>
                </div>

                {paymentMethod === 'MOBILE_MONEY' ? (
                  <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl space-y-3 text-xs">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Momo Provider</label>
                        <select
                          value={momoProvider}
                          onChange={(e) => setMomoProvider(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-805 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                        >
                          <option value="MTN Mobile Money">MTN MoMo Uganda</option>
                          <option value="Airtel Money">Airtel Money Uganda</option>
                          <option value="M-Sente Uganda">M-Sente Uganda</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-505 uppercase tracking-widest mb-1.5">Registered Number</label>
                        <input
                          type="text"
                          required={paymentMethod === 'MOBILE_MONEY'}
                          value={momoPhoneNumber}
                          onChange={(e) => setMomoPhoneNumber(e.target.value)}
                          placeholder="e.g. +256 772 123456"
                          className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-805 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 font-mono"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-505 uppercase tracking-widest mb-1">Momo Confirmation Code / PIN</label>
                      <input
                        type="text"
                        required={paymentMethod === 'MOBILE_MONEY'}
                        value={momoRefCode}
                        onChange={(e) => setMomoRefCode(e.target.value)}
                        placeholder="e.g. MM-2401-KLA or authorization PIN"
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-805 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 font-mono"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl space-y-3 text-xs">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-505 uppercase tracking-widest mb-1.5">Uganda Clearing Bank</label>
                        <select
                          value={bankName}
                          onChange={(e) => setBankName(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-850 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                        >
                          <option value="Stanbic Bank Uganda">Stanbic Bank Uganda</option>
                          <option value="Centenary Bank">Centenary Bank Uganda</option>
                          <option value="DFCU Bank">DFCU Bank</option>
                          <option value="Absa Bank Uganda">Absa Bank Uganda</option>
                          <option value="Equity Bank Uganda">Equity Bank Uganda</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-505 uppercase tracking-widest mb-1.5">Account Name</label>
                        <input
                          type="text"
                          required={paymentMethod === 'BANK_TRANSFER'}
                          value={bankAccountHolder}
                          onChange={(e) => setBankAccountHolder(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-850 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-550 uppercase tracking-widest mb-1.5">Account Number</label>
                        <input
                          type="text"
                          required={paymentMethod === 'BANK_TRANSFER'}
                          value={bankAccountNumber}
                          onChange={(e) => setBankAccountNumber(e.target.value)}
                          placeholder="e.g. 90348271049"
                          className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-850 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 font-mono"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-550 uppercase tracking-widest mb-1.5">Bank Sort/Routing Code</label>
                        <input
                          type="text"
                          required={paymentMethod === 'BANK_TRANSFER'}
                          value={bankSortCode}
                          onChange={(e) => setBankSortCode(e.target.value)}
                          placeholder="e.g. 20-41-89"
                          className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-850 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 font-mono"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Billing step footer buttons */}
                <div className="pt-4 border-t border-slate-100 flex justify-between gap-3 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => setRegStep('PRE_REG')}
                    className="px-4 py-2 hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-605"
                  >
                    ← Back to Step 1
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-indigo-600/10"
                  >
                    Clear Payment & Send Verification OTP
                  </button>
                </div>
              </form>
            )}

            {/* STEP 3: SECURITY EMAIL VERIFICATION OTP */}
            {regStep === 'VERIFICATION' && (
              <form onSubmit={handleVerifyOTP} className="flex-1 overflow-y-auto p-6 space-y-5">
                <div className="text-center space-y-3.5 py-4">
                  <div className="w-12 h-12 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-xl mx-auto">
                    📧
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-base font-black text-slate-900 font-sans">Check Your Email Mailbox</h4>
                    <p className="text-xs text-slate-505 max-w-sm mx-auto leading-relaxed">
                      We sent a secure database entry access token payload to your registered electronic address <span className="font-bold text-slate-800">{newSellerEmail}</span>.
                    </p>
                  </div>
                </div>

                <div className="p-4 bg-indigo-600 text-white rounded-2xl space-y-1.5 text-xs">
                  <span className="font-bold block uppercase tracking-wider text-[9px] text-indigo-200">Simulated Electronic Envelope Transmitted</span>
                  <p className="font-medium text-indigo-50">
                    Because this is running in our test simulation environment, the digital postmaster dispatched verification code:
                  </p>
                  <div className="flex items-center justify-between p-2.5 bg-black/15 border border-white/10 rounded-xl mt-2">
                    <span className="font-mono text-base font-black tracking-widest">{generatedVerificationCode}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setUserEnteredVerificationCode(generatedVerificationCode);
                        triggerNotification("Verification OTP pasted successfully!", "success");
                      }}
                      className="text-[10px] bg-white text-indigo-700 font-bold px-2.5 py-1 rounded-lg hover:bg-indigo-50 transition-colors"
                    >
                      Auto-Fill Code
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="otp-input" className="block text-xs font-semibold text-slate-705 uppercase tracking-widest mb-1.5 text-center">Enter 6-Digit Email Access Code</label>
                  <input
                    id="otp-input"
                    type="text"
                    required
                    maxLength={6}
                    value={userEnteredVerificationCode}
                    onChange={(e) => setUserEnteredVerificationCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="e.g. 482091"
                    className="w-full max-w-xs mx-auto block text-center px-4 py-3 rounded-xl border-2 border-slate-200 bg-white text-slate-900 text-lg font-mono font-black tracking-widest focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-600 transition-all"
                  />
                </div>

                {/* OTP step actions */}
                <div className="pt-4 border-t border-slate-100 flex justify-between gap-3 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => setRegStep('PAYMENT')}
                    className="px-4 py-2 hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-[#444]"
                  >
                    ← Back to Payment
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-emerald-600 hover:bg-emerald-755 text-white rounded-xl text-xs font-bold transition-all shadow-md"
                  >
                    Verify Security Code & Unlock Database
                  </button>
                </div>
              </form>
            )}

            {/* STEP 4: VERIFIED DATABASE INPUT SPECIFICATIONS */}
            {regStep === 'DB_INPUT' && (
              <form onSubmit={handleAddPropertyComplete} className="flex-1 overflow-y-auto p-6 space-y-5">
                <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-2xl flex gap-3 text-xs text-emerald-900 leading-relaxed">
                  <span className="text-lg">🔓</span>
                  <div>
                    <span className="font-extrabold text-emerald-950 block uppercase tracking-wider text-[9px] mb-0.5">ESTATE DATABASE CONNECTION UNLOCKED</span>
                    <span>Credentials verified. You are publishing as <strong>{newSellerName}</strong>. Competitive shielding protects your listing statistics from other registered sellers.</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-705 uppercase tracking-widest mb-1.5">Physical Landmark Siting / Address</label>
                    <input
                      type="text"
                      required
                      value={newPropAddress}
                      onChange={(e) => setNewPropAddress(e.target.value)}
                      placeholder="e.g. Plot 15, Kololo Hill Drive, Kampala"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-sans"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-705 uppercase tracking-widest mb-1.5">Property Preview Photo Link</label>
                    <input
                      type="text"
                      value={newPropImg}
                      onChange={(e) => setNewPropImg(e.target.value)}
                      placeholder="Leave blank for luxurious interior stock picture"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-sans"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-widest mb-1.5">Total Bed Capacity</label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={newPropBedrooms}
                      onChange={(e) => setNewPropBedrooms(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-widest mb-1.5">Bath Chambers Capacity</label>
                    <input
                      type="number"
                      required
                      min={1}
                      step={0.5}
                      value={newPropBathrooms}
                      onChange={(e) => setNewPropBathrooms(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-800"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-widest mb-1.5">
                      {newPropListingType === 'SALE' ? 'Purchase Selling Price (UGX)' : 'Monthly Rental Lease Price (UGX)'}
                    </label>
                    <input
                      type="number"
                      required
                      min={50000}
                      value={newPropRent}
                      onChange={(e) => setNewPropRent(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-800 font-mono"
                    />
                  </div>

                  {newPropListingType === 'RENT' && (
                    <div>
                      <label className="block font-semibold text-slate-700 uppercase tracking-widest mb-1.5">Mutual Security Deposit (UGX)</label>
                      <input
                        type="number"
                        required
                        min={0}
                        value={newPropDeposit}
                        onChange={(e) => setNewPropDeposit(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-800 font-mono"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-705 uppercase tracking-widest mb-1.5">Public Pitch & Features Grid description</label>
                  <textarea
                    rows={2}
                    value={newPropDesc}
                    onChange={(e) => setNewPropDesc(e.target.value)}
                    placeholder="Mention custom finishes, scenic solar arrays, or direct golf course view landmarks..."
                    className="w-full p-3.5 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-sans"
                  />
                </div>

                {/* Final step buttons */}
                <div className="pt-4 border-t border-slate-100 flex justify-end gap-3.5 flex-shrink-0">
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-[#4f46e5] hover:bg-indigo-700 text-white font-black rounded-xl text-xs transition-transform shadow-md hover:scale-[1.02]"
                  >
                    Save Verified Listing to Safe Ledger
                  </button>
                </div>
              </form>
            )}

          </div>
        </div>
      )}

      {/* ==================== ADMINISTRATIVE DESK PANEL ==================== */}
      {activeTab === 'admin' && (
        <AdminPanel
          properties={properties}
          setProperties={setProperties}
          documents={documents}
          setDocuments={setDocuments}
          inquiries={inquiries}
          setInquiries={setInquiries}
          bookedAppointments={bookedAppointments}
          setBookedAppointments={setBookedAppointments}
          recalculateCompliance={recalculateCompliance}
          triggerNotification={triggerNotification}
        />
      )}

      {/* COMPLIANCE AUDITING AND DOCUMENT REGISTER DIALOG MODAL */}
      <DocumentUploadModal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        properties={properties}
        onDocumentAdded={handleDocumentAdded}
        selectedPropertyId={uploadSelectedPropertyId}
      />

      {/* APP ACCESS SIGN IN / ACCOUNT SYSTEM HUB MODAL */}
      {showAuthModal && (
        <div id="auth-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="p-6 bg-gradient-to-br from-indigo-900 to-slate-900 text-white flex-shrink-0 relative">
              <button
                type="button"
                onClick={() => setShowAuthModal(false)}
                className="absolute top-4 right-4 text-white hover:text-white bg-white/10 hover:bg-white/20 p-1.5 rounded-full text-xs transition-all w-8 h-8 flex items-center justify-center"
              >
                ✕
              </button>
              <div className="flex items-center gap-2.5 mb-2">
                <ShieldCheck className="w-5 h-5 text-indigo-400" />
                <span className="text-[10px] tracking-widest font-mono uppercase font-bold text-indigo-300 animate-pulse">Compliance Security Layer</span>
              </div>
              <h3 className="text-lg font-bold tracking-tight">TrustBroker Identity Hub</h3>
              <p className="text-xs text-indigo-200/80 mt-1">Sign in or register your certified electronic key profile</p>
            </div>

            {/* Mode Switcher Tabs */}
            <div className="flex border-b border-slate-100 p-2 bg-slate-50 flex-shrink-0">
              <button
                type="button"
                onClick={() => setAuthMode('SIGN_IN')}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
                  authMode === 'SIGN_IN'
                    ? 'bg-white text-indigo-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('SIGN_UP')}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
                  authMode === 'SIGN_UP'
                    ? 'bg-white text-indigo-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Sign Up
              </button>
            </div>

            {/* Modal Body / Scroll Content */}
            <div className="p-6 overflow-y-auto space-y-5">
              
              <form onSubmit={authMode === 'SIGN_IN' ? handleSignIn : handleSignUp} className="space-y-4">
                {authMode === 'SIGN_UP' && (
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wide mb-1">Full Legal Name</label>
                    <input
                      type="text"
                      required
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      placeholder="e.g. Clara Templeton"
                      className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wide mb-1">Email Electronic Key</label>
                  <input
                    type="email"
                    required
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="e.g. clara@templeton.co.ug"
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 focus:outline-none font-mono"
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wide">Secure Password Token</label>
                    {authMode === 'SIGN_IN' && <span className="text-[9px] text-slate-450 font-medium">Any password works for demo</span>}
                  </div>
                  <input
                    type="password"
                    required
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 focus:outline-none font-mono"
                  />
                </div>

                {authMode === 'SIGN_UP' && (
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wide mb-1.5">Your Platform Role Type</label>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setAuthRole('tenant')}
                        className={`p-3 rounded-2xl border text-left transition-all ${
                          authRole === 'tenant'
                            ? 'border-indigo-600 bg-indigo-50/50 text-indigo-900 ring-2 ring-indigo-600/10'
                            : 'border-slate-200 hover:border-slate-300 text-slate-600'
                        }`}
                      >
                        <span className="block text-xs font-bold mb-0.5">👥 Tenant Seeker</span>
                        <span className="block text-[10px] text-slate-400 leading-tight">View specs, draft leases, fund escrow</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setAuthRole('landlord')}
                        className={`p-3 rounded-2xl border text-left transition-all ${
                          authRole === 'landlord'
                            ? 'border-indigo-600 bg-indigo-50/50 text-indigo-900 ring-2 ring-indigo-600/10'
                            : 'border-slate-200 hover:border-slate-300 text-slate-600'
                        }`}
                      >
                        <span className="block text-xs font-bold mb-0.5">🏠 Landlord Seller</span>
                        <span className="block text-[10px] text-slate-400 leading-tight">Post, verify ownership deed, pass audits</span>
                      </button>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold rounded-xl text-xs transition-colors shadow-lg shadow-indigo-600/10 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Unlock className="w-3.5 h-3.5" />
                  {authMode === 'SIGN_IN' ? 'Verify Key & Access Account' : 'Register Secure Electronic Account'}
                </button>
              </form>

              {/* Developer Quick-Access Presets */}
              <div className="pt-4 border-t border-slate-100">
                <span className="block text-[10px] font-bold text-indigo-950 uppercase tracking-wider mb-2.5">💡 Quick Developer Bypass (Select Demo Sandbox User)</span>
                <div className="space-y-1.5 text-xs">
                  {registeredUsers.map(user => (
                    <button
                      key={user.id}
                      type="button"
                      onClick={() => {
                        setAuthEmail(user.email);
                        setAuthPassword('password123');
                        
                        // Instantly fire sign-in
                        setCurrentUser(user);
                        localStorage.setItem('trustbroker_current_user_v1', JSON.stringify(user));
                        
                        if (user.role === 'landlord') {
                          setSelectedSeller(user.id);
                          setActiveTab('landlord');
                          const available = properties.filter(p => p.landlordId === user.id);
                          setSelectedProperty(available[0] || null);
                        } else {
                          setSelectedSeller('customer');
                          setActiveTab('tenant');
                          setSelectedProperty(properties[0] || null);
                        }
                        
                        setShowAuthModal(false);
                        triggerNotification(`Signed in successfully as ${user.name}! (Demo Bypass Active)`, "success");
                      }}
                      className="w-full p-2 bg-slate-55 hover:bg-indigo-50 hover:text-indigo-900 border border-slate-200/60 rounded-xl text-left flex items-center justify-between text-slate-700 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-base">{user.role === 'landlord' ? '🔑' : '👥'}</span>
                        <div>
                          <p className="font-bold text-[11px] leading-tight">{user.name}</p>
                          <p className="text-[10px] font-mono text-slate-400">{user.email}</p>
                        </div>
                      </div>
                      <span className="text-[9px] font-semibold bg-white border border-slate-100 px-2 py-0.5 rounded-md uppercase text-slate-500 tracking-wide">
                        {user.role}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* ==================== 💬 FLOATING KAMPALA AI CHATBOT GUIDE ==================== */}
      {!chatbotOpen ? (
        <button
          type="button"
          onClick={() => {
            setChatbotOpen(true);
            triggerNotification("👋 Ask me anything about Kampala properties!", "info");
          }}
          className="fixed bottom-6 right-6 z-40 bg-zinc-950 text-amber-400 border border-amber-500/20 px-4.5 py-3.5 rounded-full shadow-2xl active:scale-95 hover:bg-slate-900 transition-all flex items-center gap-2.5 font-bold text-xs tracking-wider uppercase animate-bounce cursor-pointer font-sans"
        >
          <Bot className="w-5 h-5 text-amber-400 animate-spin-slow" />
          <span>Kampala AI Advisor</span>
        </button>
      ) : (
        <div id="ai-chatbot-panel" className="fixed bottom-6 right-6 z-45 max-w-sm w-[92vw] sm:w-[380px] bg-slate-950 border border-slate-800 rounded-3xl text-white shadow-2xl flex flex-col h-[480px] overflow-hidden animate-fadeIn font-sans">
          
          {/* Chat Panel Header - Luxury Slate Gold style */}
          <div className="p-4.5 bg-gradient-to-r from-zinc-950 to-indigo-950 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 bg-amber-500 text-slate-950 rounded-xl">
                <Bot className="w-4 h-4 animate-pulse" />
              </div>
              <div>
                <h4 className="text-xs font-black uppercase tracking-widest text-amber-400">Kampala AI Guide</h4>
                <p className="text-[10px] text-slate-400">TrustBroker Interactive Chat</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setChatbotOpen(false)}
              className="text-slate-400 hover:text-white font-mono text-xs uppercase font-bold"
            >
              ✕ Close
            </button>
          </div>

          {/* Chat Messages Log Section */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 scrollbar-none text-xs">
            {chatbotMessages.map((msg, i) => (
              <div
                key={i}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fadeIn`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl p-3.5 leading-relaxed font-medium ${
                    msg.role === 'user'
                      ? 'bg-indigo-600 text-white rounded-br-none'
                      : 'bg-slate-900 text-slate-100 border border-slate-800 rounded-bl-none'
                  }`}
                >
                  <p>{msg.content}</p>
                </div>
              </div>
            ))}
            
            {/* Sending typing indicators */}
            {isChatbotTyping && (
              <div className="flex justify-start">
                <div className="bg-slate-900 border border-slate-850 p-3 rounded-2xl rounded-bl-none text-slate-400 flex items-center gap-1.5 antialiased font-semibold animate-pulse">
                  <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-bounce delay-75"></span>
                  <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-bounce delay-150"></span>
                  <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-bounce delay-300"></span>
                  <span>TrustBroker Advisor is typing...</span>
                </div>
              </div>
            )}
          </div>

          {/* Quick Kampala Suggestion Chips */}
          <div className="px-3 py-2 bg-slate-950 border-t border-slate-850 flex gap-1.5 overflow-x-auto scrollbar-none whitespace-nowrap text-[10px]">
            {[
              { label: "💎 Kololo listings", q: "Recommend a luxury penthouse bungalow in Kololo hill!" },
              { label: "🎓 hostels Ntinda", q: "Suggest student hostels under 1M around Ntinda or Kisaasi" },
              { label: "🤝 Mailo Land Titles Check", q: "Explain how property Mailo Land Titles are audited here" }
            ].map((chip, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setUserChatInput(chip.q);
                  triggerNotification("Executing quick Kampala inquiry...", "info");
                }}
                className="bg-slate-900 hover:bg-slate-850 border border-slate-800 px-2.5 py-1 rounded-full text-slate-350 hover:text-white transition-all transition-colors cursor-pointer"
              >
                {chip.label}
              </button>
            ))}
          </div>

          {/* Input Chat form */}
          <form
            onSubmit={handleSendChatMessage}
            className="p-3 bg-slate-900 border-t border-slate-800 flex gap-2"
          >
            <input
              type="text"
              required
              value={userChatInput}
              onChange={(e) => setUserChatInput(e.target.value)}
              placeholder="Type message here..."
              className="flex-1 bg-slate-950 text-white rounded-xl border border-slate-750 px-3.5 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-amber-500 font-sans"
            />
            <button
              type="submit"
              className="p-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl transition-all font-sans hover:scale-105 active:scale-95"
            >
              <Sparkles className="w-3.5 h-3.5" />
            </button>
          </form>

        </div>
      )}

      {/* 💳 SANDBOX MOBILE MONEY (MTN/AIRTEL) QUICK DIRECT PAYMENT GATEWAY CONTROLLER */}
      {showMoMoModal && (
        <MoMoPaymentModal
          isOpen={showMoMoModal}
          onClose={() => setShowMoMoModal(false)}
          amount={momoAmount}
          purpose={momoPurpose}
          onSuccess={(payerNum, providerName) => {
            if (momoOnSuccessCallback) {
              momoOnSuccessCallback(payerNum, providerName);
            }
            setShowMoMoModal(false);
          }}
        />
      )}

    </div>
  );
}

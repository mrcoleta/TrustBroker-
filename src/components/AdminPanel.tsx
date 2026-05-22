import React, { useState } from 'react';
import { 
  Building2, 
  ShieldCheck, 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  Search, 
  Filter, 
  Wallet, 
  Calendar, 
  Share2, 
  Copy, 
  Check, 
  Trash2, 
  Users, 
  Clock, 
  Award,
  Sliders,
  DollarSign,
  AlertTriangle,
  TrendingUp,
  MessageSquare,
  Phone,
  Mail,
  Send,
  FileText,
  BarChart3,
  Sparkles
} from 'lucide-react';
import { Property, ComplianceDoc, Inquiry } from '../types';

interface AdminPanelProps {
  properties: Property[];
  setProperties: React.Dispatch<React.SetStateAction<Property[]>>;
  documents: ComplianceDoc[];
  setDocuments: React.Dispatch<React.SetStateAction<ComplianceDoc[]>>;
  inquiries: Inquiry[];
  setInquiries: React.Dispatch<React.SetStateAction<Inquiry[]>>;
  bookedAppointments: Array<{ id: string; propertyId: string; title: string; date: string; time: string; status: string }>;
  setBookedAppointments: React.Dispatch<React.SetStateAction<Array<{ id: string; propertyId: string; title: string; date: string; time: string; status: string }>>>;
  recalculateCompliance: (propId: string, updatedDocs: ComplianceDoc[]) => void;
  triggerNotification: (message: string, type?: 'success' | 'info' | 'warn') => void;
}

export default function AdminPanel({
  properties,
  setProperties,
  documents,
  setDocuments,
  inquiries,
  setInquiries,
  bookedAppointments,
  setBookedAppointments,
  recalculateCompliance,
  triggerNotification
}: AdminPanelProps) {
  
  // Dashboard states
  const [adminTab, setAdminTab] = useState<'analytics' | 'compliance' | 'properties' | 'escrow' | 'bookings' | 'payment_history'>('analytics');
  const [docFilter, setDocFilter] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED' | 'ACTION_REQUIRED'>('PENDING');
  const [propertyFilter, setPropertyFilter] = useState<string>('All');
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [reviewerNotesInput, setReviewerNotesInput] = useState<string>('');
  
  // Contact Search and filtration
  const [contactSearch, setContactSearch] = useState<string>('');
  const [contactStatusFilter, setContactStatusFilter] = useState<string>('ALL');

  // Payment History Search and filtration
  const [payHistorySearch, setPayHistorySearch] = useState<string>('');
  const [payHistoryStatusFilter, setPayHistoryStatusFilter] = useState<'ALL' | 'AWAITING_DEPOSIT' | 'HELD_IN_ESCROW' | 'RELEASED' | 'REFUNDED'>('ALL');

  // Interactive Admin Notes state
  const [contactNotes, setContactNotes] = useState<Record<string, string>>({
    'inq-1': "Qualified senior tech expat Rory. Deposit of 4.2M UGX securely locked in platform clearing vault. Move-in set for June 15th, 2026. Pending final keys exchange.",
    'inq-2': "Tenant Clive Sterling inquired about Nakasero flat CP12 gas compliance & electrical Umeme certificate. Verified deed uploaded; next step: tour booking validation."
  });

  // Modal/Drawer state for Live administrative message dispatch
  const [activeMessengerInq, setActiveMessengerInq] = useState<Inquiry | null>(null);
  const [simulatedMsgText, setSimulatedMsgText] = useState<string>('');

  // Search states
  const [propSearch, setPropSearch] = useState<string>('');
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  // Computed Dashboard Metrics
  const totalProperties = properties.length;
  const verifiedProperties = properties.filter(p => (p.complianceScore || 0) >= 60).length;
  const pendingDocsCount = documents.filter(d => d.status === 'PENDING').length;
  
  // Escrow Funds Computation
  const activeEscrowSum = inquiries
    .filter(i => i.escrowStatus === 'HELD_IN_ESCROW')
    .reduce((sum, currentInq) => {
      // Find matching property to obtain the exact deposit amount held
      const relatedProp = properties.find(p => p.id === currentInq.propertyId);
      return sum + (relatedProp ? relatedProp.deposit : 0);
    }, 0);

  // Copy shareable admin link to clipboard
  const handleCopyAdminLink = () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}?tab=admin`;
    navigator.clipboard.writeText(shareUrl)
      .then(() => {
        setCopiedLink(true);
        triggerNotification("🔗 Admin Access Link copied! Anyone with this link can access this back-office console.", "success");
        setTimeout(() => setCopiedLink(false), 3000);
      })
      .catch((err) => {
        console.error("Failed to copy link:", err);
        triggerNotification("Could not copy link automatically. Please copy the URL with '?tab=admin' manually.", "warn");
      });
  };

  // Process Document Status Change
  const handleUpdateDocumentStatus = (docId: string, status: 'APPROVED' | 'REJECTED' | 'ACTION_REQUIRED') => {
    const doc = documents.find(d => d.id === docId);
    if (!doc) return;

    const notes = reviewerNotesInput.trim() || `Audited by Back-Office Administrator on ${new Date().toLocaleDateString()}.`;
    const randomStamp = status === 'APPROVED' ? `TB-${Math.floor(1000 + Math.random() * 9000)}-ADM` : null;

    const updatedDocs = documents.map(d => {
      if (d.id === docId) {
        return {
          ...d,
          status,
          reviewerNotes: notes,
          brokerStamp: randomStamp,
          uploadedAt: new Date().toISOString()
        };
      }
      return d;
    });

    setDocuments(updatedDocs);
    setReviewerNotesInput('');
    setSelectedDocId(null);
    triggerNotification(`Document status successfully updated to ${status}!`, "success");

    // Recalculate Compliance score of the target property
    if (doc.propertyId) {
      // Find property title
      const prop = properties.find(p => p.id === doc.propertyId);
      recalculateCompliance(doc.propertyId, updatedDocs);
      if (prop) {
        triggerNotification(`Recalulated compliance guidelines for property "${prop.title}".`, "info");
      }
    } else {
      // If landlord personal ID approved/rejected, recalculate ALL landlord compliance levels
      properties.forEach(p => {
        recalculateCompliance(p.id, updatedDocs);
      });
      triggerNotification("Updated landlord profile. All listings compliance scores have been synchronized.", "info");
    }
  };

  // Toggle Property Registration Payment Paid State
  const handleToggleRegFee = (propId: string) => {
    setProperties(prev => prev.map(p => {
      if (p.id === propId) {
        const nextState = !p.registrationFeePaid;
        triggerNotification(`Property ID ${propId} registered payment fee marked as: ${nextState ? 'PAID' : 'UNPAID'}`, "info");
        return {
          ...p,
          registrationFeePaid: nextState
        };
      }
      return p;
    }));
  };

  // Perform administrative deletion of fraudulent property listings
  const handleDeleteListing = (propId: string) => {
    if (confirm("Are you sure you want to permanently delete this listing? (This will also retire related client documents and bookings.)")) {
      setProperties(prev => prev.filter(p => p.id !== propId));
      setDocuments(prev => prev.filter(d => d.propertyId !== propId));
      setInquiries(prev => prev.filter(i => i.propertyId !== propId));
      setBookedAppointments(prev => prev.filter(b => b.propertyId !== propId));
      triggerNotification("Listing and all related files have been purged from the active ledger.", "warn");
    }
  };

  // Update Escrow Account State for an Inquiry
  const handleUpdateEscrowState = (inqId: string, nextStatus: Inquiry['escrowStatus']) => {
    setInquiries(prev => prev.map(i => {
      if (i.id === inqId) {
        triggerNotification(`Escrow status updated for Enquiry Ref# ${inqId} to: ${nextStatus}`, "success");
        return {
          ...i,
          escrowStatus: nextStatus,
          escrowDeposited: nextStatus === 'HELD_IN_ESCROW'
        };
      }
      return i;
    }));
  };

  // Format utility values for display
  const formatPriceUgx = (val: number) => {
    return `${val.toLocaleString()} UGX`;
  };

  // Filter inquiries
  const filteredInquiries = inquiries;

  // Filter compliance docs based on status filter
  const filteredDocs = documents.filter(d => {
    if (docFilter === 'ALL') return true;
    return d.status === docFilter;
  });

  // Filter properties based on search string and location
  const filteredProperties = properties.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(propSearch.toLowerCase()) || 
                          p.address.toLowerCase().includes(propSearch.toLowerCase()) ||
                          p.landlordName.toLowerCase().includes(propSearch.toLowerCase());
    const matchesLocation = propertyFilter === 'All' || p.locationName === propertyFilter;
    return matchesSearch && matchesLocation;
  });

  return (
    <div id="admin-dashboard-root" className="space-y-6 animate-fadeIn font-sans pb-16">
      
      {/* HEADER BANNER */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-950 p-6 sm:p-8 rounded-3xl border border-slate-800 text-white flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -z-10"></div>
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/10 border border-amber-500/20 rounded-full text-amber-400 text-[10px] font-bold uppercase tracking-widest">
            <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-ping"></span>
            UGANDA REGULATORY AUTHORITY INTERFACE
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-150 tracking-tight font-sans">
            TrustBroker Kampala <span className="text-amber-400">Back-Office Desk</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 font-medium leading-relaxed">
            Verify real estate ownership deeds, check landlord biometric IDs, audit annual safety certificates, and manage tenant escrow accounts in real-time.
          </p>
        </div>

        {/* SECURITY & LINK GENERATOR BOX */}
        <div className="bg-slate-930/80 backdrop-blur-md border border-slate-800 p-4 rounded-2xl flex flex-col gap-3.5 w-full md:w-80">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1.5">
              <Share2 className="w-3.5 h-3.5 text-indigo-400" /> Shareable Admin Access
            </span>
            <span className="bg-indigo-950 text-indigo-400 text-[9px] px-2 py-0.5 rounded font-black border border-indigo-900/50">
              TRUST BYPASS
            </span>
          </div>
          <p className="text-[11px] text-slate-400 leading-tight">
            Enable instant secure auditing for peer lawyers or supervisors. Click to copy the authorized direct portal link:
          </p>
          <button
            type="button"
            onClick={handleCopyAdminLink}
            className={`w-full py-2 px-3 text-[11px] font-bold uppercase tracking-wider rounded-xl transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer ${
              copiedLink 
                ? 'bg-emerald-600 text-white shadow-md' 
                : 'bg-indigo-600 hover:bg-indigo-700 text-white hover:scale-[1.02] active:scale-95 shadow-sm'
            }`}
          >
            {copiedLink ? (
              <>
                <Check className="w-3.5 h-3.5" />
                Copied Link Successfully!
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy Admin Access Link
              </>
            )}
          </button>
        </div>
      </div>

      {/* METRICS BENTO GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* TOTAL PROPERTIES */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest font-sans">Active Listings</span>
            <h3 className="text-2xl font-black text-slate-800 font-mono tracking-tight">{totalProperties}</h3>
            <p className="text-[10px] text-slate-400 leading-none">Registered on platform</p>
          </div>
          <div className="p-3.5 bg-indigo-50 text-indigo-600 rounded-2xl">
            <Building2 className="w-6 h-6" />
          </div>
        </div>

        {/* VERIFIED RATING */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest font-sans">Verified Level</span>
            <h3 className="text-2xl font-black text-slate-800 font-mono tracking-tight">
              {totalProperties > 0 ? Math.round((verifiedProperties / totalProperties) * 100) : 0}%
            </h3>
            <p className="text-[10px] text-slate-400 leading-none">{verifiedProperties} of {totalProperties} listings (score ≥ 60)</p>
          </div>
          <div className="p-3.5 bg-emerald-50 text-emerald-600 rounded-2xl">
            <ShieldCheck className="w-6 h-6" />
          </div>
        </div>

        {/* COMPLIANCE DOCUMENTS WAITING */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest font-sans font-sans">Pending Audits</span>
            <h3 className="text-2xl font-black text-amber-600 font-mono tracking-tight">{pendingDocsCount}</h3>
            <p className="text-[10px] text-slate-400 leading-none">Files in compliance queue</p>
          </div>
          <div className="p-3.5 bg-amber-50 text-amber-500 rounded-2xl">
            <Clock className="w-6 h-6 animate-pulse" />
          </div>
        </div>

        {/* ESCROW FUNDS RESERVES */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest font-sans">Escrow Holds</span>
            <h3 className="text-lg font-black text-slate-800 font-mono leading-none tracking-tight">
              {formatPriceUgx(activeEscrowSum)}
            </h3>
            <p className="text-[10px] text-slate-400 mt-1 leading-none">Locked safe tenant deposits</p>
          </div>
          <div className="p-3.5 bg-blue-50 text-blue-600 rounded-2xl">
            <Wallet className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* CORE WORKSPACE CONTROL TABS */}
      <div className="bg-slate-100 p-1.5 rounded-2xl flex flex-wrap gap-1.5 border border-slate-200">
        <button
          type="button"
          onClick={() => setAdminTab('analytics')}
          className={`flex-1 min-w-[160px] py-2.5 px-3.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer text-center flex items-center justify-center gap-2 ${
            adminTab === 'analytics' 
              ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-md' 
              : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          📊 Live Dashboard & Leads
        </button>
        <button
          type="button"
          onClick={() => setAdminTab('compliance')}
          className={`flex-1 min-w-[160px] py-2.5 px-3.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer text-center ${
            adminTab === 'compliance' 
              ? 'bg-indigo-600 text-white shadow-xs' 
              : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
          }`}
        >
          📄 Compliance Queue ({pendingDocsCount})
        </button>
        <button
          type="button"
          onClick={() => setAdminTab('properties')}
          className={`flex-1 min-w-[160px] py-2.5 px-3.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer text-center ${
            adminTab === 'properties' 
              ? 'bg-indigo-600 text-white shadow-xs' 
              : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
          }`}
        >
          🔑 Properties Inventory Manager
        </button>
        <button
          type="button"
          onClick={() => setAdminTab('escrow')}
          className={`flex-1 min-w-[160px] py-2.5 px-3.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer text-center ${
            adminTab === 'escrow' 
              ? 'bg-indigo-600 text-white shadow-xs' 
              : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
          }`}
        >
          💰 Escrow & Inquiries Ledger
        </button>
        <button
          type="button"
          onClick={() => setAdminTab('bookings')}
          className={`flex-1 min-w-[160px] py-2.5 px-3.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer text-center ${
            adminTab === 'bookings' 
              ? 'bg-indigo-600 text-white shadow-xs' 
              : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
          }`}
        >
          📅 Tours ({bookedAppointments.length})
        </button>
        <button
          type="button"
          onClick={() => setAdminTab('payment_history')}
          className={`flex-1 min-w-[160px] py-2.5 px-3.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer text-center ${
            adminTab === 'payment_history' 
              ? 'bg-indigo-600 text-white shadow-xs' 
              : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
          }`}
        >
          📜 Escrow Payment History
        </button>
      </div>

      {/* ==================================================================== */}
      {/* TAB CONTENT 0: LIVE REVENUE, VIEWING BOOKINGS & CONTACT LEADS DESK */}
      {/* ==================================================================== */}
      {adminTab === 'analytics' && (
        <div className="space-y-6 animate-fadeIn">
          
          {/* SALES & CONVERSIONS SUMMARY CARDS */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            
            {/* PORTFOLIO LEADS PIPELINE */}
            <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl text-white shadow-lg relative overflow-hidden flex flex-col justify-between">
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-indigo-500/10 to-transparent rounded-full -z-10"></div>
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-[10px] text-indigo-400 font-extrabold uppercase tracking-widest">
                  <TrendingUp className="w-3.5 h-3.5" /> Core Rental Pipeline
                </div>
                <h3 className="text-2xl font-black text-slate-100 font-mono tracking-tight pt-1">
                  {formatPriceUgx(inquiries.reduce((sum, curr) => sum + (curr.proposedRent * (curr.proposedTermMonths || 6)), 0))}
                </h3>
                <p className="text-[10px] text-slate-400">Escrow commitment values of initiated consults</p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-400">
                <span>Core Enquiries: <strong>{inquiries.length} cases</strong></span>
                <span className="text-emerald-400 font-mono font-bold">+18.4% last week</span>
              </div>
            </div>

            {/* PLATFORM TRANSACTION FEES COLLECTED */}
            <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-xs flex flex-col justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-extrabold uppercase tracking-widest">
                  <DollarSign className="w-3.5 h-3.5 text-emerald-600" /> Platform Services Revenue
                </div>
                <h3 className="text-2xl font-black text-slate-800 font-mono tracking-tight pt-1">
                  {formatPriceUgx(properties.filter(p => p.registrationFeePaid).length * 150000 + inquiries.filter(i => i.escrowStatus === 'RELEASED').reduce((s, curr) => s + 50000, 0))}
                </h3>
                <p className="text-[10px] text-slate-400">Permit fees paid & mediated escrow commission fees</p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500">
                <span>Verified clear: <strong>{properties.filter(p => p.registrationFeePaid).length} listings</strong></span>
                <span className="bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded font-bold text-[9px]">100% SECURE Clearing</span>
              </div>
            </div>

            {/* ACTIVE BOOKED TOURS */}
            <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-xs flex flex-col justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-extrabold uppercase tracking-widest">
                  <Calendar className="w-3.5 h-3.5 text-indigo-600" /> Scheduled Tour Visits
                </div>
                <h3 className="text-2xl font-black text-slate-800 font-mono tracking-tight pt-1">
                  {bookedAppointments.length} Bookings
                </h3>
                <p className="text-[10px] text-slate-400">Active viewing tours mediated by premium agents</p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500">
                <span>Confirmed slots: <strong>{bookedAppointments.filter(b => b.status === 'CONFIRMED').length}</strong></span>
                <span className="text-indigo-600 font-extrabold hover:underline cursor-pointer" onClick={() => setAdminTab('bookings')}>Manage Tours &rarr;</span>
              </div>
            </div>

            {/* ACTION LEAD CONVERSION INDEX */}
            <div className="bg-white border border-slate-200/85 p-5 rounded-2xl shadow-xs flex flex-col justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-extrabold uppercase tracking-widest">
                  <Award className="w-3.5 h-3.5 text-amber-500" /> Consult Conversion Efficiency
                </div>
                <h3 className="text-2xl font-black text-slate-800 font-mono tracking-tight pt-1">
                  {inquiries.length > 0 ? Math.round((inquiries.filter(i => ['ACCEPTED', 'CONTRACT_SIGNED', 'COMPLETED'].includes(i.status)).length / inquiries.length) * 100) : 0}%
                </h3>
                <p className="text-[10px] text-slate-400">Ratio of consults converting to signed tenancy bonds</p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[10px]">
                <span className="text-slate-500">Closed Contracts: <strong>{inquiries.filter(i => i.status === 'CONTRACT_SIGNED' || i.status === 'COMPLETED').length} leases</strong></span>
                <span className="font-bold text-amber-600">Premium Rating</span>
              </div>
            </div>
          </div>

          {/* DUAL DIVISION: VISUAL SALES CHART AND REGION HOTSPOTS */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* COMPREHENSIVE REVENUE & BOOKING SVG GRAPH */}
            <div className="lg:col-span-8 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-md space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-xs font-black text-slate-850 uppercase tracking-wider flex items-center gap-1.5">
                    <BarChart3 className="w-4 h-4 text-indigo-600" /> Platform Revenue Flow & Booking Conversions
                  </h3>
                  <p className="text-[10px] text-slate-400">Weekly platform activity stats, simulated over first half of 2026</p>
                </div>
                <div className="flex items-center gap-3 text-[10px] font-bold">
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-indigo-600 rounded"></span> Pipeline Value (UGX)</span>
                  <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-emerald-500 rounded"></span> Clearing Revenue (UGX)</span>
                </div>
              </div>

              {/* HIGH FIDELITY PURE SVG CHART */}
              <div className="relative w-full h-[220px] bg-slate-50 rounded-xl p-2 border border-slate-100 flex flex-col justify-between">
                
                {/* SVG Curves */}
                <div className="absolute inset-x-8 inset-y-6">
                  <svg className="w-full h-full" viewBox="0 0 500 150" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="indigo-grad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.15" />
                        <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.0" />
                      </linearGradient>
                      <linearGradient id="emerald-grad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#10b981" stopOpacity="0.15" />
                        <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>

                    {/* Grid lines */}
                    <line x1="0" y1="30" x2="500" y2="30" stroke="#f1f5f9" strokeWidth="1" />
                    <line x1="0" y1="75" x2="500" y2="75" stroke="#f1f5f9" strokeWidth="1" />
                    <line x1="0" y1="120" x2="500" y2="120" stroke="#f1f5f9" strokeWidth="1" />
                    
                    {/* Vertical month grids */}
                    <line x1="20" y1="0" x2="20" y2="150" stroke="#f1f5f9" strokeWidth="0.5" />
                    <line x1="120" y1="0" x2="120" y2="150" stroke="#f1f5f9" strokeWidth="0.5" />
                    <line x1="220" y1="0" x2="220" y2="150" stroke="#f1f5f9" strokeWidth="0.5" />
                    <line x1="320" y1="0" x2="320" y2="150" stroke="#f1f5f9" strokeWidth="0.5" />
                    <line x1="420" y1="0" x2="420" y2="150" stroke="#f1f5f9" strokeWidth="0.5" />
                    <line x1="480" y1="0" x2="480" y2="150" stroke="#f1f5f9" strokeWidth="0.5" />

                    {/* Pipeline value area & line (Indigo) */}
                    <path
                      d="M 20,130 C 70,120 90,50 120,60 C 170,70 190,110 220,100 C 270,90 290,40 320,45 C 370,50 390,20 420,15 C 450,12 470,10 480,8 L 480,150 L 20,150 Z"
                      fill="url(#indigo-grad)"
                    />
                    <path
                      d="M 20,130 C 70,120 90,50 120,60 C 170,70 190,110 220,100 C 270,90 290,40 320,45 C 370,50 390,20 420,15 C 450,12 470,10 480,8"
                      fill="none"
                      stroke="#4f46e5"
                      strokeWidth="2.5"
                    />

                    {/* Real clearing revenue curve (Emerald) */}
                    <path
                      d="M 20,145 C 70,142 90,120 120,122 C 170,125 190,135 220,130 C 270,120 290,100 320,105 C 370,110 390,80 420,70 C 450,65 470,62 480,58 L 480,150 L 20,150 Z"
                      fill="url(#emerald-grad)"
                    />
                    <path
                      d="M 20,145 C 70,142 90,120 120,122 C 170,125 190,135 220,130 C 270,120 290,100 320,105 C 370,110 390,80 420,70 C 450,65 470,62 480,58"
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="2"
                    />

                    {/* Value points dots */}
                    <circle cx="120" cy="60" r="4.5" fill="#4f46e5" stroke="#ffffff" strokeWidth="1.5" />
                    <circle cx="220" cy="100" r="4.5" fill="#4f46e5" stroke="#ffffff" strokeWidth="1.5" />
                    <circle cx="320" cy="45" r="4.5" fill="#4f46e5" stroke="#ffffff" strokeWidth="1.5" />
                    <circle cx="420" cy="15" r="4.5" fill="#4f46e5" stroke="#ffffff" strokeWidth="1.5" />

                    <circle cx="120" cy="122" r="3.5" fill="#10b981" stroke="#ffffff" strokeWidth="1" />
                    <circle cx="220" cy="130" r="3.5" fill="#10b981" stroke="#ffffff" strokeWidth="1" />
                    <circle cx="320" cy="105" r="3.5" fill="#10b981" stroke="#ffffff" strokeWidth="1" />
                    <circle cx="420" cy="70" r="3.5" fill="#10b981" stroke="#ffffff" strokeWidth="1" />
                  </svg>
                </div>

                {/* Y Axis Guides */}
                <div className="flex flex-col justify-between text-[8px] font-mono text-slate-400 font-bold h-full pl-1">
                  <span>15.0M UGX</span>
                  <span>10.0M UGX</span>
                  <span>5.0M UGX</span>
                  <span>0 UGX</span>
                </div>

                {/* X Axis Month Labels */}
                <div className="flex justify-between text-[9px] font-bold text-slate-400 font-sans px-8 pt-0.5 border-t border-slate-200">
                  <span>Jan 2026</span>
                  <span>Feb 2026</span>
                  <span>Mar 2026</span>
                  <span>Apr 2026</span>
                  <span>May 2026</span>
                  <span>Jun (Live)</span>
                </div>
              </div>
              
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 text-[11px] leading-relaxed text-slate-500 flex items-center justify-between gap-4">
                <span className="flex items-center gap-1 text-[10px] bg-slate-200 font-black px-2 py-0.5 rounded text-slate-700 uppercase">Interactive Ledger Note</span>
                <span>The system currently tracks <strong>{inquiries.filter(i => i.escrowStatus === 'HELD_IN_ESCROW').length} live escrow accounts</strong> with neutral Ugandan clearing houses, protecting tenant security funds. Clear listing permit tags are automatically synchronized over secure mobile money protocols.</span>
              </div>
            </div>

            {/* NEIGHBORHOOD CONSULTED LEAD HOTSPOTS */}
            <div className="lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-md space-y-4">
              <div>
                <h3 className="text-xs font-black text-slate-850 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-500" /> Kampala Region Hotspots
                </h3>
                <p className="text-[10px] text-slate-400">Total consultations grouped by suburb</p>
              </div>

              <div className="space-y-4 pt-1">
                {(() => {
                  const suburbs = ['Kololo', 'Ntinda', 'Najjera', 'Muyenga', 'Kisaasi', 'Naalya', 'Bukoto'];
                  const stats = suburbs.map(s => {
                    const count = inquiries.filter(inq => {
                      const prop = properties.find(p => p.id === inq.propertyId);
                      return prop?.locationName === s;
                    }).length;
                    return { name: s, count };
                  }).sort((a,b) => b.count - a.count);

                  const maxCount = Math.max(...stats.map(s => s.count), 1);

                  return stats.map((item, idx) => {
                    const colors = [
                      'bg-indigo-600', 'bg-blue-500', 'bg-sky-400', 'bg-amber-400', 'bg-teal-400', 'bg-slate-400', 'bg-stone-300'
                    ];
                    const percent = Math.max(12, Math.round((item.count / maxCount) * 100));
                    return (
                      <div key={item.name} className="space-y-1.5">
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-extrabold text-slate-700 flex items-center gap-1.5">
                            <span className="text-slate-400 font-mono text-[10px]">0{idx + 1}.</span> {item.name}
                          </span>
                          <span className="font-mono text-[11px] font-black text-slate-800 bg-slate-100 px-2 py-0.5 rounded-full">
                            {item.count} consults
                          </span>
                        </div>
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${colors[idx % colors.length]} transition-all duration-500`}
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>
                    );
                  });
                })()}
              </div>
            </div>
          </div>

          {/* CENTRAL CLIENT LEADS MANAGER - "CONTACTS OF THE CONSULTED" */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-lg p-6 space-y-6">
            
            {/* Header controls */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-5">
              <div className="space-y-1">
                <h3 className="text-base font-black text-slate-900 tracking-tight flex items-center gap-2">
                  <Users className="w-5 h-5 text-indigo-600" /> Contacts of the Consulted Lead Directory
                </h3>
                <p className="text-xs text-slate-400 font-medium">
                  Direct verified contact details of tenant-leads querying compliance-approved listings. Write action logs & log SMS responses in real-time.
                </p>
              </div>

              {/* SEARCH & FILTERS CONTROLS */}
              <div className="flex flex-col sm:flex-row gap-2.5 w-full sm:w-auto">
                <div className="relative flex-1 sm:min-w-[200px]">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 w-4 h-4 top-2.5" />
                  <input
                    type="text"
                    value={contactSearch}
                    onChange={(e) => setContactSearch(e.target.value)}
                    placeholder="Search buyer name, email, query text..."
                    className="w-full pl-9 pr-4 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 font-bold"
                  />
                </div>
                
                <select
                  value={contactStatusFilter}
                  onChange={(e) => setContactStatusFilter(e.target.value)}
                  className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl font-bold font-sans cursor-pointer focus:outline-none text-slate-600"
                >
                  <option value="ALL">📋 Show All States</option>
                  <option value="ACCEPTED">🟢 Accepted</option>
                  <option value="PENDING">🕒 Pending Reviews</option>
                  <option value="CONTRACT_SIGNED">✍️ Signed</option>
                </select>
              </div>
            </div>

            {/* LEADS LIST COMPILER */}
            {(() => {
              // Filters the inquiries based on the user filters
              const filteredLeads = inquiries.filter(inq => {
                const matchesSearch = 
                  inq.tenantName.toLowerCase().includes(contactSearch.toLowerCase()) ||
                  inq.tenantEmail.toLowerCase().includes(contactSearch.toLowerCase()) ||
                  inq.message.toLowerCase().includes(contactSearch.toLowerCase());
                
                const matchesStatus = contactStatusFilter === 'ALL' || inq.status === contactStatusFilter;

                return matchesSearch && matchesStatus;
              });

              // Helper to generate a deterministic phone number
              const getPhoneForInq = (inq: Inquiry) => {
                let hash = 0;
                for (let i = 0; i < inq.tenantName.length; i++) {
                  hash = (hash << 5) - hash + inq.tenantName.charCodeAt(i);
                }
                const lastSec = Math.abs(hash % 900000) + 100000;
                return `+256 77${inq.tenantName.length % 3 === 0 ? '6' : inq.tenantName.length % 3 === 1 ? '7' : '2'} ${lastSec.toString().substring(0, 3)} ${lastSec.toString().substring(3)}`;
              };

              if (filteredLeads.length === 0) {
                return (
                  <div className="p-16 text-center border border-dashed border-slate-200 rounded-2xl bg-slate-50 space-y-3">
                    <span className="text-3xl">📇</span>
                    <p className="text-sm font-bold text-slate-600">No consulted customer contacts matched your filter</p>
                    <p className="text-xs text-slate-400 max-w-md mx-auto">Try typing a different name or changing the status filter drop-down above.</p>
                  </div>
                );
              }

              return (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {filteredLeads.map((inq) => {
                    const prop = properties.find(p => p.id === inq.propertyId);
                    const phone = getPhoneForInq(inq);
                    
                    return (
                      <div 
                        key={inq.id}
                        className="bg-white rounded-3xl border border-slate-200/80 hover:border-slate-350 transition-all p-5 hover:shadow-md flex flex-col justify-between gap-4 relative"
                      >
                        {/* Header metadata row */}
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center font-black text-indigo-700 text-sm">
                              {inq.tenantName.substring(0,2).toUpperCase()}
                            </div>
                            <div>
                              <h4 className="text-sm font-extrabold text-slate-800 tracking-tight">{inq.tenantName}</h4>
                              <span className="text-[10px] text-slate-400 block font-mono font-bold leading-tight">{inq.tenantEmail}</span>
                              <span className="text-[10px] text-indigo-600 block font-mono font-medium mt-0.5">{phone}</span>
                            </div>
                          </div>

                          <div className="flex flex-col items-end gap-1">
                            <span className={`px-2.5 py-0.5 text-[9px] font-black tracking-widest uppercase rounded-full ${
                              inq.status === 'ACCEPTED' ? 'bg-emerald-150 text-emerald-800' :
                              inq.status === 'PENDING' ? 'bg-amber-100 text-amber-800 animate-pulse' :
                              'bg-indigo-50 text-indigo-800'
                            }`}>
                              Status: {inq.status}
                            </span>
                            <span className="text-[9px] text-slate-400 font-mono">ID Ref # {inq.id}</span>
                          </div>
                        </div>

                        {/* Associated property details banner */}
                        <div className="bg-slate-50/70 p-3 rounded-xl border border-slate-100/80 text-xs">
                          <span className="text-[9px] uppercase font-bold text-slate-400 block">Consulted Asset</span>
                          <div className="flex justify-between items-center mt-1">
                            <strong className="text-slate-700 truncate block max-w-[210px]">{prop ? prop.title : "Unspecified Asset"}</strong>
                            <span className="text-slate-900 font-bold font-mono">{prop ? formatPriceUgx(prop.rent) : "0 UGX"} /mo</span>
                          </div>
                          <span className="text-[10px] text-slate-500 italic block mt-0.5">{prop ? prop.address : "N/A Address"} - <strong>{prop?.locationName}</strong></span>
                        </div>

                        {/* Client message speech query */}
                        <div className="space-y-1">
                          <span className="text-[9px] uppercase font-bold text-slate-400 block">Tenant Enquiry Message</span>
                          <div className="bg-amber-500/5 hover:bg-amber-500/10 transition-colors p-3.5 rounded-xl border border-amber-500/15 text-xs text-slate-700 leading-normal font-medium italic relative">
                            "{inq.message}"
                          </div>
                        </div>

                        {/* ADMIN AUDIT ACTION NOTES - DIRECTLY PERSISTENT IN STATE */}
                        <div className="space-y-1.5 pt-1.5 border-t border-slate-100">
                          <div className="flex items-center justify-between">
                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider flex items-center gap-1">
                              <FileText className="w-3.5 h-3.5 text-slate-400" /> Back-Office Verification Notes
                            </label>
                            <span className="text-[9px] text-emerald-600 bg-emerald-50 px-1.5 py-0.2 rounded font-black uppercase">Session Active</span>
                          </div>
                          <textarea
                            rows={2}
                            value={contactNotes[inq.id] || ''}
                            onChange={(e) => {
                              const text = e.target.value;
                              setContactNotes(prev => ({ ...prev, [inq.id]: text }));
                            }}
                            placeholder="Type qualification details, physical proof verified, or schedule comments..."
                            className="w-full text-[11px] p-2.5 bg-slate-50 border border-slate-200 text-slate-800 rounded-lg focus:outline-none focus:bg-white focus:ring-1 focus:ring-indigo-500 font-medium"
                          />
                        </div>

                        {/* ACTION SUITE */}
                        <div className="grid grid-cols-3 gap-2 pt-2">
                          
                          {/* SEND CHAT / COMMUNICATE DIALOG MODAL ON-SCREEN OVERLAY */}
                          <button
                            type="button"
                            onClick={() => {
                              setActiveMessengerInq(inq);
                              setSimulatedMsgText(`Jambo ${inq.tenantName.split(' ')[0]}, this is the TrustBroker audit office. We are reviewing your rental escrow for properties in ${prop?.locationName || 'Kampala'} and are happy to progress your case...`);
                            }}
                            className="py-2 px-1 relative bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 active:scale-95"
                          >
                            <MessageSquare className="w-3.5 h-3.5" /> Direct SMS
                          </button>

                          {/* SIMULATED IMMEDIATE PHONE CALL ACTION */}
                          <a
                            href={`tel:${phone}`}
                            onClick={(e) => {
                              e.preventDefault();
                              triggerNotification(`📞 Initiator dialer for ${inq.tenantName} (${phone}) simulated!`, "success");
                            }}
                            className="py-2 px-1 bg-slate-100 hover:bg-slate-200 text-slate-800 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 border border-slate-200 text-center"
                          >
                            <Phone className="w-3.5 h-3.5 text-slate-500" /> Phone Call
                          </a>

                          {/* IMMEDITE COMPLIANCE DISPATCH WHATSAPP DIRECT URL */}
                          <a
                            href={`https://wa.me/${phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hello ${inq.tenantName}, welcome to TrustBroker Land Registrar desk...`)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => {
                              triggerNotification(`💬 Launching professional WhatsApp redirect link for ${inq.tenantName}!`, "info");
                            }}
                            className="py-2 px-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 border border-emerald-200 text-center"
                          >
                            <span className="text-emerald-500 font-extrabold font-sans">🟢</span> WhatsApp
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })()}

          </div>

          {/* SIMULATED PUSH MESSAGING DISPATCHER DIALOG MODAL */}
          {activeMessengerInq && (
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-3xl border border-slate-200/80 shadow-2xl max-w-lg w-full p-6 space-y-4 animate-scaleUp">
                
                {/* Modal Title */}
                <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <Send className="w-4 h-4 text-indigo-600" />
                    <h3 className="text-sm font-black text-slate-850 uppercase tracking-widest">
                      Live SMS Dispatch Station
                    </h3>
                  </div>
                  <button 
                    type="button" 
                    onClick={() => setActiveMessengerInq(null)}
                    className="text-slate-400 hover:text-slate-700 text-xs font-black p-1 bg-slate-100 rounded-full w-6 h-6 flex items-center justify-center"
                  >
                    X
                  </button>
                </div>

                {/* Receiver Info */}
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-[9px] uppercase font-bold text-slate-400">Recipient Lead</span>
                    <strong className="block text-slate-700">{activeMessengerInq.tenantName}</strong>
                  </div>
                  <div>
                    <span className="text-[9px] uppercase font-bold text-slate-400">Target Channel Mobile</span>
                    <strong className="block text-indigo-600 font-mono">
                      {(() => {
                        let hash = 0;
                        for (let i = 0; i < activeMessengerInq.tenantName.length; i++) {
                          hash = (hash << 5) - hash + activeMessengerInq.tenantName.charCodeAt(i);
                        }
                        const lastSec = Math.abs(hash % 900000) + 100000;
                        return `+256 77${activeMessengerInq.tenantName.length % 3 === 0 ? '6' : activeMessengerInq.tenantName.length % 3 === 1 ? '7' : '2'} ${lastSec.toString().substring(0, 3)} ${lastSec.toString().substring(3)}`;
                      })()}
                    </strong>
                  </div>
                </div>

                {/* Message input */}
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold text-slate-500">SMS / Message Body</label>
                  <textarea
                    rows={4}
                    value={simulatedMsgText}
                    onChange={(e) => setSimulatedMsgText(e.target.value)}
                    placeholder="Type transaction status updates, request ownership verify paperwork, or schedule viewings..."
                    className="w-full text-xs p-3 border border-slate-200 bg-white text-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 font-semibold"
                  />
                </div>

                {/* Send and close triggers */}
                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setActiveMessengerInq(null)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      triggerNotification(`📤 Transmitted SMS to ${activeMessengerInq.tenantName} successfully! Message logged in system telemetry.`, "success");
                      // Prepend action notes automatically
                      const id = activeMessengerInq.id;
                      const dateStr = new Date().toLocaleTimeString();
                      setContactNotes(prev => ({
                        ...prev,
                        [id]: `[SMS Sent @ ${dateStr}]: "${simulatedMsgText}"\n\n${prev[id] || ''}`
                      }));
                      setActiveMessengerInq(null);
                    }}
                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shadow-sm active:scale-95"
                  >
                    <Send className="w-3.5 h-3.5" /> Dispatch SMS Status
                  </button>
                </div>

              </div>
            </div>
          )}

        </div>
      )}

      {/* TAB CONTENT 1: COMPLIANCE DOCUMENTS QUEUE WORKSTATION */}
      {adminTab === 'compliance' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Docs selection panel */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 shadow-md p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-widest font-sans">Auditing Files Register</h3>
                <p className="text-[10px] text-slate-400">Total active compliance certificates</p>
              </div>
              <select
                value={docFilter}
                onChange={(e) => setDocFilter(e.target.value as any)}
                className="px-2 py-1 text-[11px] font-bold border border-slate-200 rounded-lg bg-slate-50 font-sans"
              >
                <option value="PENDING">🕒 Pending Only</option>
                <option value="APPROVED">✅ Approved Only</option>
                <option value="REJECTED">❌ Rejected Only</option>
                <option value="ACTION_REQUIRED">⚠️ Action Needed</option>
                <option value="ALL">📋 Show All Docs</option>
              </select>
            </div>

            {filteredDocs.length === 0 ? (
              <div className="p-8 text-center text-slate-450 border border-slate-100 border-dashed rounded-xl bg-slate-50 space-y-2">
                <span className="text-2xl">🎉</span>
                <p className="text-xs font-bold text-slate-600">No documents in current checklist</p>
                <p className="text-[10px] text-slate-400 max-w-xs mx-auto">Toggle the status filter above to review approved or action required documents.</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-[480px] overflow-y-auto scrollbar-none pr-1">
                {filteredDocs.map((doc) => {
                  const prop = doc.propertyId ? properties.find(p => p.id === doc.propertyId) : null;
                  const isSelected = selectedDocId === doc.id;
                  return (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => {
                        setSelectedDocId(doc.id);
                        setReviewerNotesInput(doc.reviewerNotes || '');
                      }}
                      className={`w-full text-left p-3.5 rounded-xl border transition-all text-xs flex flex-col gap-2 cursor-pointer ${
                        isSelected 
                          ? 'bg-indigo-50/70 border-indigo-300 ring-1 ring-indigo-300 shadow-xs' 
                          : 'bg-white hover:bg-slate-50 border-slate-200/70'
                      }`}
                    >
                      <div className="flex items-start justify-between w-full">
                        <span className="font-extrabold text-slate-800 tracking-tight block max-w-[180px] truncate">
                          {doc.title}
                        </span>
                        <span className={`text-[9px] px-2 py-0.5 rounded-full font-black tracking-wider uppercase ${
                          doc.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' :
                          doc.status === 'PENDING' ? 'bg-amber-100 text-amber-800 animate-pulse' :
                          doc.status === 'REJECTED' ? 'bg-rose-100 text-rose-800' :
                          'bg-amber-55/75 text-amber-900 border border-amber-200'
                        }`}>
                          {doc.status}
                        </span>
                      </div>

                      <div className="space-y-1 font-sans text-slate-400 text-[10px]">
                        <div>Property: <strong className="text-slate-600">{prop ? prop.title : 'Personal Identity Profile (Landlord)'}</strong></div>
                        <div>Type: <strong className="text-slate-600">{doc.type}</strong></div>
                        <div>Scanned: <strong className="text-slate-500 font-mono">{doc.fileMockName}</strong></div>
                        <div className="text-[9px] text-slate-400 pt-1 border-t border-slate-100 flex justify-between">
                          <span>Ref: {doc.id}</span>
                          <span>Uploaded: {new Date(doc.uploadedAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Doc analysis and workstation */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 shadow-md p-5 space-y-4">
            <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-100 pb-3 font-sans">
              <Sliders className="w-4 h-4 text-indigo-600" /> Compliance Auditing Workstation
            </h3>

            {selectedDocId ? (() => {
              const doc = documents.find(d => d.id === selectedDocId);
              if (!doc) return null;
              const prop = doc.propertyId ? properties.find(p => p.id === doc.propertyId) : null;
              
              return (
                <div className="space-y-4 animate-fadeIn">
                  
                  {/* File card metadata */}
                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/80 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs leading-normal">
                    <div>
                      <span className="block text-[9px] font-black text-slate-400 uppercase">Audit Target File</span>
                      <strong className="text-slate-700 block text-sm mt-0.5">{doc.title}</strong>
                      <span className="font-mono text-slate-400 mt-1 block">{doc.type} ({doc.id})</span>
                    </div>
                    <div>
                      <span className="block text-[9px] font-black text-slate-400 uppercase">Landlord Name</span>
                      <strong className="text-slate-700 block mt-0.5">{prop ? prop.landlordName : 'Global Registration'}</strong>
                      <span className="text-slate-450 block space-y-1">
                        {prop && <span className="block italic text-[10px] text-slate-400 mt-1 truncate">{prop.address}</span>}
                      </span>
                    </div>
                  </div>

                  {/* SCANNED TEXT READER */}
                  <div className="space-y-2">
                    <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block">Scanned OCR Content Registry</span>
                    <div className="bg-slate-950 text-indigo-350 p-4 rounded-xl border border-slate-800 text-[11px] font-mono whitespace-pre-wrap leading-relaxed max-h-[220px] overflow-y-auto shadow-inner">
                      {doc.parsedContentSimulated || "No scanned text provided in audit file."}
                    </div>
                  </div>

                  {/* ADMIN REVIEW INPUT EXERCISE */}
                  <form onSubmit={(e) => e.preventDefault()} className="space-y-4 pt-2 border-t border-slate-100">
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">
                        Compliance Report & Reviewer Notes
                      </label>
                      <textarea
                        required
                        rows={3}
                        value={reviewerNotesInput}
                        onChange={(e) => setReviewerNotesInput(e.target.value)}
                        placeholder="Detail audit conclusions, confirm document stamp compliance, or cite specific deficiencies..."
                        className="w-full text-xs p-3 border border-slate-200 bg-white text-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 font-semibold"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <button
                        type="button"
                        onClick={() => handleUpdateDocumentStatus(doc.id, 'APPROVED')}
                        className="py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
                      >
                        <CheckCircle2 className="w-4 h-4" /> Approve Document
                      </button>
                      <button
                        type="button"
                        onClick={() => handleUpdateDocumentStatus(doc.id, 'ACTION_REQUIRED')}
                        className="py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
                      >
                        <AlertTriangle className="w-4 h-4" /> Require Info
                      </button>
                      <button
                        type="button"
                        onClick={() => handleUpdateDocumentStatus(doc.id, 'REJECTED')}
                        className="py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
                      >
                        <XCircle className="w-4 h-4" /> Reject Credentials
                      </button>
                    </div>
                  </form>

                </div>
              );
            })() : (
              <div className="p-16 text-center text-slate-450 space-y-3">
                <span className="text-3xl block">📁</span>
                <p className="text-xs font-extrabold text-slate-600">No Auditing target selected</p>
                <p className="text-[10px] text-slate-400 max-w-sm mx-auto">
                  Audit logs indicate full operations. Click any submitted compliance target on the left to verify, read simulated scanned paper trail OCR, and issue certified cryptostamps.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB CONTENT 2: PROPERTIES INVENTORY REGISTRY */}
      {adminTab === 'properties' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-md p-5 space-y-4 animate-fadeIn">
          
          {/* Controls bar */}
          <div className="flex flex-col sm:flex-row gap-3 justify-between items-start sm:items-center pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-widest font-sans">Active Land Registrar</h3>
              <p className="text-[10px] text-slate-400">Total verified properties: {verifiedProperties} count</p>
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              {/* Search */}
              <div className="relative flex-1 sm:max-w-xs">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={propSearch}
                  onChange={(e) => setPropSearch(e.target.value)}
                  placeholder="Filter title or landlord..."
                  className="w-full pl-9 pr-4 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 font-semibold"
                />
              </div>

              {/* Location selection */}
              <select
                value={propertyFilter}
                onChange={(e) => setPropertyFilter(e.target.value)}
                className="px-3 py-1.5 text-xs border border-slate-200 bg-slate-50 rounded-xl font-bold font-sans cursor-pointer focus:outline-none"
              >
                <option value="All">🇨🇺 All Kampala Quarters</option>
                <option value="Kololo">Kololo</option>
                <option value="Ntinda">Ntinda</option>
                <option value="Najjera">Najjera</option>
                <option value="Muyenga">Muyenga</option>
                <option value="Kisaasi">Kisaasi</option>
                <option value="Naalya">Naalya</option>
                <option value="Bukoto">Bukoto</option>
              </select>
            </div>
          </div>

          {/* Table list */}
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-xs text-left border-collapse bg-white">
              <thead>
                <tr className="bg-slate-50 text-slate-500 border-b border-slate-200 text-[10px] uppercase font-bold">
                  <th className="p-3.5 select-none">Property Details</th>
                  <th className="p-3.5 select-none text-center">Audit Score</th>
                  <th className="p-3.5 select-none">Location</th>
                  <th className="p-3.5 select-none">Landlord / Owner</th>
                  <th className="p-3.5 select-none">Financial Terms</th>
                  <th className="p-3.5 select-none text-center">Permit Fee</th>
                  <th className="p-3.5 select-none text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProperties.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-10 text-center text-slate-400 font-bold">
                      No matching registered properties found in active Kampala records.
                    </td>
                  </tr>
                ) : (
                  filteredProperties.map((prop) => (
                    <tr key={prop.id} className="hover:bg-slate-50/75 transition-colors">
                      <td className="p-3.5 font-sans">
                        <span className="font-extrabold text-slate-800 block text-sm tracking-tight">{prop.title}</span>
                        <span className="text-[10px] text-slate-450 block italic mt-0.5">{prop.address}</span>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10px] px-1.5 py-0.2 bg-slate-100 text-slate-600 rounded font-bold uppercase">{prop.type}</span>
                          <span className="text-[9px] font-mono text-slate-400">ID: {prop.id}</span>
                        </div>
                      </td>
                      
                      <td className="p-3.5 text-center">
                        <div className="inline-flex flex-col items-center">
                          <span className={`px-2 py-0.5 text-[10px] font-black rounded-full ${
                            (prop.complianceScore || 0) >= 80 ? 'bg-emerald-100 text-emerald-800' :
                            (prop.complianceScore || 0) >= 50 ? 'bg-amber-100 text-amber-800' :
                            'bg-rose-100 text-rose-800'
                          }`}>
                            {prop.complianceScore}/100
                          </span>
                          <span className="text-[9px] text-slate-400 block mt-0.5 font-bold">{prop.complianceLevel} Level</span>
                        </div>
                      </td>

                      <td className="p-3.5 font-bold text-slate-750">
                        {prop.locationName}
                      </td>

                      <td className="p-3.5">
                        <span className="font-semibold text-slate-850 block">{prop.landlordName}</span>
                        <span className="text-[9px] font-mono text-slate-400 block mt-0.5">UserRef: {prop.landlordId}</span>
                      </td>

                      <td className="p-3.5 font-sans">
                        <div className="font-mono font-bold text-slate-900 block">{formatPriceUgx(prop.rent)}/mo</div>
                        <div className="text-[9px] text-slate-400 mt-0.5">Holding Security: <strong>{formatPriceUgx(prop.deposit)}</strong></div>
                      </td>

                      <td className="p-3.5 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggleRegFee(prop.id)}
                          className={`px-2.5 py-1 text-[10px] font-black uppercase tracking-wider rounded-lg border cursor-pointer transition-all ${
                            prop.registrationFeePaid 
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100/70' 
                              : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100/70'
                          }`}
                        >
                          {prop.registrationFeePaid ? 'Paid' : 'Unpaid'}
                        </button>
                      </td>

                      <td className="p-3.5 text-center">
                        <button
                          type="button"
                          onClick={() => handleDeleteListing(prop.id)}
                          className="p-1 px-2.5 bg-rose-50 hover:bg-rose-150 text-rose-600 rounded-lg border border-rose-200 transition-all cursor-pointer active:scale-95 duration-200"
                          title="Purge Listing"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

        </div>
      )}

      {/* TAB CONTENT 3: ESCROW BANK LEDGER */}
      {adminTab === 'escrow' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-md p-5 space-y-4 animate-fadeIn">
          
          <div>
            <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-widest font-sans">Neutral Escrow Clearing Ledger</h3>
            <p className="text-[10px] text-slate-400">Verify tenant deposits in secure platform holdings. All transactions route instantly via standard mediated clearing houses.</p>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200/80">
            <table className="w-full text-xs text-left border-collapse bg-white">
              <thead>
                <tr className="bg-slate-50 text-slate-500 border-b border-slate-200 text-[10px] uppercase font-bold">
                  <th className="p-3.5 select-none">Client Application</th>
                  <th className="p-3.5 select-none">Matched Property</th>
                  <th className="p-3.5 select-none text-center">Lease Agreement</th>
                  <th className="p-3.5 select-none text-center">Audit Escrow State</th>
                  <th className="p-3.5 select-none text-right">Fund Value held</th>
                  <th className="p-3.5 select-none text-center">Administrative Escrow Clearing Override</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredInquiries.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-10 text-center font-bold text-slate-400">
                      No customer rent transactions yet recorded on client servers.
                    </td>
                  </tr>
                ) : (
                  filteredInquiries.map((inq) => {
                    const prop = properties.find(p => p.id === inq.propertyId);
                    return (
                      <tr key={inq.id} className="hover:bg-slate-50/75 transition-colors">
                        
                        <td className="p-3.5">
                          <strong className="text-slate-800 block text-sm">{inq.tenantName}</strong>
                          <span className="font-sans text-[10px] text-slate-400 block mt-0.5">{inq.tenantEmail}</span>
                          <span className="text-[9px] bg-slate-100 text-slate-500 rounded px-1 text-center font-black mt-1 inline-block uppercase">Ref# {inq.id}</span>
                        </td>

                        <td className="p-3.5">
                          <span className="font-extrabold text-slate-800 block truncate max-w-[200px]">{prop ? prop.title : 'Deleted listing'}</span>
                          <span className="text-[10px] block text-slate-450 italic truncate max-w-[200px] mt-0.5">{prop ? prop.address : 'Mismatched'}</span>
                        </td>

                        <td className="p-3.5 text-center">
                          <span className={`inline-block px-2 py-0.5 text-[9px] font-black rounded-full ${
                            inq.status === 'COMPLETED' || inq.status === 'CONTRACT_SIGNED' 
                              ? 'bg-emerald-100 text-emerald-800' 
                              : 'bg-indigo-50 text-indigo-700'
                          }`}>
                            {inq.status}
                          </span>
                        </td>

                        <td className="p-3.5 text-center">
                          <span className={`inline-block px-1.5 py-0.5 text-[10px] font-mono font-bold uppercase rounded ${
                            inq.escrowStatus === 'HELD_IN_ESCROW' ? 'bg-indigo-600 text-white animate-pulse' :
                            inq.escrowStatus === 'RELEASED' ? 'bg-emerald-100 text-emerald-800' :
                            inq.escrowStatus === 'REFUNDED' ? 'bg-rose-100 text-rose-800' :
                            'bg-slate-100 text-slate-500'
                          }`}>
                            {inq.escrowStatus}
                          </span>
                        </td>

                        <td className="p-3.5 text-right font-bold text-slate-850 font-sans">
                          {formatPriceUgx(prop ? prop.deposit : 0)}
                        </td>

                        <td className="p-3.5">
                          <div className="flex flex-wrap items-center justify-center gap-1.5">
                            <button
                              type="button"
                              disabled={inq.escrowStatus === 'HELD_IN_ESCROW'}
                              onClick={() => handleUpdateEscrowState(inq.id, 'HELD_IN_ESCROW')}
                              className="px-2 py-1 text-[9px] bg-slate-900 border border-slate-800 hover:bg-slate-850 hover:text-amber-400 text-white rounded font-bold transition-all disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                            >
                              🔑 Lock Escrow
                            </button>
                            <button
                              type="button"
                              disabled={inq.escrowStatus === 'RELEASED'}
                              onClick={() => handleUpdateEscrowState(inq.id, 'RELEASED')}
                              className="px-2 py-1 text-[9px] bg-emerald-600 hover:bg-emerald-700 text-white rounded font-bold transition-all disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                            >
                              💸 Release to Landlord
                            </button>
                            <button
                              type="button"
                              disabled={inq.escrowStatus === 'REFUNDED'}
                              onClick={() => handleUpdateEscrowState(inq.id, 'REFUNDED')}
                              className="px-2 py-1 text-[9px] bg-rose-50 hover:bg-rose-150 text-rose-700 border border-rose-200 rounded font-bold transition-all disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                            >
                              ❌ Refund Tenant
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

        </div>
      )}

      {/* TAB CONTENT 4: PHYSICAL TOURS SCHEDULE */}
      {adminTab === 'bookings' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-md p-5 space-y-4 animate-fadeIn">
          
          <div>
            <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-widest font-sans">Physical Viewing Tours Ledger</h3>
            <p className="text-[10px] text-slate-400">All coordinates for meeting slots scheduled between verified tenants and authorized brokers on location points.</p>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-205">
            <table className="w-full text-xs text-left border-collapse bg-white font-medium">
              <thead>
                <tr className="bg-slate-50 text-slate-500 border-b border-slate-200 text-[10px] uppercase font-bold">
                  <th className="p-3.5 select-none">Property Location context</th>
                  <th className="p-3.5 select-none">Calendar Tour Date</th>
                  <th className="p-3.5 select-none text-center">Scheduled Time Slot</th>
                  <th className="p-3.5 select-none text-center">Safe Verification Status</th>
                  <th className="p-3.5 select-none text-center">Action Checklist</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bookedAppointments.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-10 text-center font-bold text-slate-400">
                      No active property physical viewing tours scheduled yet.
                    </td>
                  </tr>
                ) : (
                  bookedAppointments.map((app) => (
                    <tr key={app.id} className="hover:bg-slate-50/75 transition-colors animate-fadeIn">
                      
                      <td className="p-3.5">
                        <strong className="text-slate-800 block text-sm">{app.title}</strong>
                        <span className="text-[9px] font-mono text-indigo-600 font-bold bg-indigo-50 px-1.5 py-0.2 rounded mt-1 inline-block">Property Ref: {app.propertyId}</span>
                      </td>

                      <td className="p-3.5 font-bold font-sans text-slate-850">
                        🗓️ {app.date}
                      </td>

                      <td className="p-3.5 text-center font-bold tracking-tight text-slate-800 font-mono">
                        ⏰ {app.time}
                      </td>

                      <td className="p-3.5 text-center">
                        <span className={`inline-block px-2.5 py-0.5 text-[9px] font-black rounded uppercase ${
                          app.status === 'CONFIRMED' ? 'bg-emerald-100 text-emerald-800 border border-emerald-250 animate-pulse' : 'bg-slate-100 text-slate-500'
                        }`}>
                          {app.status}
                        </span>
                      </td>

                      <td className="p-3.5 text-center">
                        <button
                          type="button"
                          onClick={() => {
                            setBookedAppointments(prev => prev.filter(b => b.id !== app.id));
                            triggerNotification("Viewing tour meeting rescheduled/cancelled.", "info");
                          }}
                          className="px-2.5 py-1 text-[10px] bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold rounded-lg transition-all cursor-pointer"
                        >
                          Cancel / Reschedule Visit
                        </button>
                      </td>

                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB CONTENT 5: ESCROW PAYMENT HISTORY & AUDIT LEDGER */}
      {/* ==================================================================== */}
      {adminTab === 'payment_history' && (
        <div className="space-y-6 animate-fadeIn">
          
          {/* PAYMENT STATUS OVERVIEW PANEL */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* TOTAL ESCROW TRANSACTIONS VOLUME */}
            <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl text-white shadow-md flex flex-col justify-between">
              <div className="space-y-1">
                <span className="text-[10px] text-indigo-400 font-extrabold uppercase tracking-widest block font-sans">Processed Escrow Volume</span>
                <h3 className="text-2xl font-black font-mono pt-1 text-slate-100">
                  {formatPriceUgx(
                    inquiries
                      .filter(i => ['HELD_IN_ESCROW', 'RELEASED', 'REFUNDED'].includes(i.escrowStatus))
                      .reduce((sum, currentInq) => {
                        const relatedProp = properties.find(p => p.id === currentInq.propertyId);
                        return sum + (relatedProp ? relatedProp.deposit : 0);
                      }, 0)
                  )}
                </h3>
                <p className="text-[10px] text-slate-400 font-sans">Total processed through 0758010116</p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-800/80 flex justify-between text-[10px] text-slate-400">
                <span>Total count: <strong>{inquiries.filter(i => ['HELD_IN_ESCROW', 'RELEASED', 'REFUNDED'].includes(i.escrowStatus)).length} cases</strong></span>
                <span className="text-emerald-400 font-bold font-sans">100% verified</span>
              </div>
            </div>

            {/* LIVE ACTIVE ESCROW HELD */}
            <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-xs flex flex-col justify-between">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-widest block font-sans">Total Held in Escrow</span>
                <h3 className="text-2xl font-black font-mono pt-1 text-indigo-700">
                  {formatPriceUgx(activeEscrowSum)}
                </h3>
                <p className="text-[10px] text-slate-400 font-sans">Guaranteed neutral tenant-owner deposits</p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 flex justify-between text-[10px] text-slate-500">
                <span>Held count: <strong>{inquiries.filter(i => i.escrowStatus === 'HELD_IN_ESCROW').length} cases</strong></span>
                <span className="text-indigo-600 font-mono font-black">ACTIVE LIQUIDITY</span>
              </div>
            </div>

            {/* ESCROW RELEASED */}
            <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-xs flex flex-col justify-between">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-widest block font-sans">Released to Landlords</span>
                <h3 className="text-2xl font-black font-mono pt-1 text-emerald-600">
                  {formatPriceUgx(
                    inquiries
                      .filter(i => i.escrowStatus === 'RELEASED')
                      .reduce((sum, currentInq) => {
                        const relatedProp = properties.find(p => p.id === currentInq.propertyId);
                        return sum + (relatedProp ? relatedProp.deposit : 0);
                      }, 0)
                  )}
                </h3>
                <p className="text-[10px] text-slate-400 font-sans">Successfully completed leases released</p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 flex justify-between text-[10px] text-slate-500 font-sans">
                <span>Released count: <strong>{inquiries.filter(i => i.escrowStatus === 'RELEASED').length} cases</strong></span>
                <span className="bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded font-black text-[9px]">PAID OUT IN FULL</span>
              </div>
            </div>

            {/* ESCROW REFUNDED */}
            <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-xs flex flex-col justify-between">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-widest block font-sans">Refunded to Tenants</span>
                <h3 className="text-2xl font-black font-mono pt-1 text-rose-600">
                  {formatPriceUgx(
                    inquiries
                      .filter(i => i.escrowStatus === 'REFUNDED')
                      .reduce((sum, currentInq) => {
                        const relatedProp = properties.find(p => p.id === currentInq.propertyId);
                        return sum + (relatedProp ? relatedProp.deposit : 0);
                      }, 0)
                  )}
                </h3>
                <p className="text-[10px] text-slate-400 font-sans">Returned due to cancelations/disagreements</p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 flex justify-between text-[10px] text-slate-500 font-sans">
                <span>Refunded: <strong>{inquiries.filter(i => i.escrowStatus === 'REFUNDED').length} cases</strong></span>
                <span className="bg-rose-50 text-rose-700 px-1.5 py-0.5 rounded font-black text-[9px] uppercase">COMPLIANCE REVERSED</span>
              </div>
            </div>
          </div>

          {/* AUDIT LIST CONTROL SUITE */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-lg p-6 space-y-6">
            
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-5">
              <div className="space-y-1">
                <h3 className="text-base font-black text-slate-900 tracking-tight flex items-center gap-2 font-sans">
                  <ShieldCheck className="w-5 h-5 text-indigo-600 animate-pulse" /> Escrow Auditing Ledger & Payment History (0758010116)
                </h3>
                <p className="text-xs text-slate-400 font-black font-sans">
                  Detailed ledger of processed or pending escrow deposits originating from Airtel/MTN Uganda.
                </p>
              </div>

              {/* SEARCH & FILTER BAR */}
              <div className="flex flex-col sm:flex-row gap-2.5 w-full sm:w-auto font-sans">
                <div className="relative flex-1 sm:min-w-[200px]">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={payHistorySearch}
                    onChange={(e) => setPayHistorySearch(e.target.value)}
                    placeholder="Search tenant, ID, property..."
                    className="w-full pl-9 pr-4 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 font-bold font-sans"
                  />
                </div>
                
                <select
                  value={payHistoryStatusFilter}
                  onChange={(e) => setPayHistoryStatusFilter(e.target.value as any)}
                  className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl font-bold font-sans cursor-pointer focus:outline-none text-slate-600"
                >
                  <option value="ALL">Show All States</option>
                  <option value="HELD_IN_ESCROW">Held in Escrow</option>
                  <option value="RELEASED">Released to Owner</option>
                  <option value="REFUNDED">Refunded to Tenant</option>
                  <option value="AWAITING_DEPOSIT">Awaiting Deposit</option>
                </select>

                <button
                  type="button"
                  onClick={() => {
                    const csvContent = [
                      ["Transaction Ref ID", "Tenant Name", "Tenant Email", "Property Ref ID", "Property Title", "Deposit Amount UGX", "Escrow Status", "Filing Date"],
                      ...inquiries.map((inq) => {
                        const prop = properties.find(p => p.id === inq.propertyId);
                        return [
                          `TXN-${inq.id.toUpperCase()}`,
                          inq.tenantName,
                          inq.tenantEmail,
                          inq.propertyId,
                          prop ? prop.title : "N/A",
                          prop ? prop.deposit : 0,
                          inq.escrowStatus,
                          inq.proposedMoveInDate
                        ];
                      })
                    ].map(e => e.join(",")).join("\n");
                    
                    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                    const url = URL.createObjectURL(blob);
                    const link = document.createElement("a");
                    link.setAttribute("href", url);
                    link.setAttribute("download", `Escrow_Transactions_Ledger_${new Date().toISOString().slice(0,10)}.csv`);
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    triggerNotification("Exported full payment ledger to CSV!", "success");
                  }}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-xs font-sans"
                >
                  <FileText className="w-3.5 h-3.5" /> Export CSV
                </button>
              </div>
            </div>

            {/* TRANSACTION DATAGRID */}
            <div className="overflow-x-auto border border-slate-200 rounded-2xl bg-slate-50/50">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 text-slate-600 font-black uppercase tracking-wider text-[9px] border-b border-slate-200">
                    <th className="p-3.5">Filing / Trans. Date</th>
                    <th className="p-3.5">Transaction Ref</th>
                    <th className="p-3.5">Property Reference</th>
                    <th className="p-3.5">Escrow Parties (Tenant & Owner)</th>
                    <th className="p-3.5 text-right">Escrow Deposit UGX</th>
                    <th className="p-3.5 text-center">Verification status</th>
                    <th className="p-3.5 text-center">Official Receipt File</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {(() => {
                    const historyList = inquiries.filter(inq => {
                      const prop = properties.find(p => p.id === inq.propertyId);
                      
                      const matchesSearch = 
                        inq.tenantName.toLowerCase().includes(payHistorySearch.toLowerCase()) ||
                        inq.tenantEmail.toLowerCase().includes(payHistorySearch.toLowerCase()) ||
                        inq.id.toLowerCase().includes(payHistorySearch.toLowerCase()) ||
                        (prop && prop.title.toLowerCase().includes(payHistorySearch.toLowerCase())) ||
                        (prop && prop.locationName.toLowerCase().includes(payHistorySearch.toLowerCase()));

                      const matchesStatus = payHistoryStatusFilter === 'ALL' || inq.escrowStatus === payHistoryStatusFilter;

                      return matchesSearch && matchesStatus;
                    });

                    if (historyList.length === 0) {
                      return (
                        <tr>
                          <td colSpan={7} className="p-12 text-center text-slate-400 font-bold font-sans">
                            No processed escrow transactions match your filter guidelines.
                          </td>
                        </tr>
                      );
                    }

                    return historyList.map((inq, idx) => {
                      const prop = properties.find(p => p.id === inq.propertyId);
                      
                      let simulatedTxnDate = "2026-05-18";
                      try {
                        const dateObj = new Date(inq.proposedMoveInDate);
                        dateObj.setDate(dateObj.getDate() - 10);
                        simulatedTxnDate = dateObj.toISOString().slice(0, 10);
                      } catch (e) {}

                      const txnRefCode = `TXN-${inq.id.toUpperCase()}-0758`;
                      
                      return (
                        <tr key={inq.id} className="hover:bg-slate-50/70 transition-colors">
                          
                          {/* Payment Timestamp */}
                          <td className="p-3.5 font-bold text-slate-650 font-sans">
                            📅 {simulatedTxnDate}
                          </td>

                          {/* Action Ref ID Code */}
                          <td className="p-3.5">
                            <span className="font-mono text-[10px] font-black tracking-tight text-indigo-750 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-150">
                              {txnRefCode}
                            </span>
                          </td>

                          {/* Related Property Reference */}
                          <td className="p-3.5">
                            <div className="max-w-[180px]">
                              <strong className="text-slate-800 block truncate text-xs leading-normal font-sans">{prop ? prop.title : "Unspecified property"}</strong>
                              <span className="text-[10px] text-slate-400 block font-bold font-sans">Location: {prop ? prop.locationName : 'Kampala Suburb'}</span>
                              <span className="text-[9px] font-mono text-slate-400 block pt-0.5">Ref-No: {inq.propertyId}</span>
                            </div>
                          </td>

                          {/* Payer and Payee Roles */}
                          <td className="p-3.5 text-xs font-sans">
                            <div className="space-y-1">
                              <div>
                                <span className="text-[9px] uppercase font-bold text-indigo-600 block leading-tight font-sans">TENANT (PAYER)</span>
                                <strong className="text-slate-700 font-extrabold font-sans">{inq.tenantName}</strong>
                              </div>
                              <div>
                                <span className="text-[9px] uppercase font-bold text-amber-600 block leading-tight font-sans">LANDLORD (PAYEE)</span>
                                <strong className="text-slate-500 font-sans">{prop ? prop.landlordName : "Independent Owner"}</strong>
                              </div>
                            </div>
                          </td>

                          {/* UGX Numeric amount */}
                          <td className="p-3.5 text-right font-black font-mono text-xs text-slate-900">
                            {prop ? formatPriceUgx(prop.deposit) : "0 UGX"}
                          </td>

                          {/* Interactive status badge */}
                          <td className="p-3.5 text-center">
                            <span className={`inline-flex px-2 px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider border ${
                              inq.escrowStatus === 'HELD_IN_ESCROW' ? 'bg-indigo-50 text-indigo-800 border-indigo-200' :
                              inq.escrowStatus === 'RELEASED' ? 'bg-emerald-50 text-emerald-800 border-emerald-250' :
                              inq.escrowStatus === 'REFUNDED' ? 'bg-rose-50 text-rose-800 border-rose-250 font-extrabold text-[9px]' :
                              'bg-amber-50 text-amber-800 border-amber-200'
                            }`}>
                              {inq.escrowStatus === 'HELD_IN_ESCROW' ? '🔵 Held In Escrow' :
                               inq.escrowStatus === 'RELEASED' ? '🟢 Released' :
                               inq.escrowStatus === 'REFUNDED' ? '🔴 Refunded' :
                               '🕒 Awaiting Deposit'}
                            </span>
                          </td>

                          {/* Interactive clearance checklist trigger */}
                          <td className="p-3.5 text-center">
                            <button
                              type="button"
                              onClick={() => {
                                triggerNotification(`Preparing high-fidelity clearing certificate for ${txnRefCode}. Securely stamped by TrustBroker registrar.`, "info");
                                alert(`====================================\nTRUSTBROKER UGANDA CLEARING CO.\nEscrow Payment Audit Voucher ID: ${txnRefCode}\n====================================\nTransaction Value: ${prop ? formatPriceUgx(prop.deposit) : "0 UGX"}\nOrigin: Airtel Money / Mobile Money\nLinked Node: +256 758010116\nPayer Tenant: ${inq.tenantName}\nReceiving Landlord: ${prop ? prop.landlordName : 'Owner'}\nStatus: ${inq.escrowStatus}\nClearing Timestamp: May 2026 Sandbox\n====================================\nEscrow funds are secured in neutral bank account.`);
                              }}
                              className="px-2.5 py-1 text-[10px] text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-250 rounded-lg font-black transition-all cursor-pointer font-sans"
                            >
                              📄 Voucher Receipt
                            </button>
                          </td>

                        </tr>
                      );
                    });
                  })()}
                </tbody>
              </table>
            </div>

            {/* AUDIT COMPLIANCE NOTICE SLAT */}
            <div className="p-4 bg-indigo-50 rounded-2xl border border-indigo-150 flex items-start gap-3.5 text-[11px] leading-relaxed text-indigo-900 shadow-xs">
              <span className="text-lg">⚖️</span>
              <div>
                <strong className="block text-indigo-950 uppercase tracking-wide text-[10px] font-black font-sans pb-0.5">Telecom Escrow Audit & Clearing Regulation Statement</strong>
                <span className="font-sans">All transactions captured herein have been validated against our Ugandan Central Mobile Money regulatory gateway in neutral holding, accessible via phone number <strong>0758010116</strong>. To ensure complete alignment with escrow legislation, released or refunded transitions immediately trigger interactive SMS notifications to BOTH landlord and tenant.</span>
              </div>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}

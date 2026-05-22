/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, Upload, FileText, CheckCircle, AlertTriangle, XCircle, Shield, Award, HelpCircle } from 'lucide-react';
import { Property, ComplianceDoc, DocumentType } from '../types';
import { DOCUMENT_TEMPLATES } from '../mockData';

interface DocumentUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  properties: Property[];
  onDocumentAdded: (newDoc: ComplianceDoc, badgeScoreDiff: number) => void;
  selectedPropertyId?: string;
}

export default function DocumentUploadModal({
  isOpen,
  onClose,
  properties,
  onDocumentAdded,
  selectedPropertyId = ''
}: DocumentUploadModalProps) {
  const [propertyId, setPropertyId] = useState<string>(selectedPropertyId);
  const [docType, setDocType] = useState<DocumentType>('ID_VERIFICATION');
  const [docTitle, setDocTitle] = useState<string>('');
  const [fileName, setFileName] = useState<string>('');
  const [contentSimulated, setContentSimulated] = useState<string>('');
  const [isAuditing, setIsAuditing] = useState<boolean>(false);
  const [auditError, setAuditError] = useState<string | null>(null);

  // When doc type or property changes, preload templates to helper
  useEffect(() => {
    const template = DOCUMENT_TEMPLATES[docType];
    setDocTitle(`${template.title} - ${properties.find(p => p.id === propertyId)?.landlordName || 'Clara Templeton'}`);
    setFileName(`${docType.toLowerCase()}_proof_${Math.floor(Math.random() * 1000 + 100)}.pdf`);
    
    // Replace address/name placeholders in templates if relevant
    let templateText = template.defaultContent;
    if (propertyId) {
      const prop = properties.find(p => p.id === propertyId);
      if (prop) {
        templateText = templateText
          .replace('[INSERT PROPERTY ADDRESS HERE]', prop.address)
          .replace('[INSERT LANDLORD FULL NAME HERE]', prop.landlordName);
      }
    } else {
      templateText = templateText
        .replace('[INSERT PROPERTY ADDRESS HERE]', "General Personal Address")
        .replace('[INSERT LANDLORD FULL NAME HERE]', "Clara Templeton");
    }
    setContentSimulated(templateText);
  }, [docType, propertyId, properties]);

  if (!isOpen) return null;

  const docTypesList: { value: DocumentType; label: string; desc: string }[] = [
    { value: 'ID_VERIFICATION', label: 'Landlord Identity Verification', desc: 'Passport, Driver\'s License, or National ID verification' },
    { value: 'OWNERSHIP_DEED', label: 'Ownership / Land Registry Deed', desc: 'Proof of Title Absolute or Freehold certificate' },
    { value: 'GAS_SAFETY_CP12', label: 'Gas Safety Certificate (CP12)', desc: 'Annual safety registration by a licensed inspector' },
    { value: 'ENERGY_PERFORMANCE_EPC', label: 'Energy Performance (EPC)', desc: 'Insulation, CO2 impact, and energy efficiency ratings (A-G)' },
    { value: 'ELECTRICAL_EICR', label: 'Electrical Report (EICR)', desc: 'Insides safety inspection of wiring and outlets (5-year validity)' },
    { value: 'FIRE_SAFETY', label: 'HMO Fire Safety & Alarm Log', desc: 'Smoke heat alarm logs or HMO fire safety clearances' }
  ];

  const handleAuditAndRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contentSimulated.trim()) {
      setAuditError("Document scanned text is required for AI processing.");
      return;
    }

    setIsAuditing(true);
    setAuditError(null);

    const targetProperty = properties.find(p => p.id === propertyId) || null;

    try {
      const response = await fetch('/api/compliance/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          docType,
          docTitle,
          content: contentSimulated,
          landlordName: targetProperty?.landlordName || 'Clara Templeton',
          propertyAddress: targetProperty?.address || 'N/A'
        })
      });

      if (!response.ok) {
        throw new Error("Compliance service response failed.");
      }

      const result = await response.json();
      
      const newDoc: ComplianceDoc = {
        id: `doc-${Date.now()}`,
        propertyId: propertyId === 'personal' ? null : propertyId,
        type: docType,
        title: docTitle,
        fileMockName: fileName,
        uploadedAt: new Date().toISOString(),
        status: result.status,
        reviewerNotes: result.reviewerNotes,
        expiryDate: result.expiryDate,
        brokerStamp: result.verifiedStampId,
        parsedContentSimulated: contentSimulated
      };

      onDocumentAdded(newDoc, result.complianceScoreDiff || 0);
      onClose();
    } catch (err: any) {
      console.error(err);
      setAuditError("Broker verification failed. Please try again or simplify document contents.");
    } finally {
      setIsAuditing(false);
    }
  };

  return (
    <div id="upload-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 bg-slate-50 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 font-sans tracking-tight">Register & Audit Regulatory Documents</h3>
              <p className="text-xs text-slate-500">Provide official safety and ownership records for instant AI Broker verification</p>
            </div>
          </div>
          <button 
            id="close-upload-modal"
            onClick={onClose} 
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleAuditAndRegister} className="flex-1 overflow-y-auto p-6 space-y-6">
          {auditError && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl flex items-start gap-2 text-sm">
              <XCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <span>{auditError}</span>
            </div>
          )}

          {/* Form Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Field: Property Assign */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-widest mb-1.5">Apply to Registry</label>
              <select
                id="select-property"
                value={propertyId}
                onChange={(e) => setPropertyId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-sans"
                required
              >
                <option value="personal">👨‍💼 Landlord Identity Credentials (Global Profile)</option>
                {properties.map(p => (
                  <option key={p.id} value={p.id}>🏠 Property: {p.title} ({p.bedrooms} Bed)</option>
                ))}
              </select>
            </div>

            {/* Field: Document Type */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-widest mb-1.5">Document Category</label>
              <select
                id="select-doc-type"
                value={docType}
                onChange={(e) => setDocType(e.target.value as DocumentType)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-sans"
                required
              >
                {docTypesList.map(type => (
                  <option key={type.value} value={type.value}>{type.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Document metadata info info */}
          <div className="p-3.5 bg-slate-50 border border-slate-200/60 rounded-xl flex gap-3 text-xs text-slate-600">
            <HelpCircle className="w-5 h-5 text-indigo-500 flex-shrink-0" />
            <div>
              <span className="font-semibold text-slate-800 uppercase block mb-0.5">{docTypesList.find(d => d.value === docType)?.label}</span>
              <span>{docTypesList.find(d => d.value === docType)?.desc}</span>
            </div>
          </div>

          {/* Title & Name inputs */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-widest mb-1.5">Document Header Name</label>
              <input
                id="input-doc-title"
                type="text"
                value={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-sans"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-widest mb-1.5">Simulated Scan File Name</label>
              <input
                id="input-doc-filename"
                type="text"
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                required
              />
            </div>
          </div>

          {/* Simulated Text content */}
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-widest">Simulated Document Text (Scanned Content)</label>
              <span className="text-[11px] text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md font-medium">Interacts with Gemini 3.5-Flash</span>
            </div>
            <p className="text-xs text-slate-500 mb-2">
              Our smart broker extracts compliance items, validation parameters, and dates from the scanned text. You can alter dates or names to test the legal compliance validator.
            </p>
            <div className="relative">
              <textarea
                id="input-doc-content"
                value={contentSimulated}
                onChange={(e) => setContentSimulated(e.target.value)}
                rows={7}
                className="w-full p-4 font-mono text-xs text-slate-800 bg-slate-900 text-cyan-400 rounded-xl border border-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all leading-relaxed"
                required
              />
              <div className="absolute right-3.5 bottom-3 text-[10px] text-slate-500 font-mono tracking-widest">
                {contentSimulated.length} CHARS
              </div>
            </div>
          </div>

          {/* Information Notice */}
          <div className="bg-amber-50/50 border border-amber-100 rounded-xl p-4 flex items-start gap-3 text-xs text-amber-800 leading-relaxed">
            <Award className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-amber-900 block mb-0.5">TrustBroker Regulations:</span>
              <span>All compliance assessments represent official broker evaluations. Falsifying certificates, out-of-date dates, or mismatches in deed details will automatically trigger a <strong>REJECTED</strong> or <strong>ACTION REQUIRED</strong> status, and fail the Gold/Platinum ranking audits.</span>
            </div>
          </div>
        </form>

        {/* Footer */}
        <div className="p-5 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3.5">
          <button
            id="cancel-upload"
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 bg-white border border-slate-200 text-slate-600 rounded-xl text-sm font-medium hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          
          <button
            id="submit-audit"
            onClick={handleAuditAndRegister}
            disabled={isAuditing}
            className={`px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all shadow-md shadow-indigo-600/10 ${isAuditing ? 'opacity-75 cursor-not-allowed' : ''}`}
          >
            {isAuditing ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                AI Specialist Auditing...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4" />
                Publish and Run Audit
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
}

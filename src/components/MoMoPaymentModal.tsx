/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  X, 
  Phone, 
  DollarSign, 
  CheckCircle, 
  Smartphone, 
  ArrowRight, 
  Lock, 
  Loader2, 
  ShieldCheck,
  SmartphoneIcon,
  HelpCircle,
  AlertCircle
} from 'lucide-react';

interface MoMoPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (payerNum: string, providerName: string) => void;
  amount: number;
  purpose: string;
}

const formatPriceUgx = (value: number) => {
  return `${value.toLocaleString()} UGX`;
};

export default function MoMoPaymentModal({
  isOpen,
  onClose,
  onSuccess,
  amount,
  purpose
}: MoMoPaymentModalProps) {
  
  // Stages of the transaction flow
  // 'carrier' (Select MTN/Airtel & input target phone), 'pin' (Direct mobile money PIN code entry), 'processing' (Simulated network handshake), 'success' (Confirmed receipt display)
  const [step, setStep] = useState<'carrier' | 'pin' | 'processing' | 'success'>('carrier');
  
  // Selection states
  const [provider, setProvider] = useState<'MTN' | 'AIRTEL'>('AIRTEL'); // Default to Airtel which owns 0758010116
  const [phoneNumber, setPhoneNumber] = useState<string>('0758010116'); // Requested linked number preset
  const [pinCode, setPinCode] = useState<string>('');
  const [processingStatus, setProcessingStatus] = useState<string>('Initializing handshake...');
  const [transactionId, setTransactionId] = useState<string>('');

  // Auto select provider based on number prefix
  useEffect(() => {
    // Uganda prefix list: 077/078/076 is MTN, 075/070 is Airtel
    const cleaned = phoneNumber.replace(/[^0-9]/g, '');
    if (cleaned.startsWith('075') || cleaned.startsWith('070') || cleaned.startsWith('25675') || cleaned.startsWith('25670')) {
      setProvider('AIRTEL');
    } else if (cleaned.startsWith('077') || cleaned.startsWith('078') || cleaned.startsWith('076') || cleaned.startsWith('25677') || cleaned.startsWith('25678')) {
      setProvider('MTN');
    }
  }, [phoneNumber]);

  useEffect(() => {
    if (isOpen) {
      // Reset variables on open
      setStep('carrier');
      setPinCode('');
      // Airtel prefix for the linked prompt number 0758010116
      setPhoneNumber('0758010116');
      setProvider('AIRTEL');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Process simulated telecom handshake and payment confirmations
  const handleProceedToPin = () => {
    if (!phoneNumber) return;
    setStep('pin');
  };

  const handleConfirmPin = (e: React.FormEvent) => {
    e.preventDefault();
    const requiredLength = provider === 'AIRTEL' ? 4 : 5;
    if (pinCode.length < requiredLength) return;

    setStep('processing');
    setProcessingStatus('Connecting to Uganda Telecom Switch Hub...');
    
    // Step-by-step processing messages for realism
    setTimeout(() => {
      setProcessingStatus(`Initiating mobile money charge of ${formatPriceUgx(amount)}...`);
      
      setTimeout(() => {
        setProcessingStatus(`Sending interactive push handshake to handset ${phoneNumber}...`);
        
        setTimeout(() => {
          setProcessingStatus(`Authenticating clearing voucher code with Escrow vault...`);
          
          setTimeout(() => {
            const randomId = 'TXN-UGX-' + Math.floor(100000 + Math.random() * 900000);
            setTransactionId(randomId);
            setStep('success');
          }, 1000);
        }, 1000);
      }, 1000);
    }, 1000);
  };

  const handleNumpadClick = (num: string) => {
    const requiredLength = provider === 'AIRTEL' ? 4 : 5;
    if (pinCode.length < requiredLength) {
      setPinCode(prev => prev + num);
    }
  };

  const handleNumpadClear = () => {
    setPinCode('');
  };

  const handleSuccessClose = () => {
    onSuccess(phoneNumber, provider === 'MTN' ? 'MTN MoMo Uganda' : 'Airtel Money Uganda');
    onClose();
  };

  return (
    <div id="momo-checkout-modal" className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-[9999] flex items-center justify-center p-4">
      {/* Container Card */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xl max-w-md w-full overflow-hidden flex flex-col animate-scaleUp">
        
        {/* Banner with color based on provider in step 1 & 2 */}
        <div className={`p-4 text-white text-center font-bold text-xs tracking-wider uppercase transition-all flex items-center justify-between ${
          step === 'success' ? 'bg-emerald-600' :
          provider === 'MTN' ? 'bg-amber-400 text-slate-950 font-black' : 'bg-red-600 text-white'
        }`}>
          <div className="flex items-center gap-1.5">
            <Smartphone className="w-4 h-4" />
            <span>
              {step === 'success' ? 'Payment Finalized' :
               provider === 'MTN' ? 'MTN MoMo Uganda clearing Gateway' : 'Airtel Money Uganda clearing Gateway'}
            </span>
          </div>
          <button 
            type="button" 
            onClick={onClose}
            className="rounded-full w-6 h-6 flex items-center justify-center bg-black/10 hover:bg-black/20 text-xs transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Dynamic Sandbox Indicator */}
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 flex items-center gap-2 text-[10px] text-amber-800 font-semibold leading-snug">
          <ShieldCheck className="w-14 h-14 sm:w-8 sm:h-8 text-amber-600 flex-shrink-0" />
          <span>
            <strong>DEVELOPER TEST SYSTEM:</strong> The system is linked to recipient <strong>0758010116</strong>. This payment operates strictly within our zero-risk regulatory testing sandbox environment. Enter any test PIN.
          </span>
        </div>

        <div className="p-6 space-y-5">
          
          {/* Billing metadata summary */}
          <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 flex justify-between items-center">
            <div className="space-y-0.5">
              <span className="text-[9px] uppercase font-bold text-slate-400 block tracking-widest leading-none">Checkout Amount</span>
              <strong className="text-lg font-black text-slate-900 font-mono">{formatPriceUgx(amount)}</strong>
              <span className="text-[10px] text-slate-500 block truncate max-w-[200px]">{purpose}</span>
            </div>
            
            <div className="bg-indigo-50 border border-indigo-150 rounded-xl py-1 px-2.5 text-center flex-shrink-0">
              <span className="text-[8px] font-black text-indigo-700 block uppercase tracking-wider">RECEPTOR</span>
              <span className="font-mono text-xs font-bold text-slate-800">0758010116</span>
            </div>
          </div>

          {/* ==================== STEP 1: CHOOSE PROVIDER AND REGISTER PHONE ==================== */}
          {step === 'carrier' && (
            <div className="space-y-4 animate-fadeIn">
              
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Choose Mobile network</label>
                <div className="grid grid-cols-2 gap-3">
                  
                  {/* Airtel Selection Button */}
                  <button
                    type="button"
                    onClick={() => setProvider('AIRTEL')}
                    className={`p-3.5 rounded-2xl border text-center transition-all flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
                      provider === 'AIRTEL'
                        ? 'border-red-650 bg-red-50/50 ring-2 ring-red-500/15 text-red-950 font-black scale-[1.02]'
                        : 'border-slate-200 bg-white hover:border-slate-350 text-slate-600'
                    }`}
                  >
                    <div className="w-9 h-9 rounded-full bg-red-600 text-white flex items-center justify-center font-black text-sm shadow-sm">
                      airtel
                    </div>
                    <span className="text-xs font-bold font-sans">Airtel Money</span>
                    <span className="text-[9px] font-mono text-red-700/80 bg-red-50 px-1 py-0.2 rounded font-black">Linked: 0758010116</span>
                  </button>

                  {/* MTN Selection Button */}
                  <button
                    type="button"
                    onClick={() => setProvider('MTN')}
                    className={`p-3.5 rounded-2xl border text-center transition-all flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
                      provider === 'MTN'
                        ? 'border-amber-450 bg-amber-50/50 ring-2 ring-amber-500/15 text-amber-950 font-black scale-[1.02]'
                        : 'border-slate-200 bg-white hover:border-slate-350 text-slate-600'
                    }`}
                  >
                    <div className="w-9 h-9 rounded-full bg-amber-400 text-slate-900 flex items-center justify-center font-black text-xs shadow-sm">
                      MTN
                    </div>
                    <span className="text-xs font-bold font-sans">MTN MoMo</span>
                    <span className="text-[9px] font-mono text-amber-705 bg-amber-50 px-1 py-0.2 rounded font-black">Uganda Network</span>
                  </button>

                </div>
              </div>

              {/* Number Input field */}
              <div className="space-y-1">
                <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-slate-500">
                  <label htmlFor="momo-phone-field">Sender Mobile Phone</label>
                  <span className="text-indigo-600 font-mono">256 Uganda</span>
                </div>
                <div className="relative">
                  <span className="left-3 top-2.5 text-xs text-slate-400 font-bold font-sans absolute">UG</span>
                  <input
                    id="momo-phone-field"
                    type="text"
                    required
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="e.g. 0758010116"
                    className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl font-bold font-mono text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <span className="text-[10px] text-slate-400 block">The number <strong>0758010116</strong> is linked directly to secure local Airtel clearing systems.</span>
              </div>

              {/* Continue button */}
              <button
                type="button"
                onClick={handleProceedToPin}
                disabled={!phoneNumber}
                className={`w-full py-3 px-4 rounded-xl text-xs font-extrabold uppercase tracking-widest transition-all text-center flex items-center justify-center gap-2 cursor-pointer ${
                  provider === 'AIRTEL' 
                    ? 'bg-red-600 hover:bg-red-700 text-white shadow-md shadow-red-600/10' 
                    : 'bg-amber-400 hover:bg-amber-500 text-slate-950 shadow-md shadow-amber-400/10'
                }`}
              >
                <span>Direct to Payment Input PIN</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

            </div>
          )}

          {/* ==================== STEP 2: SECURE PIN INPUT SCREEN ==================== */}
          {step === 'pin' && (
            <div className="space-y-4 animate-fadeIn">
              
              <div className="text-center space-y-1 pb-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-widest">Instant Transaction Authorization</span>
                <h4 className="text-xs font-black text-slate-800">
                  Confirm the transfer of <strong>{formatPriceUgx(amount)}</strong> from <span className="font-mono text-indigo-700 font-bold">{phoneNumber}</span>
                </h4>
              </div>

              {/* Secret bullet indicators for custom pin */}
              <form onSubmit={handleConfirmPin} className="space-y-4">
                
                {/* Visual PIN bullet array */}
                <div className="flex justify-center items-center gap-4.5 py-2">
                  {Array.from({ length: provider === 'AIRTEL' ? 4 : 5 }).map((_, idx) => (
                    <div 
                      key={idx}
                      className={`w-4 h-4 rounded-full border-2 transition-all flex items-center justify-center ${
                        pinCode.length > idx 
                          ? provider === 'AIRTEL' 
                            ? 'bg-red-650 bg-red-600 border-red-650 scale-110' 
                            : 'bg-amber-400 border-amber-500 scale-110'
                          : 'border-slate-350 bg-slate-50'
                      }`}
                    >
                      {pinCode.length > idx && (
                        <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="text-center">
                  <input
                    type="password"
                    maxLength={provider === 'AIRTEL' ? 4 : 5}
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value.replace(/[^0-9]/g, ''))}
                    placeholder={`Enter ${provider === 'AIRTEL' ? '4' : '5'}-digit MoMo PIN`}
                    className="sr-only" // Hidden, we use the custom graphic dial pad but allow keyboard typing too
                    autoFocus
                  />
                  <span className="text-[10px] text-slate-400 italic">
                    Enter any passcode sequence (e.g. {provider === 'AIRTEL' ? '1234' : '12345'}) to test instant clearances
                  </span>
                </div>

                {/* GRAPHIC DIGIT DIAL PAD */}
                <div className="max-w-[240px] mx-auto grid grid-cols-3 gap-2 pb-2">
                  {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                    <button
                      key={digit}
                      type="button"
                      onClick={() => handleNumpadClick(digit)}
                      className="w-14 h-11 bg-slate-100/80 hover:bg-slate-200 text-slate-800 text-sm font-black rounded-lg transition-colors flex items-center justify-center cursor-pointer active:scale-90"
                    >
                      {digit}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={handleNumpadClear}
                    className="w-14 h-11 text-red-600 bg-red-50 hover:bg-red-100 text-[10px] font-black uppercase rounded-lg transition-colors flex items-center justify-center cursor-pointer"
                  >
                    Clear
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNumpadClick('0')}
                    className="w-14 h-11 bg-slate-100/80 hover:bg-slate-200 text-slate-800 text-sm font-black rounded-lg transition-colors flex items-center justify-center cursor-pointer active:scale-90"
                  >
                    0
                  </button>
                  <button
                    type="submit"
                    disabled={pinCode.length < (provider === 'AIRTEL' ? 4 : 5)}
                    className={`w-14 h-11 text-[10px] font-extrabold uppercase rounded-lg transition-colors flex items-center justify-center cursor-pointer text-center ${
                      pinCode.length >= (provider === 'AIRTEL' ? 4 : 5)
                        ? provider === 'AIRTEL'
                          ? 'bg-red-600 text-white hover:bg-red-700 shadow-sm'
                          : 'bg-amber-400 text-slate-900 hover:bg-amber-400 shadow-sm'
                        : 'bg-slate-100 text-slate-300 cursor-not-allowed'
                    }`}
                  >
                    Pay
                  </button>
                </div>

                {/* Secure lock seal status */}
                <div className="flex items-center justify-center gap-1.5 text-slate-400 text-[10px] text-center">
                  <Lock className="w-3.5 h-3.5 text-slate-400" />
                  <span>Encrypted 256-bit Telecom handshake protocols</span>
                </div>

              </form>

            </div>
          )}

          {/* ==================== STEP 3: PLATFORM PROGRESSIVE LOADING DIALOG ==================== */}
          {step === 'processing' && (
            <div className="py-8 space-y-4 text-center animate-fadeIn">
              
              <div className="relative inline-block pb-3">
                <Loader2 className="w-12 h-12 text-indigo-650 animate-spin mx-auto" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-indigo-50 rounded-full"></div>
              </div>

              <div className="space-y-1.5">
                <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-widest">Carrier Handshake In Progress</h4>
                <p className="text-xs text-slate-500 font-medium">
                  {processingStatus}
                </p>
                <div className="max-w-[180px] mx-auto bg-slate-100 h-1.5 rounded-full overflow-hidden mt-2">
                  <div className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 rounded-full animate-pulse w-full"></div>
                </div>
              </div>

              <span className="text-[10px] text-slate-400 italic block pt-3">Please hold your device steady. Do not press confirm keys or refresh the page.</span>

            </div>
          )}

          {/* ==================== STEP 4: CONFIRMED PAYMENT RECEIPT SUCCESS ==================== */}
          {step === 'success' && (
            <div className="space-y-4 animate-scaleUp">
              
              <div className="text-center space-y-2 py-2">
                <div className="w-12 h-12 bg-emerald-50 border border-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-sm">
                  <CheckCircle className="w-6 h-6 animate-pulse" />
                </div>
                <div className="space-y-0.5">
                  <h4 className="text-sm font-black text-slate-900 tracking-tight">Escrow Funds Successfully Cleared</h4>
                  <p className="text-xs text-slate-500">The amount was registered instantly with neutral clearing houses.</p>
                </div>
              </div>

              {/* Secure receipt table */}
              <div className="bg-slate-50 border border-slate-150 rounded-2xl p-4 text-xs space-y-2.5 font-sans">
                <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider block">Official Clearing Voucher</span>
                
                <div className="flex justify-between items-center text-slate-600">
                  <span>Merchant ID</span>
                  <span className="font-mono font-bold text-slate-800">TrustBroker Escrow Desk</span>
                </div>
                <div className="flex justify-between items-center text-slate-600">
                  <span>Telecom Partner</span>
                  <span className="font-bold text-slate-800">{provider === 'MTN' ? 'MTN MoMo Uganda' : 'Airtel Money Uganda'}</span>
                </div>
                <div className="flex justify-between items-center text-slate-600">
                  <span>Originating Mobile</span>
                  <span className="font-mono font-bold text-slate-800">{phoneNumber}</span>
                </div>
                <div className="flex justify-between items-center text-slate-600">
                  <span>Assigned Recipient</span>
                  <span className="font-mono font-bold text-indigo-750">0758010116</span>
                </div>
                <div className="flex justify-between items-center text-slate-600 pt-1 border-t border-slate-200">
                  <span>Processed Value</span>
                  <strong className="font-mono font-bold text-emerald-700">{formatPriceUgx(amount)}</strong>
                </div>
                <div className="flex justify-between items-center text-[10px] text-slate-500 pt-1.5 border-t border-slate-150">
                  <span>Clearing Stamp Ref</span>
                  <span className="font-mono font-medium text-slate-600 select-all bg-slate-200/50 px-1.5 py-0.2 rounded">{transactionId}</span>
                </div>
              </div>

              {/* Close receipt button */}
              <button
                type="button"
                onClick={handleSuccessClose}
                className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black uppercase tracking-widest rounded-xl transition-all text-center shadow-md cursor-pointer flex items-center justify-center gap-1.5 active:scale-95"
              >
                <span>Close Clear Statement</span>
                <CheckCircle className="w-4 h-4" />
              </button>

            </div>
          )}

        </div>

      </div>
    </div>
  );
}

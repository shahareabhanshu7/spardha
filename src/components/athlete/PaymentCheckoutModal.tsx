import React, { useState, useEffect, useRef } from 'react';
import { X, CheckCircle2, ShieldCheck, CreditCard, Building, Smartphone } from 'lucide-react';
import { Event } from '../../types';

interface PaymentCheckoutModalProps {
  isOpen: boolean;
  event: Event | null;
  onClose: () => void;
  onSuccess: (txnId: string) => void;
}

export const PaymentCheckoutModal: React.FC<PaymentCheckoutModalProps> = React.memo(({
  isOpen,
  event,
  onClose,
  onSuccess,
}) => {
  const [method, setMethod] = useState<'upi' | 'card' | 'netbanking'>('upi');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const timer1Ref = useRef<NodeJS.Timeout | null>(null);
  const timer2Ref = useRef<NodeJS.Timeout | null>(null);

  // Clear pending timers on unmount or when modal closes
  useEffect(() => {
    return () => {
      if (timer1Ref.current) clearTimeout(timer1Ref.current);
      if (timer2Ref.current) clearTimeout(timer2Ref.current);
    };
  }, []);

  // Reset state when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setMethod('upi');
      setIsProcessing(false);
      setIsSuccess(false);
    } else {
      if (timer1Ref.current) clearTimeout(timer1Ref.current);
      if (timer2Ref.current) clearTimeout(timer2Ref.current);
    }
  }, [isOpen]);

  if (!isOpen || !event) return null;

  const handlePay = () => {
    setIsProcessing(true);

    if (timer1Ref.current) clearTimeout(timer1Ref.current);
    if (timer2Ref.current) clearTimeout(timer2Ref.current);

    // Simulate 2 second network request
    timer1Ref.current = setTimeout(() => {
      setIsProcessing(false);
      setIsSuccess(true);

      // Simulate success animation before closing
      timer2Ref.current = setTimeout(() => {
        const fakeTxnId = `pay_txn_${Math.floor(100000 + Math.random() * 900000)}`;
        onSuccess(fakeTxnId);
      }, 1500);
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-fade-in">
      <div className="bg-slate-900 rounded-2xl max-w-md w-full shadow-2xl border border-blue-900/40 overflow-hidden relative">
        
        {/* Header */}
        <div className="px-6 py-4 bg-slate-950 border-b border-blue-900/40 flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-100">
            <ShieldCheck className="w-5 h-5 text-cyan-400" />
            <h3 className="font-bold text-sm text-white">Secure Checkout</h3>
          </div>
          {!isProcessing && !isSuccess && (
            <button onClick={onClose} className="p-1 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition-colors cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Content */}
        <div className="p-6">
          {isSuccess ? (
            <div className="py-8 text-center animate-fade-in">
              <div className="w-16 h-16 bg-emerald-950/80 border border-emerald-700/60 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8 text-emerald-400" />
              </div>
              <h4 className="text-lg font-bold text-slate-100 mb-2">Payment Successful!</h4>
              <p className="text-sm text-slate-400">Redirecting to confirmation...</p>
            </div>
          ) : isProcessing ? (
            <div className="py-12 text-center flex flex-col items-center justify-center animate-fade-in">
              <div className="w-10 h-10 border-4 border-slate-800 border-t-cyan-400 rounded-full animate-spin mb-4"></div>
              <h4 className="text-base font-bold text-slate-100 mb-1">Processing Payment...</h4>
              <p className="text-xs text-slate-400">Please do not close or refresh this window.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Order Summary */}
              <div className="text-center pb-6 border-b border-blue-900/30">
                <p className="text-xs font-semibold text-slate-400 mb-1 uppercase tracking-wider">Amount to Pay</p>
                <h2 className="text-3xl font-black text-cyan-400">₹{event.entryFee.toLocaleString('en-IN')}</h2>
                <p className="text-xs text-slate-400 mt-2 line-clamp-1">{event.title}</p>
              </div>

              {/* Payment Methods */}
              <div>
                <p className="text-xs font-bold text-slate-200 mb-3">Select Payment Method</p>
                <div className="space-y-2">
                  <button
                    onClick={() => setMethod('upi')}
                    className={`w-full flex items-center justify-between p-3 border rounded-xl transition-all cursor-pointer ${
                      method === 'upi' ? 'border-cyan-400 bg-blue-950/60 shadow-sm shadow-cyan-500/10' : 'border-blue-900/30 bg-slate-950/60 hover:border-blue-700/50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${method === 'upi' ? 'bg-cyan-500/20 text-cyan-400' : 'bg-slate-800 text-slate-400'}`}>
                        <Smartphone className="w-4 h-4" />
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-semibold text-slate-100">UPI</p>
                        <p className="text-[10px] text-slate-400">GPay, PhonePe, Paytm</p>
                      </div>
                    </div>
                    <div className={`w-4 h-4 rounded-full border-2 ${method === 'upi' ? 'border-cyan-400 bg-cyan-400 relative after:absolute after:inset-1 after:bg-slate-950 after:rounded-full' : 'border-slate-600'}`}></div>
                  </button>

                  <button
                    onClick={() => setMethod('card')}
                    className={`w-full flex items-center justify-between p-3 border rounded-xl transition-all cursor-pointer ${
                      method === 'card' ? 'border-cyan-400 bg-blue-950/60 shadow-sm shadow-cyan-500/10' : 'border-blue-900/30 bg-slate-950/60 hover:border-blue-700/50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${method === 'card' ? 'bg-cyan-500/20 text-cyan-400' : 'bg-slate-800 text-slate-400'}`}>
                        <CreditCard className="w-4 h-4" />
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-semibold text-slate-100">Credit / Debit Card</p>
                        <p className="text-[10px] text-slate-400">Visa, Mastercard, RuPay</p>
                      </div>
                    </div>
                    <div className={`w-4 h-4 rounded-full border-2 ${method === 'card' ? 'border-cyan-400 bg-cyan-400 relative after:absolute after:inset-1 after:bg-slate-950 after:rounded-full' : 'border-slate-600'}`}></div>
                  </button>

                  <button
                    onClick={() => setMethod('netbanking')}
                    className={`w-full flex items-center justify-between p-3 border rounded-xl transition-all cursor-pointer ${
                      method === 'netbanking' ? 'border-cyan-400 bg-blue-950/60 shadow-sm shadow-cyan-500/10' : 'border-blue-900/30 bg-slate-950/60 hover:border-blue-700/50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${method === 'netbanking' ? 'bg-cyan-500/20 text-cyan-400' : 'bg-slate-800 text-slate-400'}`}>
                        <Building className="w-4 h-4" />
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-semibold text-slate-100">Netbanking</p>
                        <p className="text-[10px] text-slate-400">All major Indian banks</p>
                      </div>
                    </div>
                    <div className={`w-4 h-4 rounded-full border-2 ${method === 'netbanking' ? 'border-cyan-400 bg-cyan-400 relative after:absolute after:inset-1 after:bg-slate-950 after:rounded-full' : 'border-slate-600'}`}></div>
                  </button>
                </div>
              </div>

              {/* Action */}
              <button
                onClick={handlePay}
                className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold rounded-xl text-sm shadow-md shadow-blue-500/20 transition-all cursor-pointer"
              >
                Pay ₹{event.entryFee.toLocaleString('en-IN')} Now
              </button>
              
              <p className="text-[10px] text-center text-slate-400 mt-3">
                Powered by a secure simulated gateway. No real charges will be made.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

PaymentCheckoutModal.displayName = 'PaymentCheckoutModal';

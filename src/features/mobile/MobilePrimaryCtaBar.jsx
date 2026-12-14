import React, { useState, useEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import { PhoneCall, Mail, Check, MessageCircle, X } from 'lucide-react';
import { MobileBottomSheet } from './MobileBottomSheet';

/**
 * MobilePrimaryCtaBar Component
 * Sticky bottom quotation action bar with clear 1-primary + 2-secondary hierarchy,
 * native WhatsApp <a> link, and a keyboard-safe single-column swipeable bottom sheet
 * for guest inquiries.
 */
export function MobilePrimaryCtaBar({ authState, activeQuoteId }) {
  const [activeSheet, setActiveSheet] = useState(null); // 'callback' | 'email' | null
  const [callbackSuccess, setCallbackSuccess] = useState(false);
  const [emailSuccess, setEmailSuccess] = useState(false);
  const firstInputRef = useRef(null);

  const [formData, setFormData] = useState({
    name: '',
    businessName: '',
    phone: '',
    email: ''
  });
  const [formErrors, setFormErrors] = useState({});

  const isLoggedIn = authState?.isLoggedIn;


  useEffect(() => {
    if (!callbackSuccess) return;
    const timer = setTimeout(() => setCallbackSuccess(false), 4000);
    return () => clearTimeout(timer);
  }, [callbackSuccess]);

  useEffect(() => {
    if (!emailSuccess) return;
    const timer = setTimeout(() => setEmailSuccess(false), 4000);
    return () => clearTimeout(timer);
  }, [emailSuccess]);

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    `Hello Fabrito, I am interested in fabric quote details for session ${activeQuoteId || 'active'}.`
  )}`;

  const handleEmailClick = () => {
    if (isLoggedIn) {
      setEmailSuccess(true);
    } else {
      flushSync(() => {
        setFormErrors({});
        setActiveSheet('email');
      });
      firstInputRef.current?.focus({ preventScroll: true });
    }
  };

  const handleCallbackClick = () => {
    if (isLoggedIn) {
      setCallbackSuccess(true);
    } else {
      flushSync(() => {
        setFormErrors({});
        setActiveSheet('callback');
      });
      firstInputRef.current?.focus({ preventScroll: true });
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errors = {};

    if (activeSheet === 'callback') {
      if (!formData.phone || formData.phone.trim().length < 6) {
        errors.phone = 'Please enter a valid phone number';
      }
    } else if (activeSheet === 'email') {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!formData.email || !emailRegex.test(formData.email.trim())) {
        errors.email = 'Please enter a valid email address';
      }
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    if (activeSheet === 'callback') {
      setCallbackSuccess(true);
    } else {
      setEmailSuccess(true);
    }

    setActiveSheet(null);
    setFormErrors({});
    setFormData({ name: '', businessName: '', phone: '', email: '' });
  };

  return (
    <>
      {/* Sticky Bottom Bar: 2 Calm Secondary Actions + 1 Dominant Primary CTA */}
      <div className="sticky bottom-0 shrink-0 border-t border-neutral-200/80 bg-white/95 backdrop-blur-md px-3 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] z-20 select-none">
        <div className="flex items-center gap-2">
          {/* Secondary 1: Email Quote */}
          <button
            type="button"
            onClick={handleEmailClick}
            className={`flex-1 min-h-[44px] px-2.5 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              emailSuccess
                ? 'bg-emerald-600 text-white border border-emerald-600'
                : 'bg-white border border-neutral-200/90 text-neutral-800 active:bg-neutral-100'
            }`}
          >
            {emailSuccess ? (
              <>
                <Check className="w-3.5 h-3.5 shrink-0" />
                <span>Sent</span>
              </>
            ) : (
              <>
                <Mail className="w-3.5 h-3.5 text-neutral-600 shrink-0" />
                <span>Email</span>
              </>
            )}
          </button>

          {/* Secondary 2: Native WhatsApp Link */}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 min-h-[44px] px-2.5 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 bg-emerald-50 border border-emerald-200/80 text-emerald-800 active:bg-emerald-100 transition-colors cursor-pointer whitespace-nowrap"
          >
            <MessageCircle className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
            <span>WhatsApp</span>
          </a>

          {/* Primary CTA: Request Callback */}
          <button
            type="button"
            onClick={handleCallbackClick}
            className={`flex-[1.3] min-h-[44px] px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shadow-2xs ${
              callbackSuccess
                ? 'bg-emerald-600 text-white'
                : 'bg-neutral-900 active:bg-neutral-800 text-white'
            }`}
          >
            {callbackSuccess ? (
              <>
                <Check className="w-3.5 h-3.5 shrink-0" />
                <span>Requested</span>
              </>
            ) : (
              <>
                <PhoneCall className="w-3.5 h-3.5 shrink-0" />
                <span>Callback</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Keyboard-Safe Swipeable Bottom Sheet for Guest Inquiries */}
      <MobileBottomSheet
        isOpen={Boolean(activeSheet) && !isLoggedIn}
        onClose={() => setActiveSheet(null)}
        overlayKey={`guest_${activeSheet || 'form'}`}
        ariaLabel={activeSheet === 'email' ? 'Email quotation form' : 'Request callback form'}
      >
        <div className="flex items-start justify-between gap-2 mb-4">
          <div>
            <h3 className="text-base font-semibold text-neutral-900 tracking-tight">
              {activeSheet === 'email' ? 'Email Quotation' : 'Request a Callback'}
            </h3>
            <p className="text-xs text-neutral-500 mt-0.5 leading-relaxed">
              {activeSheet === 'email'
                ? 'Enter your email to receive the full fabric quotation sheet.'
                : 'Share your phone number and our sourcing team will reach out.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveSheet(null)}
            aria-label="Close form"
            className="min-w-[40px] min-h-[40px] -mr-2 -mt-1 rounded-xl flex items-center justify-center text-neutral-500 active:bg-neutral-100 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Single-column stacked 16px inputs for comfortable narrow-phone typing */}
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label htmlFor="mobile-guest-name" className="block text-xs font-medium text-neutral-600 mb-1">
              Your Name
            </label>
            <input
              ref={firstInputRef}
              id="mobile-guest-name"
              type="text"
              name="name"
              autoComplete="name"
              enterKeyHint="next"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="e.g. Ananya Sharma"
              className="w-full h-11 px-3.5 text-base text-neutral-900 bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none focus:ring-1 focus:ring-neutral-900"
            />
          </div>

          <div>
            <label htmlFor="mobile-guest-company" className="block text-xs font-medium text-neutral-600 mb-1">
              Company
            </label>
            <input
              id="mobile-guest-company"
              type="text"
              name="businessName"
              autoComplete="organization"
              enterKeyHint="next"
              value={formData.businessName}
              onChange={handleInputChange}
              placeholder="e.g. Atelier Textiles"
              className="w-full h-11 px-3.5 text-base text-neutral-900 bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none focus:ring-1 focus:ring-neutral-900"
            />
          </div>

          {activeSheet === 'callback' ? (
            <div>
              <label htmlFor="mobile-guest-phone" className="block text-xs font-medium text-neutral-600 mb-1">
                Phone Number *
              </label>
              <input
                id="mobile-guest-phone"
                type="tel"
                name="phone"
                autoComplete="tel"
                enterKeyHint="done"
                value={formData.phone}
                onChange={handleInputChange}
                placeholder="+91 98765 43210"
                className={`w-full h-11 px-3.5 text-base text-neutral-900 rounded-xl focus:bg-white focus:outline-none focus:ring-1 ${
                  formErrors.phone
                    ? 'border border-red-500 ring-1 ring-red-500 bg-red-50/30'
                    : 'bg-neutral-50 border border-neutral-200 focus:ring-neutral-900'
                }`}
              />
              {formErrors.phone && (
                <p className="text-xs text-red-600 mt-1">{formErrors.phone}</p>
              )}
            </div>
          ) : (
            <div>
              <label htmlFor="mobile-guest-email" className="block text-xs font-medium text-neutral-600 mb-1">
                Email Address *
              </label>
              <input
                id="mobile-guest-email"
                type="email"
                name="email"
                autoComplete="email"
                enterKeyHint="done"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="you@company.com"
                className={`w-full h-11 px-3.5 text-base text-neutral-900 rounded-xl focus:bg-white focus:outline-none focus:ring-1 ${
                  formErrors.email
                    ? 'border border-red-500 ring-1 ring-red-500 bg-red-50/30'
                    : 'bg-neutral-50 border border-neutral-200 focus:ring-neutral-900'
                }`}
              />
              {formErrors.email && (
                <p className="text-xs text-red-600 mt-1">{formErrors.email}</p>
              )}
            </div>
          )}

          <button
            type="submit"
            className="w-full h-12 mt-1 rounded-xl text-sm font-semibold text-white bg-neutral-900 active:bg-neutral-800 transition-colors cursor-pointer"
          >
            {activeSheet === 'email' ? 'Send Quotation' : 'Request Callback'}
          </button>
        </form>
      </MobileBottomSheet>
    </>
  );
}

import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, MessageCircle, X } from 'lucide-react';
import { EASE } from '../../animations/easings';
import { animateModalIn } from '../../animations/transitions';
import { CLUB_EVENTS, computeEventTemporalState } from '../../data/events';
import {
  MEMBERSHIP_PLANS,
  calculateMembershipEstimate,
  resolvePlanPrice,
} from '../../data/memberships';
import { trapDialogFocus } from '../../lib/a11y';
import { createEventId, trackEvent } from '../../lib/analytics';
import {
  CrmSubmissionResult,
  buildWhatsappDispatchUrl,
  createIdempotencyKey,
  submitCrmLead,
} from '../../lib/crm';
import {
  FIELD_LIMITS,
  getTodayDateInDouala,
  isPastDateInDouala,
  validateEmail,
  validateFullName,
  validatePhoneNumber,
} from '../../lib/validation';
import { BillingPeriod, BookingContext, BookingRequestType, Lang } from '../../types';
import { useMotionContext } from '../animations/MotionProvider';

interface BookingModalProps {
  isOpen: boolean;
  lang: Lang;
  initialContext: BookingContext | null;
  onClose: () => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  lang,
  initialContext,
  onClose,
}) => {
  const openEvents = CLUB_EVENTS.filter((ev) => computeEventTemporalState(ev).canRegister);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [requestType, setRequestType] = useState<BookingRequestType>('visite');
  const [planId, setPlanId] = useState<'classes' | 'wellness' | 'premium'>('premium');
  const [billingPeriod, setBillingPeriod] = useState<BillingPeriod>('monthly');
  const [isExistingMember, setIsExistingMember] = useState(false);
  const [eventTitle, setEventTitle] = useState<string>(openEvents[0]?.title || '');
  const [desiredDate, setDesiredDate] = useState('');
  const [desiredTime, setDesiredTime] = useState('');
  const [company, setCompany] = useState('');
  const [participants, setParticipants] = useState(lang === 'fr' ? '2 à 7' : '2 to 7');
  const [duration, setDuration] = useState(lang === 'fr' ? '2 heures' : '2 hours');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [acquisitionSource, setAcquisitionSource] = useState('Instagram Fitin Wellness');
  const [notes, setNotes] = useState('');
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const [idempotencyKey, setIdempotencyKey] = useState(() => createIdempotencyKey());

  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<CrmSubmissionResult | null>(null);
  const [fallbackWhatsappUrl, setFallbackWhatsappUrl] = useState<string | null>(null);

  const backdropRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const stepBodyRef = useRef<HTMLDivElement>(null);
  const prevStepRef = useRef<number>(1);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const { reducedMotion, lockScroll } = useMotionContext();

  const clearPersonalFields = useCallback(() => {
    setName('');
    setPhone('');
    setEmail('');
    setNotes('');
    setCompany('');
    setDesiredDate('');
    setDesiredTime('');
    setConsent(false);
    setHoneypot('');
    setConfirmDiscardOpen(false);
  }, []);

  const hasUnsentPersonalData = Boolean(
    !result && (name.trim() || phone.trim() || email.trim() || notes.trim() || company.trim()),
  );

  const handleRequestClose = useCallback(() => {
    if (submitting) return;
    if (hasUnsentPersonalData && !confirmDiscardOpen) {
      setConfirmDiscardOpen(true);
      return;
    }
    clearPersonalFields();
    setResult(null);
    setFallbackWhatsappUrl(null);
    onClose();
  }, [submitting, hasUnsentPersonalData, confirmDiscardOpen, clearPersonalFields, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    setStep(1);
    prevStepRef.current = 1;
    setResult(null);
    setErrorMsg(null);
    setFallbackWhatsappUrl(null);
    setConfirmDiscardOpen(false);
    setIdempotencyKey(createIdempotencyKey());
    setParticipants(lang === 'fr' ? '2 à 7' : '2 to 7');
    setDuration(lang === 'fr' ? '2 heures' : '2 hours');

    const defaultEventTitle = CLUB_EVENTS.find(
      (ev) => computeEventTemporalState(ev).canRegister,
    )?.title;

    if (initialContext) {
      setRequestType(initialContext.type);
      if (initialContext.planId) setPlanId(initialContext.planId);
      if (initialContext.billingPeriod) setBillingPeriod(initialContext.billingPeriod);
      setIsExistingMember(Boolean(initialContext.isExistingMember));
      if (initialContext.eventTitle) {
        setEventTitle(initialContext.eventTitle);
      } else if (defaultEventTitle) {
        setEventTitle(defaultEventTitle);
      }
      if (initialContext.presetLabel) setNotes(initialContext.presetLabel);
    } else {
      setIsExistingMember(false);
      if (defaultEventTitle) setEventTitle(defaultEventTitle);
    }

    trackEvent('booking_start', {
      service_category: initialContext?.type || 'visite',
      plan_id: initialContext?.planId,
      language: lang,
    });
  }, [isOpen, initialContext, lang]);

  useEffect(() => {
    if (!isOpen) return;

    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    lockScroll(true);
    animateModalIn(backdropRef.current, panelRef.current);
    requestAnimationFrame(() => closeBtnRef.current?.focus());

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleRequestClose();
        return;
      }
      trapDialogFocus(panelRef.current, e);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      lockScroll(false);
      lastFocusedRef.current?.focus?.();
    };
  }, [isOpen, lockScroll, handleRequestClose]);

  useEffect(() => {
    if (!isOpen || reducedMotion || !stepBodyRef.current) {
      prevStepRef.current = step;
      return;
    }

    const dir = step >= prevStepRef.current ? 1 : -1;
    prevStepRef.current = step;

    gsap.fromTo(
      stepBodyRef.current,
      { x: dir * 20, opacity: 0 },
      { x: 0, opacity: 1, duration: 0.34, ease: EASE.out, clearProps: 'transform' },
    );
  }, [isOpen, step, result, reducedMotion]);

  if (!isOpen) return null;

  const minDate = getTodayDateInDouala();

  const requestTypes: { key: BookingRequestType; label: Record<Lang, string> }[] = [
    { key: 'visite', label: { fr: 'Visite de FIT IN', en: 'Visit FIT IN' } },
    { key: 'abonnement', label: { fr: 'Abonnement', en: 'Membership' } },
    { key: 'fitness', label: { fr: 'Fitness', en: 'Fitness' } },
    { key: 'wellness', label: { fr: 'Wellness (Sauna & Hammam)', en: 'Wellness (Sauna & Hammam)' } },
    { key: 'clinique', label: { fr: 'Clinique FIT IN (-10 % membres)', en: 'FIT IN Clinic (-10% members)' } },
    { key: 'salle-de-reunion', label: { fr: 'Salle de réunion', en: 'Meeting Room' } },
    { key: 'evenement', label: { fr: 'Événement', en: 'Event' } },
  ];

  const activePlan = MEMBERSHIP_PLANS.find((p) => p.id === planId) || MEMBERSHIP_PLANS[1];
  const resolvedPrice = resolvePlanPrice(activePlan, billingPeriod);
  const estimate = calculateMembershipEstimate(activePlan, billingPeriod, isExistingMember);
  const totalEstimate =
    requestType === 'abonnement' && estimate.totalAmount !== null ? estimate.totalAmount : undefined;

  const selectedServiceLabel =
    requestTypes.find((r) => r.key === requestType)?.label[lang] || requestType;

  const selectedPlanSummary =
    requestType === 'abonnement'
      ? `${activePlan.name} — ${
          resolvedPrice.amount !== null
            ? `${resolvedPrice.amount.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US')} FCFA ${resolvedPrice.unitLabel[lang]} (${
                estimate.renewalRequiresConfirmation
                  ? lang === 'fr'
                    ? 'renouvellement : frais d’inscription à confirmer'
                    : 'renewal: reg. fee to confirm'
                  : estimate.registrationFee === 0
                    ? lang === 'fr'
                      ? 'renouvellement : frais uniques déjà réglés'
                      : 'renewal: one-time fee already paid'
                    : `+ ${(estimate.registrationFee ?? 0).toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US')} FCFA ${lang === 'fr' ? 'inscription' : 'reg.'}`
              })`
            : lang === 'fr'
              ? 'Nous contacter'
              : 'Contact us'
        }`
      : undefined;

  const validateStep2 = (): boolean => {
    setErrorMsg(null);
    if (!validateFullName(name)) {
      setErrorMsg(
        lang === 'fr'
          ? 'Veuillez saisir votre nom complet (au moins 2 caractères).'
          : 'Please enter your full name (at least 2 characters).',
      );
      return false;
    }
    if (!validatePhoneNumber(phone)) {
      setErrorMsg(
        lang === 'fr'
          ? 'Veuillez saisir un numéro de téléphone valide (ex : +237 6XX XX XX XX).'
          : 'Please enter a valid phone number (e.g. +237 6XX XX XX XX).',
      );
      return false;
    }
    if (!validateEmail(email)) {
      setErrorMsg(
        lang === 'fr'
          ? 'Veuillez saisir une adresse email valide.'
          : 'Please enter a valid email address.',
      );
      return false;
    }
    if (desiredDate && isPastDateInDouala(desiredDate)) {
      setErrorMsg(
        lang === 'fr'
          ? 'La date souhaitée ne peut pas être antérieure à aujourd’hui.'
          : 'Preferred date cannot be in the past.',
      );
      return false;
    }
    if (notes.trim().length > FIELD_LIMITS.messageMax) {
      setErrorMsg(
        lang === 'fr'
          ? `Votre message ne doit pas dépasser ${FIELD_LIMITS.messageMax} caractères.`
          : `Notes must not exceed ${FIELD_LIMITS.messageMax} characters.`,
      );
      return false;
    }
    return true;
  };

  const buildCurrentWhatsappFallback = () => {
    return buildWhatsappDispatchUrl({
      idempotencyKey,
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      serviceType: requestType,
      selectedService: selectedServiceLabel,
      selectedPlan: selectedPlanSummary,
      selectedEvent: requestType === 'evenement' && eventTitle ? eventTitle : undefined,
      desiredDate: [desiredDate, desiredTime].filter(Boolean).join(' · ') || undefined,
      company: requestType === 'salle-de-reunion' ? company.trim() || undefined : undefined,
      participants: requestType === 'salle-de-reunion' ? participants : undefined,
      duration: requestType === 'salle-de-reunion' ? duration : undefined,
      message: notes.trim() || undefined,
      totalAmountFcfa: totalEstimate,
      acquisitionSource,
      sourcePage: typeof window !== 'undefined' ? window.location.pathname : '/',
      attribution: {
        firstSource: acquisitionSource,
        lastSource: acquisitionSource,
        landingPage: '/',
        conversionPage: typeof window !== 'undefined' ? window.location.pathname : '/',
        utmParams: {},
      },
      utmParams: {},
      submittedAt: new Date().toISOString(),
      consent,
      language: lang,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (!validateStep2()) return;

    if (requestType === 'evenement' && openEvents.length > 0 && !eventTitle) {
      setErrorMsg(
        lang === 'fr'
          ? 'Veuillez sélectionner un événement ouvert aux inscriptions.'
          : 'Please select an event open for registration.',
      );
      return;
    }

    if (!consent) {
      setErrorMsg(
        lang === 'fr'
          ? 'Veuillez confirmer votre accord pour que l’équipe FIT IN vous réponde.'
          : 'Please accept contact consent so FIT IN reception can reply.',
      );
      return;
    }

    setSubmitting(true);
    setFallbackWhatsappUrl(null);
    const eventId = createEventId();

    try {
      const res = await submitCrmLead({
        idempotencyKey,
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        serviceType: requestType,
        selectedService: selectedServiceLabel,
        selectedPlan: selectedPlanSummary,
        selectedEvent: requestType === 'evenement' && eventTitle ? eventTitle : undefined,
        desiredDate: [desiredDate, desiredTime].filter(Boolean).join(' · ') || undefined,
        company: requestType === 'salle-de-reunion' ? company.trim() || undefined : undefined,
        participants: requestType === 'salle-de-reunion' ? participants : undefined,
        duration: requestType === 'salle-de-reunion' ? duration : undefined,
        message: notes.trim() || undefined,
        totalAmountFcfa: totalEstimate,
        acquisitionSource,
        consent,
        language: lang,
        website: honeypot,
      });

      if (res.mode === 'crm_saved') {
        trackEvent('generate_lead', {
          service_category: requestType,
          plan_id: requestType === 'abonnement' ? planId : undefined,
          billing_period: requestType === 'abonnement' ? billingPeriod : undefined,
          source: acquisitionSource,
          language: lang,
          event_id: eventId,
        });
        if (requestType === 'evenement' && eventTitle) {
          trackEvent('event_registration_request', {
            event_title: eventTitle,
            language: lang,
            event_id: eventId,
          });
        }
      } else {
        trackEvent('booking_prepared', {
          service_category: requestType,
          plan_id: requestType === 'abonnement' ? planId : undefined,
          billing_period: requestType === 'abonnement' ? billingPeriod : undefined,
          language: lang,
        });
        if (requestType === 'evenement' && eventTitle) {
          trackEvent('event_registration_request', {
            event_title: eventTitle,
            language: lang,
          });
        }
      }

      clearPersonalFields();
      setResult(res);
    } catch {
      setFallbackWhatsappUrl(buildCurrentWhatsappFallback());
      setErrorMsg(
        lang === 'fr'
          ? 'Serveur momentanément indisponible. Votre saisie est conservée : utilisez le bouton WhatsApp ci-dessous pour transmettre votre demande directement à la réception.'
          : 'Server temporarily unavailable. Your entered details are preserved: use the WhatsApp button below to send your request directly to reception.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const progressRatio = result ? 1 : step / 3;

  return (
    <div
      ref={backdropRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#080808]/75 sm:p-4 backdrop-blur-sm"
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label={lang === 'fr' ? 'Fermer la fenêtre' : 'Close dialog'}
        onClick={handleRequestClose}
        className="absolute inset-0 h-full w-full cursor-default"
      />
      <div
        ref={panelRef}
        className="relative z-10 flex max-h-[94vh] w-full sm:max-w-2xl flex-col overflow-hidden rounded-t-[28px] sm:rounded-[28px] bg-white dark:bg-[#101625] text-[#080808] dark:text-[#F4F6FB] border border-transparent dark:border-white/10 shadow-2xl"
      >
        {/* Top Modal Header + Progress Bar */}
        <div className="relative flex items-start justify-between gap-4 border-b border-[#080808]/10 dark:border-white/10 px-6 py-5 sm:px-8">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#2463BF] dark:text-[#7BB0FF]">
              FIT IN INTERNATIONAL · {lang === 'fr' ? `ÉTAPE ${step} / 3` : `STEP ${step} / 3`}
            </p>
            <h2 id="booking-modal-title" className="mt-1 text-2xl font-light tracking-tight">
              {lang === 'fr' ? 'Préparer votre demande' : 'Prepare Your Request'}
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={handleRequestClose}
            aria-label={lang === 'fr' ? 'Fermer' : 'Close'}
            className="rounded-full border border-[#080808]/15 dark:border-white/20 p-2.5 text-[#080808] dark:text-[#F4F6FB] hover:bg-[#F2F2F4] dark:hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2463BF]"
          >
            <X className="h-4 w-4" />
          </button>

          <div
            aria-hidden="true"
            className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#080808]/5 dark:bg-white/10"
          >
            <div
              className="h-full bg-[#2463BF] dark:bg-[#7BB0FF] origin-left transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{ transform: `scaleX(${progressRatio})` }}
            />
          </div>
        </div>

        {/* Unsent data discard confirmation bar */}
        {confirmDiscardOpen && (
          <div
            role="alertdialog"
            aria-label={lang === 'fr' ? 'Confirmer la fermeture' : 'Confirm discard'}
            className="border-b border-amber-500/25 bg-amber-50 dark:bg-amber-950/40 px-6 py-3.5 sm:px-8 flex flex-wrap items-center justify-between gap-3 text-xs"
          >
            <p className="text-amber-950 dark:text-amber-200">
              {lang === 'fr'
                ? 'Des informations non envoyées ont été saisies. Souhaitez-vous fermer et les effacer ?'
                : 'You have unsent form details. Close and clear your entered information?'}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmDiscardOpen(false)}
                className="rounded-full border border-[#080808]/15 dark:border-white/20 bg-white dark:bg-[#141B2D] px-3.5 py-1.5 font-medium cursor-pointer"
              >
                {lang === 'fr' ? 'Continuer la saisie' : 'Keep editing'}
              </button>
              <button
                type="button"
                onClick={() => {
                  clearPersonalFields();
                  onClose();
                }}
                className="rounded-full bg-[#081B48] dark:bg-[#2463BF] px-3.5 py-1.5 font-medium text-white cursor-pointer"
              >
                {lang === 'fr' ? 'Effacer & fermer' : 'Discard & close'}
              </button>
            </div>
          </div>
        )}

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 py-6 sm:px-8">
          <div ref={stepBodyRef}>
            {result ? (
              <div className="space-y-5">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-6 w-6 shrink-0 text-[#2463BF] dark:text-[#7BB0FF] mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-mono text-[11px] uppercase text-[#2463BF] dark:text-[#7BB0FF]">
                      {result.mode === 'crm_saved'
                        ? lang === 'fr'
                          ? `DEMANDE ENREGISTRÉE DANS LE CRM · ${result.leadId}`
                          : `SAVED TO CRM · ${result.leadId}`
                        : lang === 'fr'
                          ? 'FORMULAIRE PRÉPARÉ — ENVOI WHATSAPP REQUIS'
                          : 'FORM PREPARED — WHATSAPP SEND REQUIRED'}
                    </p>
                    <h3 className="mt-1 text-xl font-medium text-[#080808] dark:text-[#F4F6FB]">
                      {lang === 'fr'
                        ? `Merci ${result.payload.name}`
                        : `Thank you, ${result.payload.name}`}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#5E626E] dark:text-[#94A3B8]">
                      {result.message}
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#F2F2F4] dark:bg-[#182035] p-4 text-xs text-[#363942] dark:text-[#CBD5E1] space-y-1.5">
                  <p>
                    <strong>{lang === 'fr' ? 'Type :' : 'Type:'}</strong> {result.payload.selectedService}
                  </p>
                  {result.payload.selectedPlan && (
                    <p>
                      <strong>{lang === 'fr' ? 'Formule :' : 'Plan:'}</strong> {result.payload.selectedPlan}
                    </p>
                  )}
                  {result.payload.selectedEvent && (
                    <p>
                      <strong>{lang === 'fr' ? 'Événement :' : 'Event:'}</strong> {result.payload.selectedEvent}
                    </p>
                  )}
                  {result.payload.desiredDate && (
                    <p>
                      <strong>{lang === 'fr' ? 'Créneau souhaité :' : 'Preferred slot:'}</strong>{' '}
                      {result.payload.desiredDate}
                    </p>
                  )}
                </div>

                <p className="text-[11px] text-[#5E626E] dark:text-[#94A3B8]">
                  {lang === 'fr'
                    ? 'Note : l’ouverture de WhatsApp ne constitue pas une confirmation automatique de réservation. Vous devrez valider l’envoi du message dans WhatsApp ; notre réception vous répondra ensuite.'
                    : 'Note: opening WhatsApp does not automatically confirm a booking. You will need to send the pre-filled message yourself in WhatsApp; our reception team will then reply to confirm.'}
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={result.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackEvent('click_whatsapp', {
                        action_location: 'booking_result',
                        service_category: requestType,
                        language: lang,
                      })
                    }
                    className="inline-flex items-center gap-2 rounded-full bg-[#081B48] dark:bg-[#2463BF] px-6 py-3 text-xs font-medium text-white hover:bg-[#2463BF] dark:hover:bg-[#3A7AE0] transition-colors"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {lang === 'fr'
                        ? 'Ouvrir WhatsApp pour envoyer (+237 682 98 65 55)'
                        : 'Open WhatsApp to Send (+237 682 98 65 55)'}
                    </span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setResult(null);
                      onClose();
                    }}
                    className="rounded-full border border-[#080808]/15 dark:border-white/20 px-5 py-3 text-xs font-medium text-[#080808] dark:text-[#F4F6FB] hover:bg-[#F2F2F4] dark:hover:bg-white/10 cursor-pointer"
                  >
                    {lang === 'fr' ? 'Fermer' : 'Close'}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                {/* Honeypot anti-spam field */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="bk-website">Website</label>
                  <input
                    id="bk-website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>

                {/* STEP 1: Service & Options */}
                {step === 1 && (
                  <div className="space-y-6">
                    <div>
                      <p className="text-xs font-mono uppercase tracking-wider text-[#8A8D98] dark:text-[#7F8BA3] mb-3">
                        {lang === 'fr' ? '1. Objet de votre demande' : '1. Select your request'}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {requestTypes.map((item) => {
                          const active = requestType === item.key;
                          return (
                            <button
                              key={item.key}
                              type="button"
                              onClick={() => setRequestType(item.key)}
                              className={`rounded-full px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[#081B48] dark:bg-[#2463BF] text-white'
                                  : 'bg-[#F2F2F4] dark:bg-[#182035] text-[#080808] dark:text-[#E2E8F0] hover:bg-[#080808]/10 dark:hover:bg-white/10'
                              }`}
                            >
                              {item.label[lang]}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {requestType === 'abonnement' && (
                      <div className="space-y-4 rounded-2xl bg-[#F2F2F4] dark:bg-[#182035] p-4 sm:p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-medium text-[#080808] dark:text-[#F4F6FB]">
                            {lang === 'fr' ? 'Formule & périodicité' : 'Plan & periodicity'}
                          </span>
                          <div className="inline-flex rounded-full bg-white dark:bg-[#0A0F1C] p-1 border border-[#080808]/8 dark:border-white/10">
                            {(['monthly', 'semiannual', 'annual'] as BillingPeriod[]).map((p) => (
                              <button
                                key={p}
                                type="button"
                                onClick={() => setBillingPeriod(p)}
                                className={`rounded-full px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                                  billingPeriod === p
                                    ? 'bg-[#080808] dark:bg-[#2463BF] text-white'
                                    : 'text-[#5E626E] dark:text-[#94A3B8]'
                                }`}
                              >
                                {p === 'monthly'
                                  ? lang === 'fr'
                                    ? 'Mensuel'
                                    : 'Monthly'
                                  : p === 'semiannual'
                                    ? lang === 'fr'
                                      ? 'Semestriel'
                                      : '6 Mos'
                                    : lang === 'fr'
                                      ? 'Annuel'
                                      : 'Annual'}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="grid gap-2.5 sm:grid-cols-3">
                          {MEMBERSHIP_PLANS.map((plan) => {
                            const pInfo = resolvePlanPrice(plan, billingPeriod);
                            const active = planId === plan.id;
                            return (
                              <button
                                key={plan.id}
                                type="button"
                                onClick={() => setPlanId(plan.id)}
                                className={`rounded-xl p-3.5 text-left transition-all cursor-pointer border ${
                                  active
                                    ? 'bg-[#080808] dark:bg-[#2463BF] text-white border-[#080808] dark:border-[#2463BF]'
                                    : 'bg-white dark:bg-[#101625] text-[#080808] dark:text-[#F4F6FB] border-[#080808]/10 dark:border-white/12'
                                }`}
                              >
                                <p className="text-xs font-medium">{plan.name}</p>
                                <p className="mt-1 text-sm font-semibold tabular-nums">
                                  {pInfo.amount !== null
                                    ? `${pInfo.amount.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US')} FCFA`
                                    : lang === 'fr'
                                      ? 'Nous contacter'
                                      : 'Contact us'}
                                </p>
                                <p
                                  className={`mt-1 text-[10px] ${
                                    active ? 'text-white/70' : 'text-[#8A8D98] dark:text-[#7F8BA3]'
                                  }`}
                                >
                                  +{plan.registrationFee.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US')} FCFA{' '}
                                  {lang === 'fr' ? 'inscr.' : 'reg.'}
                                </p>
                              </button>
                            );
                          })}
                        </div>

                        <label className="inline-flex items-center gap-2.5 text-xs text-[#080808] dark:text-[#E2E8F0] cursor-pointer select-none pt-1">
                          <input
                            type="checkbox"
                            checked={isExistingMember}
                            onChange={(e) => setIsExistingMember(e.target.checked)}
                            className="h-4 w-4 rounded accent-[#081B48] dark:accent-[#2463BF]"
                          />
                          <span>
                            {lang === 'fr'
                              ? 'Déjà membre (renouvellement)'
                              : 'Existing member (renewal)'}
                          </span>
                        </label>
                      </div>
                    )}

                    {requestType === 'evenement' && (
                      <div>
                        {openEvents.length > 0 ? (
                          <>
                            <label htmlFor="bk-event" className="block text-xs font-medium text-[#080808] dark:text-[#E2E8F0] mb-1.5">
                              {lang === 'fr' ? 'Événement concerné' : 'Selected Event'}
                            </label>
                            <select
                              id="bk-event"
                              value={eventTitle}
                              onChange={(e) => setEventTitle(e.target.value)}
                              className="w-full rounded-xl border border-[#080808]/15 dark:border-white/15 bg-[#F2F2F4] dark:bg-[#0A0F1C] px-3.5 py-2.5 text-sm text-[#080808] dark:text-[#F4F6FB]"
                            >
                              {openEvents.map((ev) => (
                                <option key={ev.id} value={ev.title}>
                                  {ev.title} — {ev.dateDisplay[lang]}
                                </option>
                              ))}
                            </select>
                          </>
                        ) : (
                          <p className="rounded-xl bg-[#F2F2F4] dark:bg-[#182035] p-4 text-xs leading-relaxed text-[#5E626E] dark:text-[#94A3B8]">
                            {lang === 'fr'
                              ? 'Aucune inscription événementielle ouverte pour le moment (les éditions précédentes sont clôturées). Vous pouvez utiliser ce formulaire pour demander des informations sur les prochaines éditions.'
                              : 'No event registrations are currently open (previous editions have concluded). You can use this form to request updates on upcoming editions.'}
                          </p>
                        )}
                      </div>
                    )}

                    {requestType === 'clinique' && (
                      <p className="rounded-xl bg-[#F2F2F4] dark:bg-[#182035] p-4 text-xs leading-relaxed text-[#5E626E] dark:text-[#94A3B8]">
                        {lang === 'fr'
                          ? 'Demande de contact ou de rendez-vous pour la Clinique FIT IN (infusions de vitamines, suppléments, blanchiment dentaire). Remise membre de 10 % selon conditions. Merci de ne saisir aucune information médicale sensible ici.'
                          : 'Contact or appointment request for the FIT IN Clinic (vitamin infusions, supplements, teeth whitening). 10% member privilege subject to terms. Please do not enter sensitive medical information here.'}
                      </p>
                    )}

                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          trackEvent('booking_step_complete', {
                            service_category: requestType,
                            step_number: 1,
                            language: lang,
                          });
                          setStep(2);
                        }}
                        className="group inline-flex items-center gap-2 rounded-full bg-[#081B48] dark:bg-[#2463BF] px-6 py-3 text-xs font-medium text-white hover:bg-[#2463BF] dark:hover:bg-[#3A7AE0] transition-colors cursor-pointer"
                      >
                        <span>{lang === 'fr' ? 'Continuer' : 'Continue'}</span>
                        <ArrowRight
                          className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 2: Schedule & Contact Details */}
                {step === 2 && (
                  <div className="space-y-4">
                    <div className="grid gap-3.5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="bk-date" className="block text-xs font-medium text-[#080808] dark:text-[#E2E8F0] mb-1">
                          {lang === 'fr' ? 'Date souhaitée' : 'Preferred date'}
                        </label>
                        <input
                          id="bk-date"
                          type="date"
                          min={minDate}
                          value={desiredDate}
                          onChange={(e) => setDesiredDate(e.target.value)}
                          className="w-full rounded-xl border border-[#080808]/15 dark:border-white/15 bg-white dark:bg-[#0A0F1C] px-3.5 py-2.5 text-sm text-[#080808] dark:text-[#F4F6FB] focus:border-[#081B48] dark:focus:border-[#7BB0FF] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="bk-time" className="block text-xs font-medium text-[#080808] dark:text-[#E2E8F0] mb-1">
                          {lang === 'fr' ? 'Créneau souhaité' : 'Preferred time'}
                        </label>
                        <input
                          id="bk-time"
                          type="text"
                          maxLength={40}
                          value={desiredTime}
                          onChange={(e) => setDesiredTime(e.target.value)}
                          placeholder={lang === 'fr' ? 'Ex : 10h00 ou Matinée' : 'e.g. 10:00 AM'}
                          className="w-full rounded-xl border border-[#080808]/15 dark:border-white/15 bg-white dark:bg-[#0A0F1C] px-3.5 py-2.5 text-sm text-[#080808] dark:text-[#F4F6FB] focus:border-[#081B48] dark:focus:border-[#7BB0FF] focus:outline-none"
                        />
                      </div>
                    </div>

                    {requestType === 'salle-de-reunion' && (
                      <div className="grid gap-3.5 sm:grid-cols-3 rounded-2xl bg-[#F2F2F4] dark:bg-[#182035] p-4">
                        <div>
                          <label htmlFor="bk-company" className="block text-xs font-medium mb-1">
                            {lang === 'fr' ? 'Entreprise' : 'Company'}
                          </label>
                          <input
                            id="bk-company"
                            type="text"
                            maxLength={FIELD_LIMITS.companyMax}
                            value={company}
                            onChange={(e) => setCompany(e.target.value)}
                            className="w-full rounded-xl border border-[#080808]/15 dark:border-white/15 bg-white dark:bg-[#0A0F1C] px-3 py-2 text-sm text-[#080808] dark:text-[#F4F6FB]"
                          />
                        </div>
                        <div>
                          <label htmlFor="bk-part" className="block text-xs font-medium mb-1">
                            {lang === 'fr' ? 'Participants (max 7)' : 'Participants (max 7)'}
                          </label>
                          <input
                            id="bk-part"
                            type="text"
                            maxLength={40}
                            value={participants}
                            onChange={(e) => setParticipants(e.target.value)}
                            className="w-full rounded-xl border border-[#080808]/15 dark:border-white/15 bg-white dark:bg-[#0A0F1C] px-3 py-2 text-sm text-[#080808] dark:text-[#F4F6FB]"
                          />
                        </div>
                        <div>
                          <label htmlFor="bk-dur" className="block text-xs font-medium mb-1">
                            {lang === 'fr' ? 'Durée' : 'Duration'}
                          </label>
                          <input
                            id="bk-dur"
                            type="text"
                            maxLength={40}
                            value={duration}
                            onChange={(e) => setDuration(e.target.value)}
                            className="w-full rounded-xl border border-[#080808]/15 dark:border-white/15 bg-white dark:bg-[#0A0F1C] px-3 py-2 text-sm text-[#080808] dark:text-[#F4F6FB]"
                          />
                        </div>
                      </div>
                    )}

                    <div className="grid gap-3.5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="bk-name" className="block text-xs font-medium mb-1">
                          {lang === 'fr' ? 'Nom complet *' : 'Full name *'}
                        </label>
                        <input
                          id="bk-name"
                          type="text"
                          required
                          maxLength={FIELD_LIMITS.nameMax}
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="w-full rounded-xl border border-[#080808]/15 dark:border-white/15 bg-white dark:bg-[#0A0F1C] px-3.5 py-2.5 text-sm text-[#080808] dark:text-[#F4F6FB] focus:border-[#081B48] dark:focus:border-[#7BB0FF] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="bk-phone" className="block text-xs font-medium mb-1">
                          {lang === 'fr' ? 'Téléphone / WhatsApp *' : 'Phone / WhatsApp *'}
                        </label>
                        <input
                          id="bk-phone"
                          type="tel"
                          required
                          maxLength={FIELD_LIMITS.phoneMax}
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+237 6XX XX XX XX"
                          className="w-full rounded-xl border border-[#080808]/15 dark:border-white/15 bg-white dark:bg-[#0A0F1C] px-3.5 py-2.5 text-sm text-[#080808] dark:text-[#F4F6FB] focus:border-[#081B48] dark:focus:border-[#7BB0FF] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid gap-3.5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="bk-email" className="block text-xs font-medium mb-1">
                          Email *
                        </label>
                        <input
                          id="bk-email"
                          type="email"
                          required
                          maxLength={FIELD_LIMITS.emailMax}
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full rounded-xl border border-[#080808]/15 dark:border-white/15 bg-white dark:bg-[#0A0F1C] px-3.5 py-2.5 text-sm text-[#080808] dark:text-[#F4F6FB] focus:border-[#081B48] dark:focus:border-[#7BB0FF] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="bk-src" className="block text-xs font-medium mb-1">
                          {lang === 'fr' ? 'Comment nous avez-vous connu ?' : 'How did you find us?'}
                        </label>
                        <select
                          id="bk-src"
                          value={acquisitionSource}
                          onChange={(e) => setAcquisitionSource(e.target.value)}
                          className="w-full rounded-xl border border-[#080808]/15 dark:border-white/15 bg-white dark:bg-[#0A0F1C] px-3.5 py-2.5 text-sm text-[#080808] dark:text-[#F4F6FB] focus:border-[#081B48] dark:focus:border-[#7BB0FF] focus:outline-none"
                        >
                          <option value="Instagram Fitin Wellness">Instagram Fitin Wellness</option>
                          <option value="Facebook">Facebook</option>
                          <option value="TikTok">TikTok</option>
                          <option value="Recommandation">Recommandation / Referral</option>
                          <option value="Google">Google</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="bk-notes" className="block text-xs font-medium mb-1">
                        {lang === 'fr' ? 'Précisions (optionnel)' : 'Additional notes (optional)'}
                      </label>
                      <textarea
                        id="bk-notes"
                        rows={2}
                        maxLength={FIELD_LIMITS.messageMax}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="w-full rounded-xl border border-[#080808]/15 dark:border-white/15 bg-white dark:bg-[#0A0F1C] px-3.5 py-2 text-sm text-[#080808] dark:text-[#F4F6FB] focus:border-[#081B48] dark:focus:border-[#7BB0FF] focus:outline-none"
                      />
                    </div>

                    {errorMsg && (
                      <p role="alert" className="rounded-xl bg-red-50 dark:bg-red-950/50 border border-transparent dark:border-red-500/30 px-4 py-2.5 text-xs text-red-700 dark:text-red-300">
                        {errorMsg}
                      </p>
                    )}

                    <div className="flex items-center justify-between pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          setErrorMsg(null);
                          setStep(1);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#080808]/15 dark:border-white/20 px-5 py-2.5 text-xs font-medium cursor-pointer hover:bg-[#F2F2F4] dark:hover:bg-white/10 transition-colors"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{lang === 'fr' ? 'Retour' : 'Back'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (validateStep2()) {
                            trackEvent('booking_step_complete', {
                              service_category: requestType,
                              step_number: 2,
                              language: lang,
                            });
                            setStep(3);
                          }
                        }}
                        className="group inline-flex items-center gap-2 rounded-full bg-[#081B48] dark:bg-[#2463BF] px-6 py-3 text-xs font-medium text-white hover:bg-[#2463BF] dark:hover:bg-[#3A7AE0] transition-colors cursor-pointer"
                      >
                        <span>{lang === 'fr' ? 'Récapitulatif' : 'Review'}</span>
                        <ArrowRight
                          className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 3: Summary & Honest Submit */}
                {step === 3 && (
                  <div className="space-y-5">
                    <div className="rounded-2xl bg-[#F2F2F4] dark:bg-[#182035] p-5 text-xs space-y-2 text-[#363942] dark:text-[#CBD5E1]">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-[#2463BF] dark:text-[#7BB0FF]">
                        {lang === 'fr' ? 'RÉCAPITULATIF DE VOTRE DEMANDE' : 'REQUEST SUMMARY'}
                      </p>
                      <p>
                        <strong>{lang === 'fr' ? 'Objet :' : 'Request:'}</strong> {selectedServiceLabel}
                      </p>
                      {selectedPlanSummary && (
                        <p>
                          <strong>{lang === 'fr' ? 'Formule :' : 'Plan:'}</strong> {selectedPlanSummary}
                        </p>
                      )}
                      {totalEstimate !== undefined && (
                        <p className="text-sm font-semibold text-[#081B48] dark:text-[#7BB0FF] tabular-nums">
                          {isExistingMember
                            ? lang === 'fr'
                              ? 'Total renouvellement :'
                              : 'Renewal Estimate:'
                            : lang === 'fr'
                              ? 'Total estimé 1er jour :'
                              : 'Day-1 Estimate:'}{' '}
                          {totalEstimate.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US')} FCFA
                        </p>
                      )}
                      <p>
                        <strong>{lang === 'fr' ? 'Contact :' : 'Contact:'}</strong> {name || '—'} ·{' '}
                        {phone || '—'} · {email || '—'}
                      </p>
                      {(desiredDate || desiredTime) && (
                        <p>
                          <strong>{lang === 'fr' ? 'Créneau souhaité :' : 'Preferred slot:'}</strong>{' '}
                          {[desiredDate, desiredTime].filter(Boolean).join(' · ')}
                        </p>
                      )}
                    </div>

                    <label className="flex items-start gap-2.5 text-xs text-[#363942] dark:text-[#CBD5E1] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={consent}
                        onChange={(e) => setConsent(e.target.checked)}
                        className="mt-0.5 h-4 w-4 rounded accent-[#081B48] dark:accent-[#2463BF]"
                      />
                      <span>
                        {lang === 'fr'
                          ? 'J’accepte que FIT IN International utilise ces informations pour traiter ma demande. Il s’agit d’une demande de disponibilité/inscription à confirmer par la réception.'
                          : 'I agree for FIT IN International to process this inquiry. Final slot availability is confirmed by our reception team.'}
                      </span>
                    </label>

                    {errorMsg && (
                      <div role="alert" className="rounded-xl bg-red-50 dark:bg-red-950/50 border border-transparent dark:border-red-500/30 px-4 py-3 text-xs text-red-700 dark:text-red-300 space-y-3">
                        <p>{errorMsg}</p>
                        {fallbackWhatsappUrl && (
                          <a
                            href={fallbackWhatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() =>
                              trackEvent('click_whatsapp', {
                                action_location: 'booking_error_fallback',
                                service_category: requestType,
                                language: lang,
                              })
                            }
                            className="inline-flex items-center gap-2 rounded-full bg-[#081B48] dark:bg-[#2463BF] px-4 py-2 text-xs font-medium text-white"
                          >
                            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>
                              {lang === 'fr'
                                ? 'Envoyer ma demande sur WhatsApp (+237 682 98 65 55)'
                                : 'Send Request on WhatsApp (+237 682 98 65 55)'}
                            </span>
                          </a>
                        )}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#080808]/15 dark:border-white/20 px-5 py-2.5 text-xs font-medium cursor-pointer hover:bg-[#F2F2F4] dark:hover:bg-white/10 transition-colors"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{lang === 'fr' ? 'Modifier' : 'Edit'}</span>
                      </button>

                      <button
                        type="submit"
                        disabled={submitting}
                        className="inline-flex items-center gap-2 rounded-full bg-[#081B48] dark:bg-[#2463BF] px-7 py-3 text-xs font-medium text-white hover:bg-[#2463BF] dark:hover:bg-[#3A7AE0] disabled:opacity-70 transition-colors cursor-pointer"
                      >
                        {submitting ? (
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        ) : (
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        )}
                        <span>
                          {lang === 'fr' ? 'Préparer & Envoyer' : 'Submit Request'}
                        </span>
                      </button>
                    </div>
                  </div>
                )}
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

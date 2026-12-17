import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Loader2,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { SCROLL_DEFAULTS } from '../animations/config';
import { EASE } from '../animations/easings';
import { createHairlineDraw } from '../animations/scroll';
import { localizePath } from '../config/routes';
import { MEDIA_ASSETS } from '../config/media';
import { CONTACT_INFO } from '../data/contact';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { createEventId, trackEvent } from '../lib/analytics';
import {
  CrmSubmissionResult,
  buildWhatsappDispatchUrl,
  captureAndGetAttribution,
  createIdempotencyKey,
  submitCrmLead,
} from '../lib/crm';
import {
  FIELD_LIMITS,
  validateEmail,
  validateFullName,
  validatePhoneNumber,
} from '../lib/validation';
import { BookingContext, Lang } from '../types';
import { SEOHead } from '../components/shared/SEOHead';
import { PageHero } from '../components/animations/PageHero';
import { AnimatedText } from '../components/animations/AnimatedText';
import { MagneticButton } from '../components/animations/MagneticButton';
import { useMotionContext } from '../components/animations/MotionProvider';

gsap.registerPlugin(ScrollTrigger);

interface ContactPageProps {
  lang: Lang;
  onOpenBooking: (ctx: BookingContext) => void;
}

const CONTACT_SERVICES: { key: string; label: Record<Lang, string> }[] = [
  { key: 'general', label: { fr: 'Renseignement général', en: 'General Inquiry' } },
  { key: 'fitness', label: { fr: 'Fitness & Cours collectifs', en: 'Fitness & Group Classes' } },
  { key: 'wellness', label: { fr: 'Wellness (Sauna & Hammam)', en: 'Wellness (Sauna & Hammam)' } },
  { key: 'clinique', label: { fr: 'Clinique FIT IN (-10 % membres)', en: 'FIT IN Clinic (-10% members)' } },
  { key: 'coffee', label: { fr: 'Coffee Shop & Lobby', en: 'Coffee Shop & Lobby' } },
  { key: 'meeting', label: { fr: 'Salle de réunion (7 places)', en: '7-Seat Meeting Room' } },
  { key: 'membership', label: { fr: 'Abonnements (Classes, Wellness, Premium)', en: 'Memberships (Classes, Wellness, Premium)' } },
  { key: 'events', label: { fr: 'Événements & Partenariats', en: 'Events & Partnerships' } },
];

export const ContactPage: React.FC<ContactPageProps> = ({ lang, onOpenBooking }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [serviceKey, setServiceKey] = useState<string>('general');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const [idempotencyKey, setIdempotencyKey] = useState(() => createIdempotencyKey());

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fallbackWhatsappUrl, setFallbackWhatsappUrl] = useState<string | null>(null);
  const [result, setResult] = useState<CrmSubmissionResult | null>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const confirmationRef = useRef<HTMLDivElement>(null);
  const { reducedMotion } = useMotionContext();

  useScrollAnimation(pageRef, () => {
    gsap.fromTo(
      '.contact-info-row',
      { y: 18, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        stagger: 0.08,
        duration: 0.6,
        ease: EASE.out,
        clearProps: 'transform',
        scrollTrigger: { trigger: '.contact-info-col', start: SCROLL_DEFAULTS.start, once: true },
      },
    );

    const hairlineEl = pageRef.current?.querySelector('.contact-hairline');
    const infoColEl = pageRef.current?.querySelector('.contact-info-col');
    if (hairlineEl && infoColEl) {
      createHairlineDraw(hairlineEl, infoColEl, 0.1);
    }

    gsap.fromTo(
      '.contact-form-panel',
      { y: 24, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.72,
        ease: EASE.outCrisp,
        clearProps: 'transform',
        scrollTrigger: { trigger: '.contact-form-panel', start: SCROLL_DEFAULTS.start, once: true },
      },
    );

    gsap.fromTo(
      '.contact-bottom-card',
      { y: 24, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        stagger: 0.1,
        duration: 0.68,
        ease: EASE.out,
        clearProps: 'transform',
        scrollTrigger: { trigger: '.contact-bottom-grid', start: SCROLL_DEFAULTS.start, once: true },
      },
    );
  });

  useEffect(() => {
    if (!result || reducedMotion || !confirmationRef.current) return;
    gsap.fromTo(
      confirmationRef.current,
      { y: 12, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.42, ease: EASE.out, clearProps: 'transform' },
    );
  }, [result, reducedMotion]);

  const resolvedServiceLabel =
    CONTACT_SERVICES.find((s) => s.key === serviceKey)?.label[lang] || serviceKey;

  const currentContactPath = localizePath('/contact', lang);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg(null);
    setFallbackWhatsappUrl(null);

    if (!validateFullName(name)) {
      setErrorMsg(
        lang === 'fr'
          ? 'Veuillez saisir votre nom complet (au moins 2 caractères).'
          : 'Please enter your full name (at least 2 characters).',
      );
      return;
    }

    if (!validatePhoneNumber(phone)) {
      setErrorMsg(
        lang === 'fr'
          ? 'Veuillez saisir un numéro de téléphone valide (ex : +237 6XX XX XX XX).'
          : 'Please enter a valid phone number (e.g. +237 6XX XX XX XX).',
      );
      return;
    }

    if (!validateEmail(email)) {
      setErrorMsg(
        lang === 'fr'
          ? 'Veuillez saisir une adresse email valide.'
          : 'Please enter a valid email address.',
      );
      return;
    }

    if (!message.trim() || message.trim().length > FIELD_LIMITS.messageMax) {
      setErrorMsg(
        lang === 'fr'
          ? `Veuillez préciser votre message (${FIELD_LIMITS.messageMax} caractères maximum).`
          : `Please enter your message (up to ${FIELD_LIMITS.messageMax} characters).`,
      );
      return;
    }

    if (!consent) {
      setErrorMsg(
        lang === 'fr'
          ? 'Veuillez accepter le traitement de votre demande pour continuer.'
          : 'Please accept contact consent to submit your inquiry.',
      );
      return;
    }

    setSubmitting(true);
    const attribution = captureAndGetAttribution(currentContactPath);
    const eventId = createEventId();

    trackEvent('contact_form_attempt', {
      service_category: serviceKey,
      language: lang,
    });

    try {
      const res = await submitCrmLead({
        idempotencyKey,
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        serviceType: serviceKey === 'clinique' ? 'clinique' : 'contact',
        selectedService: resolvedServiceLabel,
        subject: subject.trim() || undefined,
        message: message.trim(),
        acquisitionSource: attribution.lastSource,
        sourcePage: currentContactPath,
        consent,
        language: lang,
        website: honeypot,
      });

      if (res.mode === 'crm_saved') {
        trackEvent('generate_lead', {
          service_category: serviceKey,
          source: attribution.lastSource,
          language: lang,
          event_id: eventId,
        });
      } else {
        trackEvent('booking_prepared', {
          service_category: serviceKey,
          language: lang,
        });
      }

      // Clear personal inputs from React state after submission
      setName('');
      setPhone('');
      setEmail('');
      setSubject('');
      setMessage('');
      setConsent(false);
      setHoneypot('');
      setIdempotencyKey(createIdempotencyKey());
      setResult(res);
    } catch {
      const waUrl = buildWhatsappDispatchUrl({
        idempotencyKey,
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        serviceType: serviceKey === 'clinique' ? 'clinique' : 'contact',
        selectedService: resolvedServiceLabel,
        subject: subject.trim() || undefined,
        message: message.trim(),
        acquisitionSource: attribution.lastSource,
        sourcePage: currentContactPath,
        attribution,
        utmParams: attribution.utmParams,
        submittedAt: new Date().toISOString(),
        consent,
        language: lang,
      });
      setFallbackWhatsappUrl(waUrl);
      setErrorMsg(
        lang === 'fr'
          ? 'Serveur momentanément indisponible. Vos informations sont conservées : cliquez ci-dessous pour envoyer votre message sur WhatsApp.'
          : 'Server temporarily unavailable. Your entered details are preserved: click below to send your message via WhatsApp.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div ref={pageRef} className="bg-[#FFFFFF] dark:bg-[#060911] text-[#080808] dark:text-[#F4F6FB] transition-colors duration-300">
      <SEOHead routeKey="contact" path={currentContactPath} lang={lang} />

      <PageHero
        kicker={lang === 'fr' ? 'CONTACT · YAOUNDÉ, CAMEROUN' : 'CONTACT · YAOUNDÉ, CAMEROON'}
        titleLine1={lang === 'fr' ? 'COMMENÇONS' : "LET'S START"}
        titleLine2={lang === 'fr' ? 'QUELQUE CHOSE DE GRAND.' : 'SOMETHING GREAT.'}
        subtitle={
          lang === 'fr'
            ? 'Notre équipe vous accueille à Golf Bastos · Mont Fébé, Yaoundé et répond rapidement à vos demandes concernant nos espaces, abonnements, événements et visites.'
            : 'Our reception team welcomes your inquiries in Golf Bastos · Mont Fébé, Yaoundé regarding our spaces, memberships, events and private tour slots.'
        }
        image={MEDIA_ASSETS.about.mainImage}
        imageAlt=""
      />

      <section className="py-14 sm:py-20 px-5 sm:px-8">
        <div className="mx-auto max-w-[1320px] grid gap-12 lg:grid-cols-12">
          <div className="contact-info-col lg:col-span-5 space-y-8">
            <div className="contact-info-row">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#2463BF] dark:text-[#7BB0FF]">
                {lang === 'fr' ? 'COORDONNÉES VÉRIFIÉES' : 'VERIFIED CHANNELS'}
              </p>
              <h2 className="mt-2 text-3xl font-light tracking-tight">
                {lang === 'fr' ? 'Échanger avec FIT IN' : 'Reach FIT IN'}
              </h2>
            </div>

            <div>
              <div aria-hidden="true" className="contact-hairline h-px w-full bg-[#080808]/10 dark:bg-white/12" />
              <div className="divide-y divide-[#080808]/10 dark:divide-white/10 border-b border-[#080808]/10 dark:border-white/10 text-sm">
                <div className="contact-info-row py-5">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#8A8D98] dark:text-[#7F8BA3]">
                    {lang === 'fr' ? 'TÉLÉPHONE & WHATSAPP' : 'PHONE & WHATSAPP'}
                  </p>
                  <a
                    href={CONTACT_INFO.phoneHref}
                    onClick={() => trackEvent('click_phone', { action_location: 'contact_info', language: lang })}
                    className="mt-1 inline-block text-lg font-medium text-[#081B48] dark:text-[#7BB0FF] hover:text-[#2463BF] dark:hover:text-white transition-colors"
                  >
                    {CONTACT_INFO.phoneDisplay}
                  </a>
                </div>

                <div className="contact-info-row py-5">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#8A8D98] dark:text-[#7F8BA3]">
                    {lang === 'fr' ? 'LOCALISATION' : 'LOCATION'}
                  </p>
                  <p className="mt-1 font-medium">{CONTACT_INFO.location[lang]}</p>
                  <p className="mt-1 text-xs text-[#5E626E] dark:text-[#94A3B8]">
                    {CONTACT_INFO.addressVerificationNote[lang]}
                  </p>
                </div>

                <div className="contact-info-row py-5">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#8A8D98] dark:text-[#7F8BA3]">
                    {lang === 'fr' ? 'HORAIRES' : 'OPERATING HOURS'}
                  </p>
                  <p className="mt-1 text-xs text-[#363942] dark:text-[#CBD5E1]">{CONTACT_INFO.hours[lang]}</p>
                </div>

                <div className="contact-info-row py-5">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#8A8D98] dark:text-[#7F8BA3]">
                    {lang === 'fr' ? 'SITE & RÉSEAUX SOCIAUX' : 'WEBSITE & SOCIALS'}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-3 text-xs">
                    <a
                      href={CONTACT_INFO.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full bg-[#F2F2F4] dark:bg-[#141B2D] px-3.5 py-1.5 hover:bg-[#081B48] dark:hover:bg-[#2463BF] hover:text-white transition-colors"
                    >
                      fitininternational.com
                    </a>
                    {CONTACT_INFO.socials.map((soc) => (
                      <a
                        key={soc.label}
                        href={soc.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-full bg-[#F2F2F4] dark:bg-[#141B2D] px-3.5 py-1.5 hover:bg-[#081B48] dark:hover:bg-[#2463BF] hover:text-white transition-colors"
                      >
                        {soc.label}
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="contact-form-panel lg:col-span-7">
            <div className="rounded-[28px] bg-[#F2F2F4] dark:bg-[#101625] border border-transparent dark:border-white/10 p-7 sm:p-10">
              {result ? (
                <div ref={confirmationRef} className="space-y-5">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="h-6 w-6 shrink-0 text-[#2463BF] dark:text-[#7BB0FF] mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="font-mono text-[11px] uppercase text-[#2463BF] dark:text-[#7BB0FF]">
                        {result.mode === 'crm_saved'
                          ? lang === 'fr'
                            ? `DEMANDE ENREGISTRÉE · ${result.leadId}`
                            : `SAVED IN CRM · ${result.leadId}`
                          : lang === 'fr'
                            ? 'MESSAGE PRÉPARÉ — ENVOI WHATSAPP REQUIS'
                            : 'MESSAGE PREPARED — WHATSAPP SEND REQUIRED'}
                      </p>
                      <h3 className="mt-1 text-xl font-medium">
                        {lang === 'fr'
                          ? `Merci ${result.payload.name}`
                          : `Thank you, ${result.payload.name}`}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-[#5E626E] dark:text-[#94A3B8]">
                        {result.message}
                      </p>
                    </div>
                  </div>

                  <p className="text-[11px] text-[#5E626E] dark:text-[#94A3B8]">
                    {lang === 'fr'
                      ? 'Vous allez être redirigé vers WhatsApp et devrez valider l’envoi du message pré-rempli.'
                      : 'You will be redirected to WhatsApp and will need to send the pre-filled message yourself.'}
                  </p>

                  <div className="flex flex-wrap gap-3">
                    <a
                      href={result.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackEvent('click_whatsapp', {
                          action_location: 'contact_form_result',
                          service_category: serviceKey,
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
                      onClick={() => setResult(null)}
                      className="rounded-full border border-[#080808]/15 dark:border-white/20 bg-white dark:bg-[#141B2D] px-5 py-3 text-xs font-medium text-[#080808] dark:text-[#F4F6FB] cursor-pointer"
                    >
                      {lang === 'fr' ? 'Nouveau message' : 'Send another message'}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="ct-website">Website</label>
                    <input
                      id="ct-website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                    />
                  </div>

                  <h3 className="text-xl font-normal">
                    {lang === 'fr' ? 'Écrire à l’équipe FIT IN' : 'Write to FIT IN Team'}
                  </h3>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="ct-name" className="block text-xs font-medium mb-1.5">
                        {lang === 'fr' ? 'Nom complet *' : 'Full name *'}
                      </label>
                      <input
                        id="ct-name"
                        type="text"
                        required
                        maxLength={FIELD_LIMITS.nameMax}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full rounded-xl border border-[#080808]/12 dark:border-white/15 bg-white dark:bg-[#0A0F1C] px-4 py-3 text-sm text-[#080808] dark:text-[#F4F6FB] transition-colors duration-200 focus:border-[#081B48] dark:focus:border-[#7BB0FF] focus:ring-2 focus:ring-[#2463BF]/15 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="ct-phone" className="block text-xs font-medium mb-1.5">
                        {lang === 'fr' ? 'Téléphone *' : 'Phone *'}
                      </label>
                      <input
                        id="ct-phone"
                        type="tel"
                        required
                        maxLength={FIELD_LIMITS.phoneMax}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+237 6XX XX XX XX"
                        className="w-full rounded-xl border border-[#080808]/12 dark:border-white/15 bg-white dark:bg-[#0A0F1C] px-4 py-3 text-sm text-[#080808] dark:text-[#F4F6FB] transition-colors duration-200 focus:border-[#081B48] dark:focus:border-[#7BB0FF] focus:ring-2 focus:ring-[#2463BF]/15 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="ct-email" className="block text-xs font-medium mb-1.5">
                        Email *
                      </label>
                      <input
                        id="ct-email"
                        type="email"
                        required
                        maxLength={FIELD_LIMITS.emailMax}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full rounded-xl border border-[#080808]/12 dark:border-white/15 bg-white dark:bg-[#0A0F1C] px-4 py-3 text-sm text-[#080808] dark:text-[#F4F6FB] transition-colors duration-200 focus:border-[#081B48] dark:focus:border-[#7BB0FF] focus:ring-2 focus:ring-[#2463BF]/15 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="ct-srv" className="block text-xs font-medium mb-1.5">
                        {lang === 'fr' ? 'Service concerné' : 'Related service'}
                      </label>
                      <select
                        id="ct-srv"
                        value={serviceKey}
                        onChange={(e) => setServiceKey(e.target.value)}
                        className="w-full rounded-xl border border-[#080808]/12 dark:border-white/15 bg-white dark:bg-[#0A0F1C] px-4 py-3 text-sm text-[#080808] dark:text-[#F4F6FB] transition-colors duration-200 focus:border-[#081B48] dark:focus:border-[#7BB0FF] focus:ring-2 focus:ring-[#2463BF]/15 focus:outline-none"
                      >
                        {CONTACT_SERVICES.map((item) => (
                          <option key={item.key} value={item.key}>
                            {item.label[lang]}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {serviceKey === 'clinique' && (
                    <p className="rounded-xl bg-white/80 dark:bg-[#182035] p-3.5 text-xs text-[#5E626E] dark:text-[#94A3B8]">
                      {lang === 'fr'
                        ? 'Pour la Clinique FIT IN, limitez votre message à une demande de rendez-vous ou de renseignement sans mentionner de données médicales.'
                        : 'For FIT IN Clinic inquiries, please keep your message to scheduling or general requests without sharing sensitive medical details.'}
                    </p>
                  )}

                  <div>
                    <label htmlFor="ct-subject" className="block text-xs font-medium mb-1.5">
                      {lang === 'fr' ? 'Sujet' : 'Subject'}
                    </label>
                    <input
                      id="ct-subject"
                      type="text"
                      maxLength={FIELD_LIMITS.subjectMax}
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full rounded-xl border border-[#080808]/12 dark:border-white/15 bg-white dark:bg-[#0A0F1C] px-4 py-3 text-sm text-[#080808] dark:text-[#F4F6FB] transition-colors duration-200 focus:border-[#081B48] dark:focus:border-[#7BB0FF] focus:ring-2 focus:ring-[#2463BF]/15 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="ct-msg" className="block text-xs font-medium mb-1.5">
                      {lang === 'fr' ? 'Message *' : 'Message *'}
                    </label>
                    <textarea
                      id="ct-msg"
                      rows={4}
                      required
                      maxLength={FIELD_LIMITS.messageMax}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full rounded-xl border border-[#080808]/12 dark:border-white/15 bg-white dark:bg-[#0A0F1C] px-4 py-3 text-sm text-[#080808] dark:text-[#F4F6FB] transition-colors duration-200 focus:border-[#081B48] dark:focus:border-[#7BB0FF] focus:ring-2 focus:ring-[#2463BF]/15 focus:outline-none"
                    />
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
                        ? 'J’accepte que FIT IN International traite ces coordonnées pour répondre à ma demande.'
                        : 'I agree for FIT IN International to use these details to respond to my inquiry.'}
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
                              action_location: 'contact_error_fallback',
                              service_category: serviceKey,
                              language: lang,
                            })
                          }
                          className="inline-flex items-center gap-2 rounded-full bg-[#081B48] dark:bg-[#2463BF] px-4 py-2 text-xs font-medium text-white"
                        >
                          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            {lang === 'fr'
                              ? 'Envoyer sur WhatsApp (+237 682 98 65 55)'
                              : 'Send on WhatsApp (+237 682 98 65 55)'}
                          </span>
                        </a>
                      )}
                    </div>
                  )}

                  <MagneticButton strength={5}>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="group inline-flex items-center gap-2 rounded-full bg-[#081B48] dark:bg-[#2463BF] px-7 py-3.5 text-xs font-medium text-white hover:bg-[#2463BF] dark:hover:bg-[#3A7AE0] disabled:opacity-70 transition-colors cursor-pointer"
                    >
                      {submitting ? (
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <ArrowRight
                          className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                          aria-hidden="true"
                        />
                      )}
                      <span>
                        {lang === 'fr' ? 'Préparer l’envoi' : 'Submit Message'}
                      </span>
                    </button>
                  </MagneticButton>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="px-5 sm:px-8 pb-16">
        <div className="contact-bottom-grid mx-auto max-w-[1320px] grid gap-6 lg:grid-cols-12">
          <div className="contact-bottom-card lg:col-span-7 rounded-[28px] bg-[#081B48] p-8 sm:p-10 text-white flex flex-col justify-between gap-8">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#7BB0FF]">
                <MapPin className="h-4 w-4" aria-hidden="true" />
                <span>GOLF BASTOS · MONT FÉBÉ · YAOUNDÉ</span>
              </div>
              <AnimatedText mode="scroll-color" className="scroll-color-on-navy">
                <h2 className="text-3xl font-light tracking-tight">
                  {lang === 'fr' ? 'Se rendre chez FIT IN' : 'Visiting FIT IN'}
                </h2>
              </AnimatedText>
              <p className="text-sm text-white/80 max-w-lg">
                {CONTACT_INFO.addressVerificationNote[lang]}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href={CONTACT_INFO.mapsOfficialUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('get_directions', { action_location: 'contact_card', language: lang })}
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-xs font-semibold text-[#081B48] hover:bg-white/90 transition-colors"
              >
                <span>{lang === 'fr' ? 'Ouvrir dans Google Maps' : 'Open in Google Maps'}</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href={CONTACT_INFO.phoneHref}
                onClick={() => trackEvent('click_phone', { action_location: 'contact_card', language: lang })}
                className="inline-flex items-center gap-2 rounded-full border border-white/30 px-5 py-3 text-xs font-medium text-white hover:bg-white/10 transition-colors"
              >
                <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{lang === 'fr' ? 'Appeler' : 'Call'}</span>
              </a>
              <a
                href={CONTACT_INFO.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('click_whatsapp', { action_location: 'contact_card', language: lang })}
                className="inline-flex items-center gap-2 rounded-full border border-white/30 px-5 py-3 text-xs font-medium text-white hover:bg-white/10 transition-colors"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          <div className="contact-bottom-card lg:col-span-5 rounded-[28px] bg-[#F2F2F4] dark:bg-[#101625] border border-transparent dark:border-white/10 p-8 sm:p-10 flex flex-col justify-between gap-6">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#2463BF] dark:text-[#7BB0FF]">
                {lang === 'fr' ? 'VISITE PRIVÉE' : 'PRIVATE TOUR'}
              </p>
              <AnimatedText mode="scroll-color" className="mt-2">
                <h2 className="text-2xl sm:text-3xl font-light tracking-tight text-[#080808] dark:text-[#F4F6FB]">
                  {lang === 'fr'
                    ? 'Réserver une visite guidée du club.'
                    : 'Book a guided walkthrough.'}
                </h2>
              </AnimatedText>
              <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#5E626E] dark:text-[#94A3B8]">
                {lang === 'fr'
                  ? 'Utilisez notre assistant de réservation pour choisir votre créneau, découvrir la salle ou demander la disponibilité d’un espace.'
                  : 'Open our interactive booking drawer to select a service, request a membership tour or check meeting room availability.'}
              </p>
            </div>
            <MagneticButton strength={5}>
              <button
                type="button"
                onClick={() => onOpenBooking({ type: 'visite' })}
                className="self-start rounded-full bg-[#080808] dark:bg-[#2463BF] px-6 py-3.5 text-xs font-medium text-white hover:bg-[#081B48] dark:hover:bg-[#3A7AE0] transition-colors cursor-pointer"
              >
                {lang === 'fr' ? 'Ouvrir la réservation' : 'Open Booking Drawer'}
              </button>
            </MagneticButton>
          </div>
        </div>
      </section>
    </div>
  );
};

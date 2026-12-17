import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Check } from 'lucide-react';
import { SCROLL_DEFAULTS } from '../../animations/config';
import { EASE } from '../../animations/easings';
import {
  MEMBERSHIP_PLANS,
  MembershipPlan,
  calculateMembershipEstimate,
  resolvePlanPrice,
} from '../../data/memberships';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import { trackEvent } from '../../lib/analytics';
import { BillingPeriod, Lang } from '../../types';
import { AnimatedText } from '../animations/AnimatedText';
import { MagneticButton } from '../animations/MagneticButton';
import { useMotionContext } from '../animations/MotionProvider';

gsap.registerPlugin(ScrollTrigger, Flip);

interface MembershipPricingSectionProps {
  lang: Lang;
  onSubscribePlan: (args: {
    planId: MembershipPlan['id'];
    billingPeriod: BillingPeriod;
    isExistingMember: boolean;
    totalEstimateFcfa?: number;
  }) => void;
}

export const MembershipPricingSection: React.FC<MembershipPricingSectionProps> = ({
  lang,
  onSubscribePlan,
}) => {
  const [billingPeriod, setBillingPeriod] = useState<BillingPeriod>('monthly');
  const [selectedPlanId, setSelectedPlanId] = useState<MembershipPlan['id']>('premium');
  const [isExistingMember, setIsExistingMember] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const orbitRef = useRef<SVGSVGElement>(null);
  const periodFlipState = useRef<Flip.FlipState | null>(null);
  const hasSwitchedPeriodRef = useRef(false);
  const { isMobile, reducedMotion } = useMotionContext();

  useScrollAnimation(sectionRef, () => {
    gsap.fromTo(
      '.pricing-header-anim',
      { y: 22, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.65,
        ease: EASE.out,
        clearProps: 'transform',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: SCROLL_DEFAULTS.start,
          once: true,
        },
      },
    );

    gsap.utils.toArray<HTMLElement>('.pricing-card-anim', sectionRef.current ?? undefined).forEach((card, index) => {
      gsap.fromTo(
        card,
        { y: 34, opacity: 0, scale: 0.985 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          delay: isMobile ? 0 : index * 0.10,
          duration: 0.78,
          ease: EASE.outCrisp,
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: card, start: SCROLL_DEFAULTS.start, once: true },
        },
      );
    });

    gsap.fromTo(
      '.pricing-calc-anim',
      { y: 24, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.68,
        ease: EASE.out,
        clearProps: 'transform',
        scrollTrigger: {
          trigger: '.pricing-calc-anim',
          start: SCROLL_DEFAULTS.startEarly,
          once: true,
        },
      },
    );
  }, [isMobile]);

  useEffect(() => {
    const orbit = orbitRef.current;
    if (!orbit || reducedMotion || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(([entry]) => {
      orbit.dataset.visible = String(entry.isIntersecting);
    });
    observer.observe(orbit);

    return () => observer.disconnect();
  }, [reducedMotion, selectedPlanId]);

  useLayoutEffect(() => {
    if (reducedMotion || !periodFlipState.current) {
      periodFlipState.current = null;
      return;
    }

    Flip.from(periodFlipState.current, {
      duration: 0.34,
      ease: EASE.expo,
    });
    periodFlipState.current = null;
  }, [billingPeriod, reducedMotion]);

  useEffect(() => {
    if (!hasSwitchedPeriodRef.current) {
      hasSwitchedPeriodRef.current = true;
      return;
    }
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.price-value-display',
        { y: 6, opacity: 0.35 },
        { y: 0, opacity: 1, duration: 0.28, ease: EASE.outSoft, clearProps: 'transform' },
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [billingPeriod, reducedMotion]);

  const handleChangePeriod = (nextPeriod: BillingPeriod) => {
    if (nextPeriod === billingPeriod) return;
    if (!reducedMotion && sectionRef.current) {
      const pill = sectionRef.current.querySelector('.active-period-pill');
      if (pill) {
        periodFlipState.current = Flip.getState(pill);
      }
    }
    setBillingPeriod(nextPeriod);
  };

  const formatNum = (n: number) => n.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US');

  const activePlan =
    MEMBERSHIP_PLANS.find((p) => p.id === selectedPlanId) || MEMBERSHIP_PLANS[1];
  const activeResolved = resolvePlanPrice(activePlan, billingPeriod);
  const estimate = calculateMembershipEstimate(activePlan, billingPeriod, isExistingMember);

  const periods: { key: BillingPeriod; label: Record<Lang, string> }[] = [
    { key: 'monthly', label: { fr: 'Mensuel', en: 'Monthly' } },
    { key: 'semiannual', label: { fr: 'Semestriel', en: '6 Months' } },
    { key: 'annual', label: { fr: 'Annuel', en: 'Annual' } },
  ];

  return (
    <section
      id="membership"
      ref={sectionRef}
      className="bg-[#FFFFFF] dark:bg-[#060911] text-[#080808] dark:text-[#F4F6FB] py-16 sm:py-24 px-5 sm:px-8 transition-colors duration-300"
    >
      <div className="mx-auto max-w-[1320px]">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="pricing-header-anim font-mono text-[11px] uppercase tracking-wider text-[#8A8D98] dark:text-[#7F8BA3]">
              {lang === 'fr' ? 'ABONNEMENTS' : 'MEMBERSHIPS'}
            </p>
            <AnimatedText key={lang} mode="scroll-color" className="mt-2">
              <h2 className="text-4xl sm:text-5xl font-light tracking-[-0.03em] leading-[1.06] text-[#080808] dark:text-[#F4F6FB]">
                {lang === 'fr' ? 'INVESTISSEZ EN VOUS.' : 'INVEST IN YOURSELF.'}
              </h2>
            </AnimatedText>
          </div>

          <div
            role="group"
            aria-label={lang === 'fr' ? 'Périodicité' : 'Billing cycle'}
            className="pricing-header-anim inline-flex items-center gap-1 rounded-full bg-[#F2F2F4] dark:bg-[#141B2D] p-1.5 self-start md:self-auto"
          >
            {periods.map((period) => {
              const active = billingPeriod === period.key;
              return (
                <button
                  key={period.key}
                  type="button"
                  onClick={() => handleChangePeriod(period.key)}
                  aria-pressed={active}
                  className={`relative overflow-hidden rounded-full px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'text-white'
                      : 'text-[#5E626E] dark:text-[#94A3B8] hover:text-[#080808] dark:hover:text-white'
                  }`}
                >
                  {active && (
                    <span
                      data-flip-id="pricing-period-pill"
                      aria-hidden="true"
                      className="active-period-pill absolute inset-0 rounded-full bg-[#080808] dark:bg-[#2463BF]"
                    />
                  )}
                  <span className="relative z-10">{period.label[lang]}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-3 lg:items-stretch">
          {MEMBERSHIP_PLANS.map((plan) => {
            const isDark = Boolean(plan.featured);
            const isSelected = selectedPlanId === plan.id;
            const resolved = resolvePlanPrice(plan, billingPeriod);
            const cardEstimate = calculateMembershipEstimate(plan, billingPeriod, isExistingMember);

            return (
              <article
                key={plan.id}
                className={`pricing-card-anim pricing-card relative flex flex-col justify-between rounded-[26px] p-7 sm:p-8 ${
                  isDark
                    ? 'bg-[#080808] dark:bg-[#081B48] text-white border border-transparent dark:border-[#2463BF]/40'
                    : 'bg-[#FFFFFF] dark:bg-[#101625] text-[#080808] dark:text-[#F4F6FB] border border-[#080808]/10 dark:border-white/12 hover:border-[#080808]/25 dark:hover:border-white/25'
                }`}
              >
                {isSelected && (
                  <svg ref={orbitRef} className="pricing-orbit" aria-hidden="true" focusable="false">
                    <rect className="pricing-orbit-track" />
                    <rect className="pricing-orbit-trail" pathLength="100" />
                    <rect className="pricing-orbit-core" pathLength="100" />
                    <rect className="pricing-orbit-highlight" pathLength="100" />
                  </svg>
                )}
                {isDark && (
                  <span className="absolute top-6 right-6 rounded-full bg-[#2463BF] px-3 py-1 text-[10px] font-mono uppercase tracking-wider text-white">
                    ALL-INCLUSIVE
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => setSelectedPlanId(plan.id)}
                  aria-pressed={isSelected}
                  className="text-left w-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2463BF] rounded-xl"
                >
                  <p
                    className={`text-[10px] font-mono uppercase tracking-wider ${
                      isDark ? 'text-white/55' : 'text-[#8A8D98] dark:text-[#7F8BA3]'
                    }`}
                  >
                    {plan.kicker[lang]}
                  </p>
                  <h3 className="mt-2 text-2xl font-normal tracking-tight">{plan.name}</h3>

                  <div className="price-value-display mt-6 min-h-[54px] flex items-baseline gap-2">
                    {resolved.amount !== null ? (
                      <>
                        <span className="text-4xl sm:text-[42px] font-light tracking-[-0.03em] tabular-nums">
                          {formatNum(resolved.amount)}
                        </span>
                        <span
                          className={`text-sm ${
                            isDark ? 'text-white/70' : 'text-[#5E626E] dark:text-[#94A3B8]'
                          }`}
                        >
                          FCFA {resolved.unitLabel[lang]}
                        </span>
                      </>
                    ) : (
                      <span className="text-2xl font-light tracking-tight text-[#2463BF] dark:text-[#7BB0FF]">
                        {lang === 'fr' ? 'Nous contacter' : 'Contact us'}
                      </span>
                    )}
                  </div>

                  <p
                    className={`mt-2 text-xs ${
                      isDark ? 'text-white/65' : 'text-[#5E626E] dark:text-[#94A3B8]'
                    }`}
                  >
                    {plan.renewalRegistrationPolicy === 'waived_verified'
                      ? lang === 'fr'
                        ? `Frais d’inscription : ${formatNum(plan.registrationFee)} FCFA (à régler une seule fois)`
                        : `Registration fee: ${formatNum(plan.registrationFee)} FCFA (one-time)`
                      : lang === 'fr'
                        ? `Frais d’inscription : ${formatNum(plan.registrationFee)} FCFA (renouvellement à confirmer à l’accueil)`
                        : `Registration fee: ${formatNum(plan.registrationFee)} FCFA (renewal terms confirmed at desk)`}
                  </p>

                  <ul
                    className={`mt-7 space-y-3 border-t pt-6 text-xs sm:text-sm ${
                      isDark
                        ? 'border-white/12 text-white/85'
                        : 'border-[#080808]/8 dark:border-white/10 text-[#363942] dark:text-[#CBD5E1]'
                    }`}
                  >
                    {plan.features[lang].map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <Check
                          className={`h-4 w-4 shrink-0 mt-0.5 ${
                            isDark ? 'text-[#7BB0FF]' : 'text-[#081B48] dark:text-[#7BB0FF]'
                          }`}
                          aria-hidden="true"
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedPlanId(plan.id);
                    trackEvent('select_membership', {
                      plan_id: plan.id,
                      billing_period: billingPeriod,
                      language: lang,
                    });
                    onSubscribePlan({
                      planId: plan.id,
                      billingPeriod,
                      isExistingMember,
                      totalEstimateFcfa: cardEstimate.totalAmount ?? undefined,
                    });
                  }}
                  className={`group mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full py-3.5 px-6 text-xs font-medium transition-colors cursor-pointer ${
                    isDark
                      ? 'bg-[#FFFFFF] text-[#080808] hover:bg-[#F2F2F4]'
                      : 'bg-[#080808] dark:bg-[#2463BF] text-white hover:bg-[#081B48] dark:hover:bg-[#3A7AE0]'
                  }`}
                >
                  <span>
                    {resolved.amount !== null
                      ? plan.cta[lang]
                      : lang === 'fr'
                        ? 'Nous contacter'
                        : 'Contact us'}
                  </span>
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </button>
              </article>
            );
          })}
        </div>

        {/* Interactive Registration Calculator */}
        <div className="pricing-calc-anim mt-8 rounded-[24px] bg-[#F2F2F4] dark:bg-[#101625] p-6 sm:p-8 border border-[#080808]/5 dark:border-white/10">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5 space-y-3">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#2463BF] dark:text-[#7BB0FF]">
                  {lang === 'fr' ? 'CALCULATEUR TOTAL' : 'REGISTRATION CALCULATOR'}
                </p>
                <h3 className="mt-1 text-xl font-normal text-[#080808] dark:text-[#F4F6FB]">
                  {activePlan.name} —{' '}
                  {activeResolved.amount !== null
                    ? `${formatNum(activeResolved.amount)} FCFA ${activeResolved.unitLabel[lang]}`
                    : lang === 'fr'
                      ? 'Tarif sur demande'
                      : 'Rate on inquiry'}
                </h3>
              </div>

              <label className="inline-flex items-center gap-2.5 text-xs text-[#080808] dark:text-[#E2E8F0] cursor-pointer select-none">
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

              {estimate.renewalRequiresConfirmation && (
                <p className="text-xs leading-relaxed text-[#2463BF] dark:text-[#7BB0FF]">
                  {lang === 'fr'
                    ? `Pour ${activePlan.name}, les conditions de renouvellement des frais d’inscription (${formatNum(activePlan.registrationFee)} FCFA) sont à confirmer auprès de la réception.`
                    : `For ${activePlan.name}, registration fee applicability upon renewal (${formatNum(activePlan.registrationFee)} FCFA) is confirmed by reception.`}
                </p>
              )}

              <p className="text-xs leading-relaxed text-[#5E626E] dark:text-[#94A3B8]">
                {lang === 'fr'
                  ? '* Remise de 10 % sur les prestations de la Clinique pour les membres, sous réserve des conditions applicables.'
                  : '* 10% member discount on Clinic services, subject to applicable terms.'}
              </p>
            </div>

            <div className="price-value-display lg:col-span-4 grid grid-cols-3 gap-3 text-center rounded-2xl bg-white dark:bg-[#0A0F1C] p-4 border border-[#080808]/5 dark:border-white/10">
              <div>
                <p className="font-mono text-[10px] uppercase text-[#8A8D98] dark:text-[#7F8BA3]">
                  {lang === 'fr' ? 'Formule' : 'Plan'}
                </p>
                <p className="mt-1 text-sm font-medium text-[#080808] dark:text-[#F4F6FB] tabular-nums">
                  {estimate.baseAmount !== null ? formatNum(estimate.baseAmount) : '—'}
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase text-[#8A8D98] dark:text-[#7F8BA3]">
                  {lang === 'fr' ? 'Inscription' : 'Reg. Fee'}
                </p>
                <p className="mt-1 text-sm font-medium text-[#080808] dark:text-[#F4F6FB] tabular-nums">
                  {estimate.registrationFee === null
                    ? lang === 'fr'
                      ? 'À conf.'
                      : 'TBD'
                    : estimate.registrationFee === 0
                      ? '0'
                      : `+${formatNum(estimate.registrationFee)}`}
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase text-[#2463BF] dark:text-[#7BB0FF]">
                  {isExistingMember
                    ? lang === 'fr'
                      ? 'Renouvellement'
                      : 'Renewal'
                    : lang === 'fr'
                      ? 'Total 1er jour'
                      : 'Day-1 Total'}
                </p>
                <p className="mt-1 text-sm font-semibold text-[#081B48] dark:text-[#7BB0FF] tabular-nums">
                  {estimate.totalAmount !== null
                    ? `${formatNum(estimate.totalAmount)} FCFA`
                    : estimate.renewalRequiresConfirmation && estimate.baseAmount !== null
                      ? `${formatNum(estimate.baseAmount)} + ?`
                      : lang === 'fr'
                        ? 'Nous contacter'
                        : 'Contact us'}
                </p>
              </div>
            </div>

            <div className="lg:col-span-3 flex lg:justify-end">
              <MagneticButton strength={5} className="w-full lg:w-auto">
                <button
                  type="button"
                  onClick={() => {
                    trackEvent('select_membership', {
                      plan_id: activePlan.id,
                      billing_period: billingPeriod,
                      language: lang,
                    });
                    onSubscribePlan({
                      planId: activePlan.id,
                      billingPeriod,
                      isExistingMember,
                      totalEstimateFcfa: estimate.totalAmount ?? undefined,
                    });
                  }}
                  className="group w-full lg:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#081B48] dark:bg-[#2463BF] px-6 py-3.5 text-xs font-medium text-white hover:bg-[#2463BF] dark:hover:bg-[#3A7AE0] transition-colors cursor-pointer"
                >
                  <span>{lang === 'fr' ? 'Souscrire' : 'Subscribe'}</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </button>
              </MagneticButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

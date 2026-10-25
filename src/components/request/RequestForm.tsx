'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Script from 'next/script';
import type { Dictionary } from '@/lib/dictionary';
import { errorMessage } from '@/lib/dictionary';
import { todayInSiteZone, type Locale } from '@/lib/i18n';
import {
  areaLabels,
  areaOptions,
  cocktailPreferenceLabels,
  cocktailPreferences,
  guestRangeLabels,
  guestRanges,
  maxMessageLength,
  serviceModeLabels,
  serviceModes,
  suggestedPackageFor,
  type AreaOption,
  type CocktailPreference,
  type GuestRange,
  type ServiceMode,
} from '@/lib/form-options';
import { track } from '@/lib/track';
import { cn } from '@/lib/utils';
import { captureSource } from './source';

export type RequestFormOption = { slug: string; label: string; hint?: string };

type TurnstileApi = {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      theme?: string;
      callback?: (token: string) => void;
      'expired-callback'?: () => void;
      'error-callback'?: () => void;
    },
  ) => string;
  reset: (widgetId: string) => void;
};

type Props = {
  locale: Locale;
  copy: Dictionary;
  eventTypes: RequestFormOption[];
  packages: RequestFormOption[];
  privacyHref: string;
  thanksHref: string;
  submitLabel: string;
  reassurance: string;
  turnstileSiteKey?: string;
  initialEventType?: string;
  initialPackage?: string;
  /**
   * The answers already given in the short form at the foot of the home page,
   * checked by the page before they get here (RequestPage).
   */
  initialDate?: string;
  initialArea?: AreaOption;
  initialGuests?: GuestRange;
  /** Set when the visitor arrived from the "Collaboriamo" page. */
  isPartner?: boolean;
};

type Values = {
  eventTypeSlug: string;
  eventDate: string;
  dateFlexible: boolean;
  area: AreaOption | '';
  guestsRange: GuestRange | '';
  venueNote: string;
  packageSlug: string;
  serviceMode: ServiceMode;
  preferences: CocktailPreference[];
  message: string;
  name: string;
  phone: string;
  email: string;
  prefersWhatsapp: boolean;
  consentPrivacy: boolean;
};

const emptyValues: Values = {
  eventTypeSlug: '',
  eventDate: '',
  dateFlexible: false,
  area: '',
  guestsRange: '',
  venueNote: '',
  packageSlug: '',
  serviceMode: 'full_service',
  preferences: [],
  message: '',
  name: '',
  phone: '',
  email: '',
  prefersWhatsapp: true,
  consentPrivacy: false,
};

const STEPS = 3;

/**
 * The request form.
 *
 * Three short steps rather than one long page: on a phone, a twenty-field form
 * reads as work and gets abandoned. Each step validates only its own fields, so
 * nobody is told off for something they have not reached yet, and the whole
 * thing degrades to a normal POST-shaped payload the server re-validates from
 * scratch.
 */
export function RequestForm(props: Props) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<Values>(() => {
    const suggestion = props.initialGuests ? suggestedPackageFor[props.initialGuests] : '';
    const suggested = props.packages.some((option) => option.slug === suggestion) ? suggestion : '';
    return {
      ...emptyValues,
      eventTypeSlug: props.initialEventType ?? '',
      packageSlug: props.initialPackage ?? suggested,
      eventDate: props.initialDate ?? '',
      area: props.initialArea ?? '',
      guestsRange: props.initialGuests ?? '',
    };
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [touchedPackage, setTouchedPackage] = useState(Boolean(props.initialPackage));

  const startedAt = useRef(Date.now());
  const formRef = useRef<HTMLFormElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const honeypot = useRef<HTMLInputElement>(null);
  const [turnstileToken, setTurnstileToken] = useState('');
  const turnstileRef = useRef<HTMLDivElement>(null);
  const turnstileWidget = useRef<string | null>(null);

  /**
   * Turnstile is rendered explicitly rather than by auto-scanning the DOM.
   * The automatic mode only runs once per page load, so going back to step 2
   * and returning left an empty box, and a token consumed by a failed submit
   * was never replaced — leaving the visitor stuck on "verification failed"
   * with no way forward.
   */
  const renderTurnstile = useCallback(() => {
    const api = (window as unknown as { turnstile?: TurnstileApi }).turnstile;
    if (!api || !turnstileRef.current || turnstileWidget.current !== null) return;
    turnstileWidget.current = api.render(turnstileRef.current, {
      sitekey: props.turnstileSiteKey!,
      theme: 'dark',
      callback: (token: string) => setTurnstileToken(token),
      'expired-callback': () => setTurnstileToken(''),
      'error-callback': () => setTurnstileToken(''),
    });
  }, [props.turnstileSiteKey]);

  const resetTurnstile = useCallback(() => {
    const api = (window as unknown as { turnstile?: TurnstileApi }).turnstile;
    setTurnstileToken('');
    if (api && turnstileWidget.current !== null) api.reset(turnstileWidget.current);
  }, []);

  // Re-render when the contact step comes back into view.
  useEffect(() => {
    if (step !== 2 || !props.turnstileSiteKey) return;
    renderTurnstile();
  }, [step, props.turnstileSiteKey, renderTurnstile]);

  // In the site's timezone, not the browser's UTC offset: near midnight in Italy
  // `toISOString()` still reports yesterday, and the picker offered a date the
  // server then refused.
  const today = useMemo(() => todayInSiteZone(), []);
  const maxDate = useMemo(() => {
    const [year, month, day] = today.split('-').map(Number);
    return `${year + 2}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  }, [today]);

  useEffect(() => {
    captureSource();
  }, []);

  // Move focus to the new step so screen readers and keyboards keep up.
  useEffect(() => {
    if (step > 0) headingRef.current?.focus();
  }, [step]);

  // The first answer given, once per visit: how many people start the form is
  // the denominator every other number about it needs.
  const started = useRef(false);

  function set<K extends keyof Values>(key: K, value: Values[K]) {
    if (!started.current) {
      started.current = true;
      track('form-start');
    }
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  /**
   * Auto-suggests a package from the guest count until the user picks one —
   * but only a package that is on offer: with the formats switched off, the
   * suggestion would travel invisibly to the email as a format he does not sell.
   */
  function chooseGuests(range: GuestRange) {
    set('guestsRange', range);
    if (!touchedPackage) {
      const suggestion = suggestedPackageFor[range];
      const available = props.packages.some((option) => option.slug === suggestion);
      setValues((current) => ({ ...current, guestsRange: range, packageSlug: available ? suggestion : '' }));
    }
  }

  /**
   * Wires a control to its own error message.
   *
   * aria-invalid alone tells a screen reader that something is wrong and not
   * what: the sentence under the field was on screen but not associated with
   * it. `extra` keeps any hint the field already points at.
   */
  function describe(field: string, extra?: string) {
    const ids = [extra, errors[field] ? `${field}-error` : null].filter(Boolean).join(' ');
    return {
      'aria-invalid': errors[field] ? true : undefined,
      'aria-describedby': ids || undefined,
    } as const;
  }

  /**
   * Sends focus — and the viewport — to the first thing left to fix.
   *
   * Without it, tapping "Continua" with an error further up the step did
   * nothing a phone user could see: the message was above the fold and the page
   * never moved, so the button read as broken. Runs after paint, because the
   * messages appear in the same state update that produced them.
   */
  function focusFirstInvalid(fields: string[]) {
    requestAnimationFrame(() => {
      const form = formRef.current;
      if (!form) return;
      const controls = form.querySelectorAll<HTMLElement>('input[name], select[name], textarea[name]');
      for (const control of controls) {
        if (!fields.includes(control.getAttribute('name') ?? '')) continue;
        control.focus({ preventScroll: true });
        // The message sits just under the field, so centring the field puts
        // both on screen.
        (control.closest('fieldset, div') ?? control).scrollIntoView({ block: 'center', behavior: 'smooth' });
        return;
      }
    });
  }

  function validateStep(index: number): boolean {
    const next: Record<string, string> = {};

    if (index === 0) {
      if (!values.eventTypeSlug) next.eventTypeSlug = errorMessage('event_type_required', props.locale);
      if (!values.dateFlexible && !values.eventDate) next.eventDate = errorMessage('date_invalid', props.locale);
      if (values.eventDate && (values.eventDate < today || values.eventDate > maxDate)) {
        next.eventDate = errorMessage('date_out_of_range', props.locale);
      }
      if (!values.area) next.area = errorMessage('area_required', props.locale);
      if (!values.guestsRange) next.guestsRange = errorMessage('guests_required', props.locale);
    }

    if (index === 2) {
      if (values.name.trim().length < 2) next.name = errorMessage('name_short', props.locale);
      if (!/^[+]?[\d\s().-]{7,20}$/.test(values.phone.trim())) next.phone = errorMessage('phone_invalid', props.locale);
      // Optional, but checked when given: it is where the confirmation goes.
      if (values.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim())) {
        next.email = errorMessage('email_invalid', props.locale);
      }
      if (!values.consentPrivacy) next.consentPrivacy = errorMessage('consent_required', props.locale);
    }

    setErrors(next);
    const fields = Object.keys(next);
    if (fields.length) focusFirstInvalid(fields);
    return fields.length === 0;
  }

  function goNext() {
    if (!validateStep(step)) return;
    setFormError(null);
    // Where people stop is the most useful thing the form can say about itself.
    track('form-step', { step: step + 2 });
    setStep((current) => Math.min(current + 1, STEPS - 1));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (submitting) return;
    if (!validateStep(2)) return;

    setSubmitting(true);
    setFormError(null);

    try {
      const response = await fetch('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...values,
          area: values.area || undefined,
          guestsRange: values.guestsRange || undefined,
          eventDate: values.dateFlexible ? '' : values.eventDate,
          locale: props.locale,
          isPartner: props.isPartner ?? false,
          cordialeHp: honeypot.current?.value ?? '',
          elapsedMs: Date.now() - startedAt.current,
          turnstileToken: turnstileToken || undefined,
          source: captureSource(),
        }),
      });

      const result = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        reference?: string;
        error?: string;
        fields?: Record<string, string>;
      };

      if (!response.ok || !result.ok) {
        if (result.fields) {
          setErrors(
            Object.fromEntries(
              Object.entries(result.fields).map(([field, key]) => [field, errorMessage(key, props.locale)]),
            ),
          );
          // Send the visitor back to the step that actually holds the problem.
          const contactFields = ['name', 'phone', 'email', 'consentPrivacy'];
          const firstStepFields = ['eventTypeSlug', 'eventDate', 'area', 'guestsRange'];
          const bad = Object.keys(result.fields);
          if (bad.some((field) => firstStepFields.includes(field))) setStep(0);
          else if (bad.some((field) => contactFields.includes(field))) setStep(2);
        }
        setFormError(errorMessage(result.error ?? 'server', props.locale));
        track('form-submit-error', { error: result.error ?? 'server' });
        // The token is single-use: without a reset the next attempt fails too.
        resetTurnstile();
        setSubmitting(false);
        return;
      }

      // Only here, after the server has saved it, is it a request received.
      track('form-submit-success', { partner: props.isPartner ? 1 : 0 });
      router.push(`${props.thanksHref}?ref=${encodeURIComponent(result.reference ?? '')}`);
    } catch {
      setFormError(errorMessage('network', props.locale));
      track('form-submit-error', { error: 'network' });
      resetTurnstile();
      setSubmitting(false);
    }
  }

  const stepTitles = [props.copy.form.stepEvent, props.copy.form.stepDetails, props.copy.form.stepContact];

  const linkIndex = props.copy.form.consent.indexOf(props.copy.form.consentLink);
  const consentBefore = linkIndex >= 0 ? props.copy.form.consent.slice(0, linkIndex) : props.copy.form.consent + ' ';
  const consentAfter = linkIndex >= 0 ? props.copy.form.consent.slice(linkIndex + props.copy.form.consentLink.length) : '';

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      className="relative rounded-[var(--radius-panel)] border border-[var(--hairline)] bg-paper-2 p-6 sm:p-8 md:p-10"
    >
      {/* Progress: the three steps by name, the one in hand in ink, and a
          gold line that grows under them. */}
      <div className="mb-10">
        {/* Visual only: the progress bar below carries the same information
            for screen readers, in one announcement instead of three. */}
        <ol aria-hidden className="grid grid-cols-3 gap-3">
          {stepTitles.map((title, index) => (
            <li
              key={title}
              className={cn(
                'flex min-w-0 items-baseline gap-2 text-xs transition-colors duration-300',
                index === step ? 'text-ink' : index < step ? 'text-ink-2' : 'text-ink-3',
              )}
            >
              <span className="numeral text-lg leading-none">{String(index + 1).padStart(2, '0')}</span>
              <span className={cn('truncate font-medium', index !== step && 'hidden sm:inline')}>{title}</span>
            </li>
          ))}
        </ol>
        {/* Without a name a screen reader announces a bare "progress bar, 1".
            The label reuses the visible wording, so it stays in whatever
            language the visitor is reading. */}
        <div
          className="relative mt-4 h-px bg-[var(--hairline-strong)]"
          role="progressbar"
          aria-label={`${props.copy.form.step} ${step + 1} ${props.copy.form.of} ${STEPS}: ${stepTitles[step]}`}
          aria-valuemin={1}
          aria-valuemax={STEPS}
          aria-valuenow={step + 1}
          aria-valuetext={`${props.copy.form.step} ${step + 1} ${props.copy.form.of} ${STEPS}: ${stepTitles[step]}`}
        >
          <span
            className="absolute inset-y-[-0.5px] left-0 bg-accent transition-[width] duration-700 ease-[var(--ease-out-soft)]"
            style={{ width: `${((step + 1) / STEPS) * 100}%` }}
          />
        </div>
      </div>

      <h2 ref={headingRef} tabIndex={-1} className="sr-only">
        {stepTitles[step]}
      </h2>

      {/* Honeypot: hidden from people, irresistible to naive bots.

          Deliberately NOT called "company", "organization" or anything else on
          a browser's autofill list: a password manager filling it in silently
          got the visitor's request rejected as spam, with no field to point at
          and nothing they could do about it. */}
      <div aria-hidden className="absolute h-0 w-0 overflow-hidden opacity-0">
        <label htmlFor="cordiale-hp">Non compilare</label>
        <input
          ref={honeypot}
          id="cordiale-hp"
          name="cordialeHp"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          data-lpignore="true"
          data-1p-ignore="true"
        />
      </div>

      {/* ---------------- STEP 1 ---------------- */}
      {step === 0 && (
        <div key="step-1" className="form-step space-y-8">
          {/* The message is described on the group, not on each radio: a
              fieldset is what a screen reader announces when entering it. */}
          <fieldset aria-describedby={errors.eventTypeSlug ? 'eventTypeSlug-error' : undefined}>
            <legend className="field-label">{props.copy.form.eventType}</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {props.eventTypes.map((option) => (
                <label key={option.slug} className="relative block cursor-pointer">
                  <input
                    type="radio"
                    name="eventTypeSlug"
                    value={option.slug}
                    checked={values.eventTypeSlug === option.slug}
                    onChange={() => set('eventTypeSlug', option.slug)}
                    className="peer sr-only"
                  />
                  <span className="chip">{option.label}</span>
                </label>
              ))}
            </div>
            {errors.eventTypeSlug && (
              <p id="eventTypeSlug-error" className="field-error">
                {errors.eventTypeSlug}
              </p>
            )}
          </fieldset>

          <div>
            <label htmlFor="eventDate" className="field-label">
              {props.copy.form.eventDate}
            </label>
            <input
              id="eventDate"
              name="eventDate"
              type="date"
              className="field"
              value={values.eventDate}
              min={today}
              max={maxDate}
              disabled={values.dateFlexible}
              {...describe('eventDate', 'date-note')}
              onChange={(event) => set('eventDate', event.target.value)}
            />
            <label className="mt-2 flex min-h-11 cursor-pointer items-center gap-3 text-sm text-ink-3">
              <input
                type="checkbox"
                checked={values.dateFlexible}
                onChange={(event) => {
                  set('dateFlexible', event.target.checked);
                  if (event.target.checked) set('eventDate', '');
                }}
                className="checkbox"
              />
              {props.copy.form.dateFlexible}
            </label>
            {errors.eventDate && (
              <p id="eventDate-error" className="field-error">
                {errors.eventDate}
              </p>
            )}
            <p id="date-note" className="mt-2 text-xs text-ink-3">
              {props.copy.form.dateNote}
            </p>
          </div>

          <div>
            <label htmlFor="area" className="field-label">
              {props.copy.form.area}
            </label>
            <select
              id="area"
              name="area"
              className="field"
              value={values.area}
              {...describe('area')}
              onChange={(event) => set('area', event.target.value as AreaOption)}
            >
              <option value="">—</option>
              {areaOptions.map((option) => (
                <option key={option} value={option}>
                  {areaLabels[option][props.locale]}
                </option>
              ))}
            </select>
            {errors.area && (
              <p id="area-error" className="field-error">
                {errors.area}
              </p>
            )}
          </div>

          <fieldset aria-describedby={errors.guestsRange ? 'guestsRange-error' : undefined}>
            <legend className="field-label">{props.copy.form.guests}</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {guestRanges.map((range) => (
                <label key={range} className="relative block cursor-pointer">
                  <input
                    type="radio"
                    name="guestsRange"
                    value={range}
                    checked={values.guestsRange === range}
                    onChange={() => chooseGuests(range)}
                    className="peer sr-only"
                  />
                  <span className="chip">{guestRangeLabels[range][props.locale]}</span>
                </label>
              ))}
            </div>
            {errors.guestsRange && (
              <p id="guestsRange-error" className="field-error">
                {errors.guestsRange}
              </p>
            )}
          </fieldset>
        </div>
      )}

      {/* ---------------- STEP 2 ---------------- */}
      {step === 1 && (
        <div key="step-2" className="form-step space-y-8">
          {/* No formats on offer (no prices yet): the question is not asked. */}
          {props.packages.length > 0 && (
            <fieldset>
              <legend className="field-label">{props.copy.form.package}</legend>
              <p className="-mt-1 mb-3 text-xs text-ink-3">{props.copy.form.packageHint}</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {props.packages.map((option) => (
                  <label key={option.slug} className="relative block cursor-pointer">
                    <input
                      type="radio"
                      name="packageSlug"
                      value={option.slug}
                      checked={values.packageSlug === option.slug}
                      onChange={() => {
                        setTouchedPackage(true);
                        set('packageSlug', option.slug);
                      }}
                      className="peer sr-only"
                    />
                    <span className="chip !flex-col !items-start !gap-0.5 !py-3 text-left">
                      <span className="font-medium">{option.label}</span>
                      {option.hint && <span className="text-xs text-ink-3">{option.hint}</span>}
                    </span>
                  </label>
                ))}
                <label className="relative block cursor-pointer">
                  <input
                    type="radio"
                    name="packageSlug"
                    value=""
                    checked={values.packageSlug === ''}
                    onChange={() => {
                      setTouchedPackage(true);
                      set('packageSlug', '');
                    }}
                    className="peer sr-only"
                  />
                  <span className="chip !flex-col !items-start !gap-0.5 !py-3 text-left">
                    <span className="font-medium">{props.copy.form.packageUndecided}</span>
                  </span>
                </label>
              </div>
            </fieldset>
          )}

          <fieldset>
            <legend className="field-label">{props.copy.form.serviceMode}</legend>
            <div className="space-y-2">
              {serviceModes.map((mode) => (
                <label key={mode} className="relative block cursor-pointer">
                  <input
                    type="radio"
                    name="serviceMode"
                    value={mode}
                    checked={values.serviceMode === mode}
                    onChange={() => set('serviceMode', mode)}
                    className="peer sr-only"
                  />
                  <span className="chip !justify-start text-left">{serviceModeLabels[mode][props.locale]}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="field-label">{props.copy.form.preferences}</legend>
            <p className="-mt-1 mb-3 text-xs text-ink-3">{props.copy.form.preferencesHint}</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {cocktailPreferences.map((preference) => (
                <label key={preference} className="relative block cursor-pointer">
                  <input
                    type="checkbox"
                    name="preferences"
                    value={preference}
                    checked={values.preferences.includes(preference)}
                    onChange={(event) =>
                      set(
                        'preferences',
                        event.target.checked
                          ? [...values.preferences, preference]
                          : values.preferences.filter((item) => item !== preference),
                      )
                    }
                    className="peer sr-only"
                  />
                  <span className="chip">{cocktailPreferenceLabels[preference][props.locale]}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div>
            <label htmlFor="venueNote" className="field-label">
              {props.copy.form.venueNote}
            </label>
            <input
              id="venueNote"
              name="venueNote"
              type="text"
              className="field"
              maxLength={200}
              value={values.venueNote}
              onChange={(event) => set('venueNote', event.target.value)}
            />
          </div>

          <div>
            <label htmlFor="message" className="field-label">
              {props.copy.form.message} <span className="text-ink-3">({props.copy.form.optional})</span>
            </label>
            <textarea
              id="message"
              name="message"
              rows={4}
              className="field resize-y"
              maxLength={maxMessageLength}
              placeholder={props.copy.form.messagePlaceholder}
              value={values.message}
              onChange={(event) => set('message', event.target.value)}
            />
            <p className="mt-1 text-right text-xs text-ink-3">
              {values.message.length}/{maxMessageLength}
            </p>
          </div>
        </div>
      )}

      {/* ---------------- STEP 3 ---------------- */}
      {step === 2 && (
        <div key="step-3" className="form-step space-y-7">
          <div>
            <label htmlFor="name" className="field-label">
              {props.copy.form.name}
            </label>
            <input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              className="field"
              value={values.name}
              {...describe('name')}
              onChange={(event) => set('name', event.target.value)}
            />
            {errors.name && (
              <p id="name-error" className="field-error">
                {errors.name}
              </p>
            )}
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="phone" className="field-label">
                {props.copy.form.phone}
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                className="field"
                placeholder="+39 …"
                value={values.phone}
                {...describe('phone')}
                onChange={(event) => set('phone', event.target.value)}
              />
              {errors.phone && (
                <p id="phone-error" className="field-error">
                  {errors.phone}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="email" className="field-label">
                {props.copy.form.email} <span className="font-normal text-ink-3">({props.copy.form.optional})</span>
              </label>
              <input
                id="email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                className="field"
                value={values.email}
                {...describe('email', 'email-hint')}
                onChange={(event) => set('email', event.target.value)}
              />
              <p id="email-hint" className="mt-1.5 text-xs text-ink-3">
                {props.copy.form.emailHint}
              </p>
              {errors.email && (
                <p id="email-error" className="field-error">
                  {errors.email}
                </p>
              )}
            </div>
          </div>

          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-ink-2">
            <input
              type="checkbox"
              checked={values.prefersWhatsapp}
              onChange={(event) => set('prefersWhatsapp', event.target.checked)}
              className="checkbox"
            />
            {props.copy.form.prefersWhatsapp}
          </label>

          <label className="flex min-h-11 cursor-pointer items-start gap-3 py-1 text-sm text-ink-2">
            <input
              type="checkbox"
              name="consentPrivacy"
              checked={values.consentPrivacy}
              onChange={(event) => set('consentPrivacy', event.target.checked)}
              {...describe('consentPrivacy')}
              className="checkbox mt-0.5"
            />
            <span>
              {/* The link sits inside the sentence, so it is split around the
                  linked phrase rather than stripped out and appended — which
                  produced "Ho letto l' e acconsento …informativa privacy". */}
              {consentBefore}
              <a
                href={props.privacyHref}
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent underline underline-offset-2"
              >
                {props.copy.form.consentLink}
              </a>
              {consentAfter}
            </span>
          </label>
          {errors.consentPrivacy && (
            <p id="consentPrivacy-error" className="field-error">
              {errors.consentPrivacy}
            </p>
          )}

          {props.turnstileSiteKey && (
            <>
              <Script
                src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
                strategy="lazyOnload"
                onReady={renderTurnstile}
              />
              <div ref={turnstileRef} />
            </>
          )}

          <p className="text-xs leading-relaxed text-ink-3">{props.reassurance}</p>
        </div>
      )}

      {formError && (
        <p
          role="alert"
          className="form-alert mt-8 border-l-2 border-danger bg-danger/10 px-4 py-3 text-sm leading-relaxed text-ink"
        >
          {formError}
        </p>
      )}

      {/* Navigation */}
      <div className="mt-10 flex flex-col-reverse gap-3 border-t border-[var(--hairline)] pt-8 sm:flex-row">
        {step > 0 && (
          <button
            type="button"
            onClick={() => setStep((current) => current - 1)}
            className="btn btn-ghost group sm:w-auto"
          >
            <span aria-hidden className="transition-transform duration-300 group-hover:-translate-x-1">
              ←
            </span>
            {props.copy.form.previous}
          </button>
        )}
        {step < STEPS - 1 ? (
          <button type="button" onClick={goNext} className="btn btn-primary flex-1">
            {props.copy.form.next}
            <span aria-hidden className="arrow">
              →
            </span>
          </button>
        ) : (
          // aria-busy while the request is on its way; the label says so too,
          // and the button cannot be pressed twice.
          <button type="submit" disabled={submitting} aria-busy={submitting} className="btn btn-primary flex-1">
            {submitting && <span aria-hidden className="spinner" />}
            {submitting ? props.copy.form.sending : props.submitLabel}
          </button>
        )}
      </div>
    </form>
  );
}

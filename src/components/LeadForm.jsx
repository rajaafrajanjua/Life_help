import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { BRAND_NAME, PRIVACY_POLICY_URL } from '../constants';
import './LeadForm.css';

const fields = [
  ['firstName', 'First name', 'text', 'given-name', 80],
  ['lastName', 'Last name', 'text', 'family-name', 80],
  ['email', 'Email address', 'email', 'email', 254],
  ['phone', 'Phone number', 'tel', 'tel', 30],
];

export default function LeadForm({ onContinue }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const submitting = useRef(false);
  const dialogRef = useRef(null);
  const consentVersion = 'website-entry-v2';

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    dialog.querySelector('h1').focus({ preventScroll: true });
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  async function submit(event) {
    event.preventDefault();
    if (submitting.current) return;
    const data = new FormData(event.currentTarget);
    const payload = Object.fromEntries(fields.map(([name]) => [name, data.get(name).trim()]));
    submitting.current = true;
    setPending(true);
    setError('');
    try {
      const response = await fetch('/api/submit-lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...payload,
          phoneConsent: data.has('phoneConsent'),
          smsConsent: data.has('smsConsent'),
          emailConsent: data.has('emailConsent'),
          website: data.get('website'),
          consentVersion,
        }),
      });
      if (!response.ok) {
        setError(response.status === 400 ? 'Check your name, email address, and phone number.' :
          'The form is temporarily unavailable. Your information hasn’t been confirmed. Please try again later.');
        return;
      }
      const result = await response.json();
      if (!result.success) {
        setError('We couldn’t confirm your submission. Please try again.');
        return;
      }
      onContinue();
    } catch {
      setError('We couldn’t send your information. Please try again.');
    } finally {
      submitting.current = false;
      setPending(false);
    }
  }

  return (
    <dialog ref={dialogRef} className="lead-card" aria-labelledby="lead-heading"
      onCancel={(event) => event.preventDefault()}>
        <div className="lead-brand"><ShieldCheck aria-hidden="true" />{BRAND_NAME}</div>
        <h1 id="lead-heading" tabIndex={-1}>Discover Your Life Insurance Options</h1>
        <p>Enter your contact information to continue to the website. Contact permissions are optional.</p>
        <form onSubmit={submit} aria-describedby="lead-privacy">
          <div className="lead-fields">
            {fields.map(([name, label, type, autoComplete, maxLength]) => (
              <label key={name}>
                {label}
                <input name={name} type={type} autoComplete={autoComplete}
                  placeholder={label} maxLength={maxLength} required />
              </label>
            ))}
          </div>
          <div hidden>
            <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
          </div>
          <fieldset className="lead-consent">
            <legend>Contact permissions (optional)</legend>
            <label><input type="checkbox" name="phoneConsent" /><span>I would like a licensed broker from {BRAND_NAME} to contact me by telephone about my insurance inquiry.</span></label>
            <label><input type="checkbox" name="smsConsent" /><span>I agree to receive text messages from {BRAND_NAME} about my insurance options. Message frequency varies. Message and data rates may apply. Reply STOP to opt out or HELP for help. Consent is optional.</span></label>
            <label><input type="checkbox" name="emailConsent" /><span>I agree to receive follow-up emails from {BRAND_NAME} regarding my insurance inquiry.</span></label>
          </fieldset>
          {error && <p className="lead-error" role="alert">{error}</p>}
          <button className="lead-submit" type="submit" disabled={pending}>
            {pending ? 'Submitting…' : 'Continue to Website'} <ArrowRight size={19} aria-hidden="true" />
          </button>
        </form>
        <p id="lead-privacy" className="lead-privacy">
          We collect this information to receive your inquiry and follow up only through the channels you authorize. No obligation to purchase.
          {' '}<a href={PRIVACY_POLICY_URL} target="_blank" rel="noreferrer">Privacy Policy</a>
        </p>
    </dialog>
  );
}

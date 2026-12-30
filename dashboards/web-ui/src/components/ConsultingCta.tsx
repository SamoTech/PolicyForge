import { Mail } from 'lucide-react';

export const CONSULTING_EMAIL = 'contact@ossama-hashim.cv';
const MAILTO_HREF = `mailto:${CONSULTING_EMAIL}?subject=${encodeURIComponent(
  'PolicyForge — Remote Windows Hardening & GPO Work',
)}`;

export default function ConsultingCta() {
  return (
    <aside className="pf-consulting-cta" aria-label="Remote Windows hardening support" data-testid="consulting-cta">
      <div className="pf-consulting-body">
        <strong>Want this done on your fleet?</strong>
        <p>
          Remote Windows hardening and Group Policy work — direct support by Ossama Hashim
          {' '}
          (500 EGP in Egypt · $25 USD international).
        </p>
      </div>
      <a className="pf-btn pf-btn-sm pf-consulting-btn" href={MAILTO_HREF}>
        <Mail size={14} aria-hidden="true" />
        Email {CONSULTING_EMAIL}
      </a>
    </aside>
  );
}

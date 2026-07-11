import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, FileText, MessageCircleQuestion } from 'lucide-react';

const PageShell = ({ icon: Icon, eyebrow, title, description, children }) => {
  return (
    <section className="max-w-4xl mx-auto space-y-8">
      <div className="rounded-4xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm p-8 md:p-10">
        <div className="flex items-start gap-4">
          <div className="shrink-0 w-12 h-12 rounded-2xl bg-linear-to-br from-primary-500 to-emerald-600 text-white flex items-center justify-center shadow-lg shadow-primary-500/25">
            <Icon size={22} />
          </div>
          <div className="space-y-3">
            <p className="text-xs font-black uppercase tracking-[0.25em] text-primary-500">{eyebrow}</p>
            <h1 className="text-3xl md:text-4xl font-black tracking-tight text-slate-900 dark:text-white">{title}</h1>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">{description}</p>
          </div>
        </div>
      </div>

      <div className="space-y-5 text-slate-700 dark:text-slate-300 leading-relaxed">
        {children}
      </div>
    </section>
  );
};

const Section = ({ title, children }) => (
  <article className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 md:p-8 shadow-sm space-y-4">
    <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">{title}</h2>
    <div className="space-y-3">{children}</div>
  </article>
);

export const PrivacyPolicyPage = () => (
  <PageShell
    icon={ShieldCheck}
    eyebrow="Privacy Policy"
    title="How NearByPrice uses your information"
    description="We only collect the information needed to help you discover nearby shops, compare prices, and improve the service experience."
  >
    <Section title="Information we collect">
      <p>We may collect your account details, saved location, search activity, device information, and support messages when you use the platform.</p>
      <p>We use this data to personalize nearby results, keep your account secure, and troubleshoot issues.</p>
    </Section>
    <Section title="How we use and share data">
      <p>We do not sell personal data. We may share limited information with service providers that help us run the platform, such as hosting, analytics, and support tools.</p>
      <p>We may also disclose information when required by law or to protect users, shops, or our systems.</p>
    </Section>
    <Section title="Your choices">
      <p>You can update your account details, change location settings, and stop using the platform at any time. If you want data deletion help, contact support and we will review the request.</p>
    </Section>
  </PageShell>
);

export const TermsOfServicePage = () => (
  <PageShell
    icon={FileText}
    eyebrow="Terms of Service"
    title="The rules for using NearByPrice"
    description="By using the site, you agree to use the service responsibly and follow the terms below."
  >
    <Section title="Acceptable use">
      <p>Use the platform only for lawful purposes. Do not attempt to access accounts, scrape data at scale, disrupt the service, or upload harmful content.</p>
      <p>You are responsible for the accuracy of the information you provide, including shop details, reviews, and support requests.</p>
    </Section>
    <Section title="Service availability">
      <p>We aim to keep the platform available, but features may change, be limited, or be temporarily unavailable during maintenance or updates.</p>
    </Section>
    <Section title="Account responsibility">
      <p>You are responsible for keeping your credentials secure and for activity that happens under your account.</p>
      <p>If you believe your account has been compromised, contact support immediately.</p>
    </Section>
  </PageShell>
);

export const ContactSupportPage = () => (
  <PageShell
    icon={MessageCircleQuestion}
    eyebrow="Contact Support"
    title="Need help with your account or orders?"
    description="Reach out if you need account help, shop verification support, or have a question about the service."
  >
    <Section title="How to reach us">
      <p>Email: support@nearbyprice.com</p>
      <p>Phone: +91 98765 43210</p>
      <p>Support hours: Monday to Saturday, 9:00 AM to 6:00 PM</p>
    </Section>
    <Section title="What to include">
      <p>Include your name, registered email, the issue you are facing, and any screenshots or order details that help us investigate faster.</p>
    </Section>
    <div className="flex flex-wrap gap-3">
      <Link to="/" className="btn-primary">Go to Home</Link>
      <Link to="/privacy-policy" className="px-5 py-3 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold hover:border-primary-400 hover:text-primary-600 transition-colors">Privacy Policy</Link>
    </div>
  </PageShell>
);

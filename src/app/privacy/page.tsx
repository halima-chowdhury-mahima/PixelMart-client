
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  ShieldCheck,
  LockKeyhole,
  Database,
  Cookie,
  UserCheck,
  Mail,
  CreditCard,
  FileDown,
  Globe,
  Server,
} from "lucide-react";

const sections = [
  {
    number: "01",
    title: "Information We Collect",
    icon: Database,
    content:
      "When you use PixelMart, we may collect information you provide directly, including your name, email address, account details, profile information, and communications with our support team. We may also collect marketplace information such as products you publish, purchases you make, orders, and transaction-related records.",
  },
  {
    number: "02",
    title: "Account and Authentication Information",
    icon: UserCheck,
    content:
      "PixelMart uses authentication services to manage account registration, login sessions, and account security. Depending on the authentication method you use, relevant account information such as your name, email address, and profile image may be processed. You are responsible for maintaining the confidentiality of your account credentials and notifying us if you suspect unauthorized access.",
  },
  {
    number: "03",
    title: "How We Use Your Information",
    icon: UserCheck,
    content:
      "We use information to operate and improve PixelMart, create and manage user accounts, display marketplace products, process purchases, manage seller applications, provide customer support, communicate important service updates, prevent fraud, resolve disputes, and maintain platform security.",
  },
  {
    number: "04",
    title: "Payments and Transaction Information",
    icon: CreditCard,
    content:
      "When you purchase a digital product, transaction information such as the order reference, purchased items, amount, payment status, and relevant payment identifiers may be stored by PixelMart. Payments may be processed by third-party payment providers such as Stripe. Payment providers handle payment information according to their own privacy policies and security practices. PixelMart does not intend to store complete payment card numbers or card security codes on its own servers.",
  },
  {
    number: "05",
    title: "Digital Products and Downloads",
    icon: FileDown,
    content:
      "When you purchase digital products, we may process information about your orders and product access to provide the services you purchased. Sellers may provide product descriptions, images, and downloadable files. Access to purchased digital content may depend on payment confirmation, product availability, and applicable marketplace policies.",
  },
  {
    number: "06",
    title: "Cookies and Similar Technologies",
    icon: Cookie,
    content:
      "PixelMart may use cookies or similar technologies to maintain authentication sessions, remember preferences, support essential website functionality, and improve the user experience. You can manage cookies through your browser settings. Disabling certain cookies may affect some platform features or prevent parts of the website from functioning correctly.",
  },
  {
    number: "07",
    title: "Data Sharing and Third-party Services",
    icon: Globe,
    content:
      "We may share relevant information with service providers that help operate PixelMart, including authentication, database hosting, file storage, website hosting, and payment processing providers. Information may also be disclosed when required by applicable law, to protect platform users, investigate suspected fraud, enforce marketplace policies, or resolve legal disputes. We do not describe this as a sale of personal information.",
  },
  {
    number: "08",
    title: "Data Security",
    icon: LockKeyhole,
    content:
      "We aim to protect personal information through appropriate technical and organizational measures. These may include access controls, authentication, secure connections, and restricted access to relevant systems. However, no online service, internet transmission, or electronic storage method can guarantee absolute security.",
  },
  {
    number: "09",
    title: "Data Retention",
    icon: Server,
    content:
      "We retain information for as long as reasonably necessary to provide marketplace services, maintain account records, process transactions, support customers, resolve disputes, enforce agreements, and meet applicable legal or administrative requirements. Different categories of information may be retained for different periods depending on their purpose.",
  },
  {
    number: "10",
    title: "Your Privacy Rights and Choices",
    icon: UserCheck,
    content:
      "Depending on applicable laws, you may have the right to request access to, correction of, or deletion of personal information associated with your account. You may also update certain profile information through your account settings or contact our team with privacy-related questions. Some transaction or security records may need to be retained where legally permitted or required.",
  },
  {
    number: "11",
    title: "Children's Privacy",
    icon: ShieldCheck,
    content:
      "PixelMart is not intended for individuals who are not legally able to use the service under applicable laws. We do not knowingly seek to collect personal information from children in violation of applicable legal requirements. If you believe a child has provided personal information to us, please contact our team.",
  },
  {
    number: "12",
    title: "Changes to This Privacy Policy",
    icon: ShieldCheck,
    content:
      "We may revise this Privacy Policy as PixelMart develops or as our services and legal requirements change. Updated versions will be published on this page. The effective date shown above will indicate when the current version was published. We encourage users to review this page periodically.",
  },
];

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-cream">
      {/* Navigation */}
      <nav className="border-b border-border bg-cream">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-charcoal text-lg font-bold text-white">
              P
            </div>

            <span className="font-serif text-2xl font-semibold text-charcoal">
              PixelMart
            </span>
          </Link>

          <div className="hidden items-center gap-8 text-sm text-muted md:flex">
            <Link href="/" className="transition hover:text-charcoal">
              Home
            </Link>

            <Link href="/explore" className="transition hover:text-charcoal">
              Explore
            </Link>

            <Link href="/about" className="transition hover:text-charcoal">
              About
            </Link>

            <Link href="/contact" className="transition hover:text-charcoal">
              Contact
            </Link>
          </div>

          <Link
            href="/login"
            className="rounded-full bg-charcoal px-5 py-2.5 text-sm font-medium text-white transition hover:bg-gold"
          >
            Sign in
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="border-b border-border bg-surface">
        <div className="mx-auto max-w-5xl px-5 py-16 sm:px-8 sm:py-24">
          <Link
            href="/"
            className="mb-10 inline-flex items-center gap-2 text-sm text-muted transition hover:text-charcoal"
          >
            <ArrowLeft size={16} />
            Back to home
          </Link>

          <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-soft text-gold">
            <ShieldCheck size={28} />
          </div>

          <p className="mb-4 text-xs font-semibold tracking-[0.25em] text-gold">
            YOUR PRIVACY MATTERS
          </p>

          <h1 className="max-w-3xl font-serif text-5xl leading-tight text-charcoal sm:text-7xl">
            Privacy Policy
          </h1>

          <p className="mt-7 max-w-2xl text-base leading-8 text-muted">
            We believe trust starts with transparency. This policy explains
            what information PixelMart may collect, how it is used, how it is
            protected, and the choices available to you.
          </p>

          <p className="mt-8 text-xs font-medium tracking-wider text-muted">
            EFFECTIVE DATE: DECEMBER 21, 2026
          </p>
        </div>
      </section>

      {/* Introduction */}
      <section className="mx-auto grid max-w-5xl gap-10 px-5 py-16 sm:px-8 md:grid-cols-[1fr_280px]">
        <div>
          <h2 className="font-serif text-3xl text-charcoal">
            A little transparency goes a long way.
          </h2>

          <p className="mt-5 text-sm leading-8 text-muted">
            This Privacy Policy describes how PixelMart handles information
            when you visit our website, create an account, purchase digital
            products, publish products as a seller, or interact with our
            marketplace and support services.
          </p>

          <p className="mt-5 text-sm leading-8 text-muted">
            By using PixelMart, you acknowledge that you have had the
            opportunity to review this policy. Where consent is required by
            applicable law, we will seek it separately.
          </p>

          <p className="mt-5 text-sm leading-8 text-muted">
            This policy should be read together with our Terms and Conditions
            and any additional notices presented when using particular
            services.
          </p>
        </div>

        <aside className="h-fit rounded-2xl border border-border bg-surface p-6">
          <ShieldCheck size={25} className="text-gold" />

          <h3 className="mt-4 font-serif text-xl text-charcoal">
            Our commitment
          </h3>

          <p className="mt-3 text-sm leading-7 text-muted">
            Respecting your information, communicating clearly, and
            maintaining a safer marketplace experience.
          </p>
        </aside>
      </section>

      {/* Policy Sections */}
      <section className="mx-auto max-w-5xl px-5 pb-20 sm:px-8">
        <div className="mb-10">
          <p className="text-xs font-semibold tracking-[0.2em] text-gold">
            THE DETAILS
          </p>

          <h2 className="mt-3 font-serif text-3xl text-charcoal sm:text-4xl">
            Understanding our policy
          </h2>
        </div>

        <div className="divide-y divide-border border-y border-border">
          {sections.map((section) => {
            const Icon = section.icon;

            return (
              <article
                key={section.number}
                className="grid gap-5 py-8 sm:grid-cols-[70px_1fr]"
              >
                <div className="flex items-center gap-3 sm:block">
                  <span className="font-serif text-2xl text-gold">
                    {section.number}
                  </span>

                  <Icon size={20} className="text-muted sm:mt-4" />
                </div>

                <div>
                  <h3 className="font-serif text-2xl text-charcoal">
                    {section.title}
                  </h3>

                  <p className="mt-4 text-sm leading-8 text-muted">
                    {section.content}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Contact */}
      <section className="bg-charcoal px-5 py-16 text-white sm:px-8 sm:py-20">
        <div className="mx-auto flex max-w-5xl flex-col justify-between gap-8 md:flex-row md:items-center">
          <div className="max-w-xl">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#C5A77D]">
              HAVE A QUESTION?
            </p>

            <h2 className="mt-4 font-serif text-3xl sm:text-4xl">
              Your privacy questions matter.
            </h2>

            <p className="mt-4 text-sm leading-7 text-white/60">
              If you have questions about this policy, your account
              information, or how your information is handled, please contact
              our support team.
            </p>
          </div>

          <Link
            href="/contact"
            className="inline-flex shrink-0 items-center justify-center gap-3 rounded-full bg-[#C5A77D] px-7 py-4 text-sm font-semibold text-charcoal transition hover:bg-white"
          >
            <Mail size={17} />
            Contact our team
            <ArrowUpRight size={17} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-charcoal px-5 pb-8 text-white sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-5 border-t border-white/10 pt-8 sm:flex-row sm:items-center">
          <Link href="/" className="font-serif text-xl font-semibold">
            PixelMart.
          </Link>

          <div className="flex flex-wrap gap-6 text-xs text-white/50">
            <Link href="/about" className="transition hover:text-white">
              About
            </Link>

            <Link href="/contact" className="transition hover:text-white">
              Contact
            </Link>

            <Link href="/terms" className="transition hover:text-white">
              Terms
            </Link>

            <Link href="/privacy" className="text-[#C5A77D]">
              Privacy
            </Link>
          </div>

          <p className="text-xs text-white/40">
            © 2026 PixelMart. All rights reserved.
          </p>
        </div>
      </footer>
    </main>
  );
}

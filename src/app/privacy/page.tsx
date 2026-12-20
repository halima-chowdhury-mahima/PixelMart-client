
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
} from "lucide-react";

const sections = [
  {
    number: "01",
    title: "Information We Collect",
    icon: Database,
    content:
      "When you create an account or use PixelMart, we may collect information such as your name, email address, account details, profile information, and transaction-related information. Sellers may also provide store details and product information.",
  },
  {
    number: "02",
    title: "How We Use Your Information",
    icon: UserCheck,
    content:
      "We use collected information to provide and improve our marketplace services, manage user accounts, process purchases, support sellers, communicate important updates, prevent fraudulent activities, and maintain platform security.",
  },
  {
    number: "03",
    title: "Cookies and Similar Technologies",
    icon: Cookie,
    content:
      "PixelMart may use cookies or similar technologies to maintain sessions, remember preferences, improve website functionality, and understand how visitors use the platform. You can manage cookies through your browser settings.",
  },
  {
    number: "04",
    title: "Data Security",
    icon: LockKeyhole,
    content:
      "We aim to protect personal information through appropriate technical and organizational security measures. However, no internet-based service or electronic storage method can guarantee absolute security.",
  },
  {
    number: "05",
    title: "Third-party Services",
    icon: Database,
    content:
      "PixelMart may use third-party providers for authentication, payment processing, hosting, and other platform services. These providers may process relevant information according to their own privacy policies and applicable requirements.",
  },
  {
    number: "06",
    title: "Your Privacy Rights",
    icon: UserCheck,
    content:
      "Depending on applicable laws, you may have rights to access, correct, update, or request deletion of your personal information. You may also contact us with questions about how your information is handled.",
  },
  {
    number: "07",
    title: "Data Retention",
    icon: Database,
    content:
      "We retain information for as long as reasonably necessary to provide our services, maintain transaction records, meet legal obligations, resolve disputes, and enforce our platform policies.",
  },
  {
    number: "08",
    title: "Changes to This Policy",
    icon: ShieldCheck,
    content:
      "We may update this Privacy Policy as PixelMart evolves. When changes are made, the revised policy will be published on this page with an updated effective date.",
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
            what information PixelMart may collect, how it is used, and the
            choices available to you.
          </p>

          <p className="mt-8 text-xs font-medium tracking-wider text-muted">
            EFFECTIVE DATE: DECEMBER 16, 2026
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
            products, or interact with our marketplace. By using the platform,
            you acknowledge that you have read this policy.
          </p>

          <p className="mt-5 text-sm leading-8 text-muted">
            PixelMart is designed to connect buyers and independent creators.
            We aim to handle information responsibly and use it only for
            legitimate marketplace purposes.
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
              If you have questions about this policy or how your information
              is handled, our team would be happy to hear from you.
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

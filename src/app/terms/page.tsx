
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  FileText,
  UserCheck,
  ShoppingBag,
  Store,
  CreditCard,
  Copyright,
  ShieldCheck,
  Ban,
  Mail,
} from "lucide-react";

const sections = [
  {
    number: "01",
    title: "Acceptance of Terms",
    icon: FileText,
    content:
      "By accessing or using PixelMart, you agree to follow these Terms and Conditions and applicable laws. If you do not agree with these terms, please do not use the platform.",
  },
  {
    number: "02",
    title: "User Accounts",
    icon: UserCheck,
    content:
      "Users must provide accurate information when creating an account and keep their login credentials secure. You are responsible for activities performed through your account. You must notify the platform if you suspect unauthorized access.",
  },
  {
    number: "03",
    title: "Buyer Responsibilities",
    icon: ShoppingBag,
    content:
      "Buyers should review product descriptions, previews, compatibility information, and licensing details before purchasing. Purchased digital products must be used according to the applicable product license.",
  },
  {
    number: "04",
    title: "Seller Responsibilities",
    icon: Store,
    content:
      "Sellers must provide accurate product descriptions, upload original or properly licensed content, and deliver products that match their listings. Seller access may require an application and approval by PixelMart administrators.",
  },
  {
    number: "05",
    title: "Product Listings and Approval",
    icon: FileText,
    content:
      "Products submitted by sellers may be reviewed before publication. PixelMart reserves the right to reject, remove, or request changes to listings that violate platform policies, infringe intellectual property, or contain misleading information.",
  },
  {
    number: "06",
    title: "Payments, Fees and Refunds",
    icon: CreditCard,
    content:
      "Payments may be processed through supported third-party payment providers. PixelMart may charge a marketplace commission on eligible sales. Applicable prices, fees, and refund conditions should be displayed or communicated before a transaction is completed.",
  },
  {
    number: "07",
    title: "Intellectual Property",
    icon: Copyright,
    content:
      "Creators retain ownership of their original intellectual property unless otherwise agreed. By listing a product, sellers confirm that they have the necessary rights to distribute it and grant buyers the permissions described in the product license.",
  },
  {
    number: "08",
    title: "Prohibited Activities",
    icon: Ban,
    content:
      "Users must not upload stolen, illegal, harmful, deceptive, or infringing content; manipulate reviews or transactions; attempt unauthorized access; distribute malicious files; or misuse the marketplace.",
  },
  {
    number: "09",
    title: "Account Suspension and Termination",
    icon: ShieldCheck,
    content:
      "PixelMart may restrict, suspend, or terminate accounts that violate these terms or create risks for the marketplace or its users. Where appropriate, users may be contacted regarding relevant account actions.",
  },
  {
    number: "10",
    title: "Changes to These Terms",
    icon: FileText,
    content:
      "These terms may be updated as the platform develops. Updated terms will be published on this page. Continued use of PixelMart after changes take effect indicates acceptance of the revised terms, where permitted by applicable law.",
  },
];

export default function TermsPage() {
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
            <FileText size={28} />
          </div>

          <p className="mb-4 text-xs font-semibold tracking-[0.25em] text-gold">
            THE RULES OF OUR MARKETPLACE
          </p>

          <h1 className="max-w-3xl font-serif text-5xl leading-tight text-charcoal sm:text-7xl">
            Terms &amp; Conditions
          </h1>

          <p className="mt-7 max-w-2xl text-base leading-8 text-muted">
            These terms explain the responsibilities and expectations for
            everyone using PixelMart, whether you are discovering products,
            making purchases, or sharing your own creations.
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
            A marketplace built on trust.
          </h2>

          <p className="mt-5 text-sm leading-8 text-muted">
            PixelMart connects independent creators with people looking for
            useful digital products. These Terms and Conditions help establish
            a fair and responsible experience for buyers, sellers, and the
            platform.
          </p>

          <p className="mt-5 text-sm leading-8 text-muted">
            Please read these terms carefully before using our services.
            Specific product licenses, payment conditions, and applicable
            policies may also apply to individual transactions.
          </p>
        </div>

        <aside className="h-fit rounded-2xl border border-border bg-surface p-6">
          <ShieldCheck size={25} className="text-gold" />
          <h3 className="mt-4 font-serif text-xl text-charcoal">
            Fair for everyone
          </h3>
          <p className="mt-3 text-sm leading-7 text-muted">
            Clear expectations help protect buyers, creators, and the
            marketplace community.
          </p>
        </aside>
      </section>

      {/* Terms Sections */}
      <section className="mx-auto max-w-5xl px-5 pb-20 sm:px-8">
        <div className="mb-10">
          <p className="text-xs font-semibold tracking-[0.2em] text-gold">
            THE DETAILS
          </p>
          <h2 className="mt-3 font-serif text-3xl text-charcoal sm:text-4xl">
            Our terms of service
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
              NEED CLARIFICATION?
            </p>

            <h2 className="mt-4 font-serif text-3xl sm:text-4xl">
              We are here to help.
            </h2>

            <p className="mt-4 text-sm leading-7 text-white/60">
              If you have questions about these terms or how PixelMart works,
              get in touch with our team.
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
            <Link href="/terms" className="text-[#C5A77D]">
              Terms
            </Link>
            <Link href="/privacy" className="transition hover:text-white">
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

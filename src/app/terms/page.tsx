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
  Download,
  Scale,
  AlertTriangle,
  RefreshCcw,
  LockKeyhole,
  CircleDollarSign,
  Gavel,
} from "lucide-react";

const sections = [
  {
    number: "01",
    title: "Acceptance of Terms",
    icon: FileText,
    content:
      "By accessing, registering for, or using PixelMart, you agree to these Terms and Conditions and applicable laws. These terms apply to all visitors, buyers, sellers, and other users of the marketplace. If you do not agree, you must stop using the platform. Additional product-specific licenses and policies may apply to individual purchases.",
  },
  {
    number: "02",
    title: "Eligibility and User Accounts",
    icon: UserCheck,
    content:
      "You must be legally able to enter into a binding agreement to use PixelMart. You agree to provide accurate, current, and complete information when creating an account and to keep that information updated. You are responsible for protecting your login credentials and for activity performed through your account. Do not share your credentials or attempt to access another user's account. Contact us if you suspect unauthorized access.",
  },
  {
    number: "03",
    title: "Buyer Responsibilities",
    icon: ShoppingBag,
    content:
      "Buyers should carefully review product descriptions, previews, compatibility requirements, file formats, pricing, and license conditions before placing an order. You are responsible for checking whether a digital product meets your needs. You must use purchased products only within the permissions granted by the applicable product license. You may not redistribute, resell, share, or commercially exploit a product beyond the rights granted by its creator.",
  },
  {
    number: "04",
    title: "Seller Applications and Approval",
    icon: Store,
    content:
      "Users who want to sell on PixelMart may be required to submit a seller application. Seller access is subject to platform review and approval. Submitting an application does not guarantee acceptance. PixelMart may request additional information, reject an application, or restrict seller access when necessary to protect the marketplace and its users.",
  },
  {
    number: "05",
    title: "Seller Responsibilities and Product Quality",
    icon: ShieldCheck,
    content:
      "Sellers must provide accurate product titles, descriptions, prices, previews, categories, and other listing information. Sellers are responsible for ensuring that uploaded files are safe, functional, accurately described, and delivered in the condition represented by the listing. Sellers must not upload misleading, stolen, illegal, harmful, or unauthorized material. Sellers are responsible for maintaining the rights and permissions needed to distribute their products.",
  },
  {
    number: "06",
    title: "Product Review and Marketplace Moderation",
    icon: FileText,
    content:
      "Products submitted by sellers may be reviewed before they become publicly available. PixelMart may approve, reject, hide, suspend, or remove listings that violate these terms, contain misleading information, create security risks, or infringe another person's rights. Product approval does not mean that PixelMart owns, creates, or guarantees the product. PixelMart may review listings and related activity to help maintain marketplace quality.",
  },
  {
    number: "07",
    title: "Pricing, Platform Commission and Seller Earnings",
    icon: CircleDollarSign,
    content:
      "Product prices are displayed on the relevant listings and are payable according to the checkout information shown before an order is placed. Under the current marketplace commission model, 10% of an eligible product sale is allocated as the platform commission and 90% as the seller's share. The applicable order calculation, payment status, refunds, adjustments, and any other disclosed charges may affect the final amount. Sellers should review their dashboard and any applicable seller instructions for transaction information.",
  },
  {
    number: "08",
    title: "Payments and Payment Providers",
    icon: CreditCard,
    content:
      "Payments may be processed through third-party payment providers, including Stripe where available. By completing a purchase, you authorize the applicable payment provider to process the transaction using the payment method you select. Payment processing may be subject to the provider's own terms, privacy policy, verification procedures, and availability. PixelMart does not guarantee uninterrupted availability of third-party payment services. An order is not considered successfully paid merely because a checkout session has been initiated.",
  },
  {
    number: "09",
    title: "Digital Product Access and Downloads",
    icon: Download,
    content:
      "PixelMart is a digital marketplace. Where a purchased product is made available for download or access, that access is subject to successful payment verification and the applicable product license. Buyers must not bypass access restrictions, share private download links without permission, or attempt to obtain products without completing the required purchase. Access may be temporarily unavailable due to technical issues, maintenance, security checks, or circumstances outside the platform's control.",
  },
  {
    number: "10",
    title: "Refunds, Cancellations and Disputes",
    icon: RefreshCcw,
    content:
      "Refund eligibility depends on the circumstances of the transaction, applicable consumer protection laws, the payment provider's rules, and any refund conditions disclosed by PixelMart or the seller. Because digital products may be delivered electronically, buyers should review product information before purchasing. Submitting a refund request does not guarantee approval. Payment disputes and chargebacks may require transaction evidence and may affect the related order or account while the matter is reviewed. Nothing in these terms removes rights that cannot legally be excluded.",
  },
  {
    number: "11",
    title: "Intellectual Property and Product Licenses",
    icon: Copyright,
    content:
      "Sellers retain ownership of intellectual property they own or are authorized to distribute. By submitting a listing, a seller confirms that they have the necessary rights, permissions, and licenses to make the product available through PixelMart. Sellers grant PixelMart the limited permission needed to host, display, promote, and distribute listing materials for operating the marketplace. Buyers receive only the usage rights stated in the relevant product license. Purchasing a product does not automatically transfer its copyright or ownership to the buyer.",
  },
  {
    number: "12",
    title: "Copyright Complaints and Infringing Content",
    icon: Gavel,
    content:
      "If you believe a product or listing infringes your copyright or other intellectual property rights, please contact PixelMart through the Contact page and provide enough information to identify the material and explain your claim. We may review complaints, request supporting information, restrict access to disputed content, or remove listings where appropriate. Sellers may be asked to respond to complaints and provide evidence of their distribution rights.",
  },
  {
    number: "13",
    title: "Prohibited Activities",
    icon: Ban,
    content:
      "Users must not upload or distribute illegal, stolen, deceptive, harmful, malicious, or infringing content; manipulate reviews, orders, payments, or marketplace activity; use another person's account; attempt unauthorized access to platform systems; interfere with platform security; scrape or misuse data without authorization; or use PixelMart for fraud, harassment, or other unlawful activity. Attempts to exploit vulnerabilities or bypass payment and download restrictions are also prohibited.",
  },
  {
    number: "14",
    title: "Reviews, Feedback and User Content",
    icon: UserCheck,
    content:
      "Users must ensure that reviews, feedback, and other submitted content are honest, relevant, and based on genuine experiences. Fake reviews, impersonation, abusive content, spam, and attempts to manipulate product ratings are prohibited. You retain rights to content you own, but you grant PixelMart permission to display and use submitted content as reasonably necessary to operate and improve the marketplace. We may remove content that violates these terms.",
  },
  {
    number: "15",
    title: "Privacy and Account Security",
    icon: LockKeyhole,
    content:
      "PixelMart processes account, transaction, and usage information as described in its Privacy Policy. Users must not attempt to access personal information, payment information, or private files belonging to other users. We use authentication, access restrictions, and other reasonable measures to protect the platform, but no online service can guarantee absolute security. Please review our Privacy Policy for more information about data handling.",
  },
  {
    number: "16",
    title: "Suspension and Account Termination",
    icon: AlertTriangle,
    content:
      "PixelMart may investigate suspected violations and may restrict, suspend, or terminate accounts, seller privileges, listings, or access to platform features when reasonably necessary to enforce these terms, protect users, comply with legal requirements, or address security risks. Where appropriate, we may notify the affected user. Suspension or termination does not automatically cancel outstanding legal or payment obligations.",
  },
  {
    number: "17",
    title: "Third-Party Services and External Links",
    icon: ArrowUpRight,
    content:
      "PixelMart may rely on third-party services for authentication, payment processing, hosting, and other operational purposes. External websites and services are operated independently and may have their own terms, privacy practices, and availability. PixelMart is not responsible for the content or policies of independent third-party services. Users should review the relevant provider's terms before using those services.",
  },
  {
    number: "18",
    title: "Platform Availability and Disclaimer",
    icon: ShieldCheck,
    content:
      "We aim to keep PixelMart available and functioning properly, but uninterrupted access is not guaranteed. Features may change, become temporarily unavailable, or require maintenance. Product descriptions and seller-provided materials are the responsibility of the relevant seller. To the extent permitted by applicable law, PixelMart does not guarantee that every listing, product, or third-party service will meet every user's expectations.",
  },
  {
    number: "19",
    title: "Limitation of Liability",
    icon: Scale,
    content:
      "To the extent permitted by applicable law, PixelMart will not be responsible for indirect, incidental, special, or consequential losses arising from the use of the marketplace, third-party service interruptions, or user-generated product listings. Nothing in these terms excludes or limits liability where such exclusion or limitation is prohibited by law, including any rights that consumers cannot legally waive.",
  },
  {
    number: "20",
    title: "Changes to These Terms",
    icon: FileText,
    content:
      "We may update these Terms and Conditions as PixelMart develops, its services change, or legal requirements evolve. Updated terms will be published on this page with a revised effective date where appropriate. Users should review this page periodically. Where applicable law requires notice or consent for a material change, we will follow those requirements.",
  },
  {
    number: "21",
    title: "Contact and Questions",
    icon: Mail,
    content:
      "If you have questions about these terms, a product listing, a transaction, seller responsibilities, or a possible policy violation, please contact the PixelMart team through the Contact page. Include relevant order or listing information when it helps us understand your request. Do not include passwords or full payment card details in your message.",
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
            These terms explain the rights, responsibilities, and expectations
            for everyone using PixelMart — whether you are exploring digital
            products, making purchases, or selling your own creations.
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
            A marketplace built on trust.
          </h2>

          <p className="mt-5 text-sm leading-8 text-muted">
            PixelMart connects independent creators with people looking for
            useful digital products. These Terms and Conditions establish
            expectations for buyers, sellers, and the platform so that
            marketplace activity can take place responsibly.
          </p>

          <p className="mt-5 text-sm leading-8 text-muted">
            Please read these terms carefully before using our services.
            Individual products may have their own licenses, and transactions
            may also be subject to payment-provider conditions and applicable
            consumer protection laws.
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

      {/* Important Marketplace Information */}
      <section className="mx-auto max-w-5xl px-5 pb-8 sm:px-8">
        <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
          <p className="text-xs font-semibold tracking-[0.2em] text-gold">
            MARKETPLACE BASICS
          </p>

          <h2 className="mt-3 font-serif text-2xl text-charcoal">
            Important things to know
          </h2>

          <div className="mt-6 grid gap-6 sm:grid-cols-3">
            <div>
              <ShoppingBag size={21} className="text-gold" />
              <h3 className="mt-3 font-semibold text-charcoal">
                Digital products
              </h3>
              <p className="mt-2 text-sm leading-7 text-muted">
                Check product details and license conditions before purchasing.
              </p>
            </div>

            <div>
              <Store size={21} className="text-gold" />
              <h3 className="mt-3 font-semibold text-charcoal">
                Seller approval
              </h3>
              <p className="mt-2 text-sm leading-7 text-muted">
                Seller access and product listings may be reviewed before
                approval.
              </p>
            </div>

            <div>
              <CircleDollarSign size={21} className="text-gold" />
              <h3 className="mt-3 font-semibold text-charcoal">
                Marketplace commission
              </h3>
              <p className="mt-2 text-sm leading-7 text-muted">
                The current eligible-sale split is 90% seller share and 10%
                platform commission.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Terms Sections */}
      <section className="mx-auto max-w-5xl px-5 pb-20 pt-12 sm:px-8">
        <div className="mb-10">
          <p className="text-xs font-semibold tracking-[0.2em] text-gold">
            THE DETAILS
          </p>
          <h2 className="mt-3 font-serif text-3xl text-charcoal sm:text-4xl">
            Our terms of service
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-muted">
            Please review each section to understand how purchases, selling,
            payments, digital products, and marketplace responsibilities work.
          </p>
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
              If you have questions about these terms, a product, a purchase,
              or seller responsibilities, get in touch with our team.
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
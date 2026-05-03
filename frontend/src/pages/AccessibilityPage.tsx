export default function AccessibilityPage() {
  return (
    <main id="main-content" className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 page-enter">
      <div className="accent-divider mb-6" aria-hidden="true" />
      <h1 className="font-display text-4xl font-bold text-snow-50 mb-4">Accessibility Statement</h1>
      <p className="font-body text-sm text-snow-300/60 mb-10">Last updated: 2 May 2026</p>

      <div className="prose-custom space-y-8 font-body text-sm text-snow-300/75 leading-relaxed">

        <section aria-labelledby="commit-heading">
          <h2 id="commit-heading" className="font-display text-2xl font-bold text-snow-100 mb-3">Our Commitment</h2>
          <p>LUXE Store is committed to ensuring digital accessibility for people with disabilities. We continually improve the user experience for everyone and apply relevant accessibility standards.</p>
        </section>

        <section aria-labelledby="standards-heading">
          <h2 id="standards-heading" className="font-display text-2xl font-bold text-snow-100 mb-3">Conformance Status</h2>
          <p>We aim to conform to the <strong className="text-snow-100">Web Content Accessibility Guidelines (WCAG) 2.1 Level AA</strong>. This site has been built with the following accessibility features:</p>
          <ul className="mt-4 space-y-2 ml-4 list-disc marker:text-volt-400">
            {[
              'Skip navigation link to bypass repeated content',
              'All interactive elements have visible focus indicators (3px lime outline)',
              'Minimum touch target size of 44×44px on all buttons and links',
              'All images have descriptive alt text or are marked decorative',
              'All form inputs have associated visible labels (never placeholder-only)',
              'Error messages are announced via ARIA live regions',
              'Cart dialog uses focus trapping and Escape-to-close',
              'Colour contrast ratio ≥ 4.5:1 for all text (verified with APCA)',
              'Keyboard navigation tested across all major workflows',
              'Respects prefers-reduced-motion for users sensitive to animation',
              'Breadcrumb and page landmark regions (header, main, nav, footer)',
              'ARIA roles, labels, states used throughout (aria-expanded, aria-current, aria-live)',
            ].map(item => <li key={item}>{item}</li>)}
          </ul>
        </section>

        <section aria-labelledby="known-heading">
          <h2 id="known-heading" className="font-display text-2xl font-bold text-snow-100 mb-3">Known Limitations</h2>
          <ul className="mt-2 space-y-2 ml-4 list-disc marker:text-coral-400">
            <li>Stripe Elements (third-party) — we cannot guarantee WCAG conformance of the Stripe payment UI</li>
            <li>Some vendor-uploaded product images may lack alt text if not provided by the seller</li>
          </ul>
        </section>

        <section aria-labelledby="feedback-heading">
          <h2 id="feedback-heading" className="font-display text-2xl font-bold text-snow-100 mb-3">Feedback & Contact</h2>
          <p>We welcome your feedback on the accessibility of LUXE Store. If you experience barriers, please contact us:</p>
          <address className="not-italic mt-3 space-y-1">
            <p>Email: <a href="mailto:accessibility@luxestore.co.za" className="text-volt-400 underline underline-offset-2 hover:text-volt-300">accessibility@luxestore.co.za</a></p>
            <p>We aim to respond within 2 business days.</p>
          </address>
        </section>
      </div>
    </main>
  );
}

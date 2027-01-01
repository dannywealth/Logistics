# Logistics website

Marketing, booking and tracking website for a Nigerian logistics and delivery company.
Next.js (App Router), React, TypeScript and plain CSS. No UI library.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
npm run test:e2e -- --trace off   # needs a build first
```

## Edit before launch

All business content is in `src/content`.

| What | File |
| --- | --- |
| Company name (working name: Sendam), phone, email, address, WhatsApp number, social links, login address | `site.ts` |
| Statistics (**sample figures now**; set `statsAreSamples` to `false` once real) | `site.ts` |
| Cities served | `coverage.ts` |
| Services | `services.ts` |
| Benefits, steps, industries, FAQs | `home.ts` |
| Testimonials (**sample reviews with invented people now**; set `placeholder: false` on real ones) | `home.ts` |
| Privacy policy and terms (placeholders) | `src/app/privacy`, `src/app/terms` |
| Brand colours, radii, spacing | top of `src/app/globals.css` |

Changing the name updates the logo text, footer wordmark, titles and copy. The mark is in
`src/components/Logo.tsx`; it is also part of `same-day.webp`, its halftone print, and the truck
on the truck and lorry in `scripts/objects/scene.js`.

## Connect a backend

Nothing pretends to be live. Until these variables are set, forms say the request has not been
sent and offer WhatsApp with the details filled in, and tracking serves labelled sample data only.
Copy `.env.example` to `.env.local`.

| Feature | Variable | Contract |
| --- | --- | --- |
| Booking / delivery quote | `QUOTE_WEBHOOK_URL` | Receives a JSON `POST` of `BookingRequest` plus `submittedAt`. Any 2xx means received. |
| Business quote / contact | `CONTACT_WEBHOOK_URL` | Receives a JSON `POST` of `EnquiryRequest` plus `submittedAt`. |
| Auth for both | `WEBHOOK_TOKEN` | Sent as a bearer token. |
| Tracking | `TRACKING_API_URL`, `TRACKING_API_TOKEN` | `GET {url}/{number}` returns `Shipment`, or 404. |
| Customer login | `portalUrl` in `site.ts` | Login redirects there. |

Types are in `src/lib/types.ts`. Validation in `src/lib/validation.ts` runs in the browser and again
on the server. Add rate limiting or bot protection when you connect the webhooks.

## Look

White paper, navy ink, orange and blue. Instrument Serif for headings, Manrope for text, Geist Mono
for small data. Colours, radii and fonts are variables at the top of `src/app/globals.css`.

- Hero: the big word, map and vehicles are in `src/components/HeroStage.tsx`. Roads, cities, vehicles and their
  starting points are lists in `src/components/heroRoutes.ts`. The vehicles are sprite strips in `public/vehicles`
  (13 headings each), drawn by `scripts/objects`. The deliveries on the map are decoration, not live data.
- Final section cartons: positions and landing spots are the list at the top of `src/components/FinalCta.tsx`.
- How it works: four animated scenes in `src/components/HowItWorks.tsx`. They play on scroll and replay on hover.
- Main headings: letters turn into 3D objects under a mouse pointer (`src/components/PlayText.tsx`). The objects
  are in `public/objects`, drawn by `scripts/objects`.
- Hero scroll: the page holds while a hillside rises over the map and the text blurs (`src/components/HeroScroll.tsx`).
  The hillside is drawn by `node scripts/hill.mjs`. The length of the hold is the `180svh` on `.hero-scroll`. Skipped on very short screens and with reduced motion.
- Main buttons (`.btn-primary`): glossy black, lowercase by CSS. Strands stick to the mouse, stretch and snap
  (`src/components/StickyButtons.tsx`). The glove cursors in `public/cursors` are drawn by `scripts/cursors.mjs`.
- Light and dark: colours are variables at the top of `globals.css`, with the dark values under `[data-theme="dark"]`.
  Light is the default; `src/components/ThemeSwitch.tsx` saves the visitor's choice on their device.
- With reduced motion on, vehicles stand still, scenes and cartons show their final state, and headings stay as text.

## Photography

Photos are from Unsplash and Pexels, stored in `public/images`. The delivery box was recoloured with the
brand mark and lettering was removed from one truck. Replace them with your own vehicles, riders and
warehouse when you can, keeping the same file names. The services on the home page show halftone prints of
the photos from `public/art`; make a new print with `scripts/halftone.py` (usage is at the top of the file).

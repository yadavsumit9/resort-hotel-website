# Paresh Holiday Resort

A single-page client demo for a resort and hotel in Mulshi. Revision 14 opens with a poolside photograph, custom lettering and a compact date and guest selector. The 27 linked topics remain on one page. Contact us opens a short question form. Six shortcuts lead to rooms, the pool, dining, day visits, nature walks and events. It runs without a backend, build step, API keys, accounts, analytics or payment processing.

## Preview

Open public/index.html in a current browser or start a local server with the following command from the repository root.

    python -m http.server 4173 --directory public

Visit http://localhost:4173/. Vercel serves the public folder directly. Only files in public are delivered to visitors.

## Editing

- public/index.html contains the 27 sections, facility shortcuts and English content. Preserve section IDs when editing shortcuts. PLAN.md describes the intended order.
- public/style.css defines the base layouts and the lake blue and leaf green palette. Keep colour changes in the root variables so the main page, dialogs and controls stay consistent. public/interactive.css supplies the shared responsive controls and dialogs. public/estate.css holds the section layouts and motion preferences. public/arrival.css controls the full-viewport hero and opening animation, header, date and guest controls, and footer lettering.
- public/app.js manages navigation, touch and keyboard galleries, sample stories, the interactive schedule, the expandable map, five visit enquiry drafts, general reception questions, date validation and the WhatsApp preview. There is no database or availability check. A guest must send the message themselves.
- public/languages.js maps English text to Hindi and Marathi. Update corresponding keys after any edits. Get native-speaker approval before publication.
- public/settings.js collects property contacts and destinations. Zero links are required for the demo. Only verified property-specific links should be added. Use the number with country code and digits only for WhatsApp.
- public/photos contains illustrative AI-generated photography. The pool scene, lake view and people shown are examples. The hero uses paresh-pool.webp for landscape and paresh-pool-portrait.webp for portrait. Keep the image preloads and picture sources in sync if replacing them. Replace them with approved property photographs before opening to guests. public/fonts and public/licenses.txt include local fonts and icon notices, including Manrope and Inter. The wordmark and lake emblem are custom SVG elements.

The property handles all pricing privately. Keep public content, translations, partner descriptions and WhatsApp drafts free of amounts and pricing language. Visitors can use the visit form to share dates, party size and preferences or use Contact us without dates.

## Before accepting real guests

The client confirmed the name Paresh Holiday Resort. Confirm the exact location and entrance pin, all room facts, dates, permissions, services, venues, capacity, hours, cancellation policies and accessibility. Replace sample media, maps and descriptions with approved content. Set Google Business Profile, MakeMyTrip, Goibibo, email, phone and Instagram links and verify ownership. The demo shows the area on Google Maps and does not invent reviews or a reception number.

Supply a local, captioned tour video and approved public Reel links, then update the preview labels, alt text, metadata, privacy and terms. Recheck all three languages. Change demo to false only when the designated WhatsApp recipient has been confirmed. Remove the noindex directives in the page and Vercel configuration when the client approves search indexing.

## Demo QA

Run tests/smoke.py with Python Playwright and Chromium installed. Optionally set CHROMIUM_PATH to a locally installed executable. Run with no argument for the local HTML, or pass a deployed demo URL. The test never sends a message or makes a booking.

### Guest ratings

In public/settings.js, keep the five reviewPlatforms entries in sprite order. To go live, supply verified HTTPS listing URLs in links, enter numeric score and total on each reviewPlatforms entry, and disable demo once all property information is verified. Unlinked platforms and sample scores are excluded from live mode. Review counts are maintained manually. The demonstration uses Google searches scoped to each platform while listing URLs are blank.

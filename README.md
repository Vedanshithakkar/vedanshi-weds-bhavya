# Vedanshi & Bhavya: wedding invitation

A flight-themed wedding invitation website for **Saturday, 27 February 2027**, served by GitHub Pages from `docs/`.

- **Cover:** an aircraft cabin window. "Raise the shade" opens the sky and starts the music. `…/?to=Patel%20family` adds "Dear Patel family,".
- **Flight:** scrolling moves through the day, from sunrise to a starry night, past every ceremony and meal. The clouds and the aircraft are drawn live with WebGL (`docs/sky/scene.js`, three.js r128).
- **After the flight:** program, photos, venue map with QR code, and an RSVP boarding pass that opens WhatsApp.
- **Music:** "Mangal Rang" through the official T-Series YouTube player. If it can't play, a santoor made in the browser plays instead. The label blocks the song on local files, so it is only heard on the real site.
- `docs/personalize.html` is a private invite sender with personal links and WhatsApp buttons. It is not linked from the invitation.
- `docs/invitation/` is a second, formal invitation.

## Editing

| What | Where |
|---|---|
| Ceremonies, times, venue, RSVP number, song | top of `docs/sky/page.js` |
| Wording and link preview text | `docs/index.html` |
| Colours and layout | `docs/sky/sky.css` |
| Sky colours and the aircraft | `docs/sky/scene.js` |
| Photos | `tools/photos.json`, then `node tools/build-images.cjs` |
| Venue QR code and link-preview picture | `tools/make-share-images.py` |
| Formal invitation | `docs/invitation/index.html`, and `CONFIG` in its `app.js` |

The home address is left out on purpose. This repository is public.

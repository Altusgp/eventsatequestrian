# Events at Equestrian Woods

The website at https://eventsatequestrian.com, served by GitHub Pages from the `main` branch.
`CNAME` holds the custom domain.

## Pages

- `index.html` – the venue: overview, rates, hosted bar, directions, questions and a general inquiry form
- `weddings.html` – wedding packages, bar packages and the wedding inquiry form
- `events.html` – corporate and private events, the hourly rate and the event inquiry form
- `gallery.html` – photos, with a full-screen viewer

All pages share `site.css` and `site.js`. Photos are in `img/`, fonts in `fonts/`.

## Inquiry forms

`site.js` sends each form through EmailJS (service and template IDs at the top of the file).
The email's layout is the template in the EmailJS dashboard; `emailjs-template.html` is a copy of it.
Name, email, phone, event type and preferred date fill the template's own fields; every other
answer is listed in the message.

## Address

The venue address appears in each page's footer and structured data (`application/ld+json`), and in
the "Find us" section and map on `index.html`. Change it in all of those places together.

## Previewing

Serve the folder, for example `python -m http.server`, and open http://localhost:8000.

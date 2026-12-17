# Basavanagowda DK

Senior Software Engineer | Azure Cloud Engineer | Moodle/PHP Developer. Immediate joiner.

**Live:** [basavanagowdadk.github.io/Portfolio](https://basavanagowdadk.github.io/Portfolio/)

## Sections

- **Home:** headline, rotating role line, production dashboard card, and a hiring lens (Moodle/PHP Developer, Azure Cloud Engineer, Azure DevOps Engineer) that links to matching projects
- **Impact:** about 300,000 users, 80% lower related infrastructure cost, compute 52% below pay-as-you-go, plus an animated architecture diagram
- **Experience** at Succeed Technologies, split into Moodle & PHP development and Azure cloud & DevOps
- **Projects**, filterable by Cloud & DevOps and Moodle & PHP
- **Skills**, **Awards**, training and education
- **Contact**, with a form, copy-to-clipboard email and phone, and the resume download

## UX features

- Command menu: `Ctrl`/`Cmd` + `K` to jump to a section, download the resume, copy the email, or switch theme
- Light and dark theme, remembered between visits
- Section dot navigation, scroll progress bar, back-to-top button, and a sticky Email/Resume bar on mobile
- Scroll reveal, count-up numbers, 3D tilt and cursor glow on cards
- Respects `prefers-reduced-motion`; print stylesheet included

## Stack

HTML, CSS, and JavaScript. No framework, no build step. Hosted on GitHub Pages.

| File | Role |
| --- | --- |
| `index.html` | Page content, SEO meta tags, and structured data |
| `style.css` | Layout, theme, and animations |
| `script.js` | Navigation, tabs, filters, theme, command menu, and effects |
| `img/hero.jpg` | Portrait |
| `img/favicon.svg` | DK logo, used as the header mark and icon |
| `img/logo-mark.svg` | DK mark with a transparent background |
| `img/logo-512.png`, `img/favicon.png`, `img/apple-touch-icon.png` | Logo exports |
| `Basavanagowda_DK_Resume.pdf` | Resume download |

## Run locally

The page sets `<base href="/">` off GitHub Pages, so serve it from the project root:

```bash
git clone https://github.com/BASAVANAGOWDADK/Portfolio.git
cd Portfolio
npx serve -l 5173
```

Open [http://localhost:5173](http://localhost:5173).

## Updating content

Edit the text in `index.html`. Replace `Basavanagowda_DK_Resume.pdf` to update the resume download.

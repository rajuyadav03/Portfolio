# Raj U. Yadav — Interactive Portfolio

An interactive, neo-brutalist personal portfolio and CLI terminal built with vanilla HTML5, CSS3, and JavaScript. Zero frameworks, zero build tools, zero runtime overhead — engineered with precision, high-contrast aesthetics, and micro-animations.

**Live Portfolio**: [Raj U. Yadav — Full-Stack Developer](https://rajuyadav007.vercel.app/)  
**Interactive Terminal**: [Terminal Mode](https://rajuyadav007.vercel.app/terminal.html)

---

## Overview

Personal portfolio for **Raj U. Yadav**, a full-stack developer in Mumbai with a B.E. in Electronics & Computer Science. I build websites, online stores and desktop apps with React, Next.js, Node.js and MongoDB.

## Design System & Architecture

Neo-brutalism (also called neo-brutalist web design) is a UI style inspired by brutalist architecture - raw, bold, and unapologetically loud. It rejects the polished, rounded, drop-shadowed sameness of modern web design and replaces it with:

- **Thick black borders** - every element has a hard, visible edge
- **Flat, offset box shadows** - no soft gradients or blurs, just solid color blocks shifted by a few pixels (`box-shadow: 8px 8px 0 #000`)
- **High-contrast color palettes** - bright yellows, pinks, cyans, and greens on white/dark backgrounds
- **Visible structure** - the "bones" of the layout are intentionally exposed, not hidden behind smooth transitions
- **Playful imperfection** - torn paper edges, tape stickers, hand-drawn vibes mixed with geometric precision

This site leans into a **hand-crafted, high-contrast** take on neo-brutalism: paper tear dividers, a falling SVG terminal icon, highlight markers that animate on scroll, and an interactive system architecture blueprint.

## Design Decisions

### Color System

The palette uses CSS custom properties for light/dark theming:

| Color | Variable | Usage |
|-------|----------|-------|
| Yellow | `--yellow` | Primary accent, CTAs, loader |
| Cyan | `--cyan` | Code elements, highlights |
| Pink | `--pink` | Secondary accent, highlights |
| Green | `--green` | Success states, highlights |
| Black | `--border` | Borders, shadows, text |

### Typography

- **Space Grotesk** - headings and body text (geometric sans-serif that fits the brutalist aesthetic)
- **Space Mono** - code snippets and terminal elements
- **Caveat** - handwritten annotations (the "human touch" element)

### Key Design Elements

**Paper Tear Effect** - Sections are separated by SVG-drawn torn paper edges that close on scroll with a parallax effect, finished by a tape sticker that "seals" the tear back together.

**Interactive Blueprint & Journey Map** - The journey section features an interactive Mumbai career timeline alongside Leaflet.js mapping and a full-stack system architecture blueprint.

**Scroll-Driven Highlights** - Text highlights animate in from left/right as you scroll, mimicking a highlighter pen being drawn across the page.

**Matrix Typing Effect** - The hero greeting scrambles through random characters before resolving to the final text.

## Featured Projects & Applications

| Project | About | Tech Stack | Live Demo | Repository |
|---|---|---|---|---|
| **PCube NGO** | Website for a sports NGO in Thane | React, TypeScript, Vite, Tailwind CSS 4, Framer Motion | [Live Demo](https://pcube-rho.vercel.app/) | [GitHub](https://github.com/rajuyadav03/Pcube) |
| **ECSSA Website** | Group project: website for our student association | React, Tailwind CSS | [Live Demo](https://ecssa-website.vercel.app/) | [Team repo](https://github.com/Hariomshukla03/ECSSA-WEBSITE) |
| **EduSpace** | Classroom rental website for schools and teachers | React, Vite, Tailwind CSS 4, Node.js, Express.js, MongoDB | [Live Demo](https://edu-space-3tqw.vercel.app/) | [GitHub](https://github.com/rajuyadav03/edu_space) |
| **Insight ERP** | Front-end demo of a business dashboard | React, TypeScript, Vite, Tailwind CSS, Recharts | [Live Demo](https://erp-xi-eight-30.vercel.app/) | [GitHub](https://github.com/rajuyadav03/ERP) |
| **MediCare** | Online medicine shop with prescription upload | React, TypeScript, Tailwind CSS, Node.js, Express.js, MongoDB | [Live Demo](https://medicare-project-gold.vercel.app/) | [GitHub](https://github.com/rajuyadav03/medicare-project) |
| **Red Dragon Restaurant** | Online ordering for a Chinese restaurant | Next.js 14, React, MongoDB, Tailwind CSS | [Live Demo](https://red-dragon-delta.vercel.app/) | Private |
| **SportzVista** | Website for a hockey academy in Mumbai | Next.js 16, TypeScript, React, Tailwind CSS 4 | [Live Demo](https://www.sportzvista.com) | Private |
| **QR Code Generator** | Turns your contact details into a QR code | React, TypeScript, Vite, Tailwind CSS | [Live Demo](https://qr-code-gen-iota-roan.vercel.app/) | [GitHub](https://github.com/rajuyadav03/qr-code-gen) |
| **VitalPulse** | Desktop app for healthy daily habits | Electron, React, SQLite, JavaScript | Desktop app | [GitHub](https://github.com/rajuyadav03/vitalpulse) |
| **Vaidik Niramay** | Design pages for an Ayurveda clinic | HTML, Tailwind CSS | [View Design](https://vedic-tan.vercel.app/) | [GitHub](https://github.com/rajuyadav03/vedic) |
| **FocusWall** | Shows your tasks and goals on the desktop wallpaper | Electron, React, JavaScript | Desktop app | [GitHub](https://github.com/rajuyadav03/focus-well) |

## Terminal Mode

Visit [terminal.html](terminal.html) for an interactive terminal-style portfolio.

Features:
- Type `help` to see available commands
- Multiple color themes (Default, Dracula, Solarized, Nord)
- Split terminal panes (horizontal/vertical)
- Built-in mini game
- Command history with arrow keys

## Project Structure

```
.
├── index.html          # Main portfolio (neo-brutalist)
├── neo-styles.css      # Styles for index.html
├── terminal.html       # Terminal-style resume
├── styles.css          # Styles for terminal.html
├── script.js           # Terminal logic & commands
├── favicon.svg         # Site favicon
├── image/              # Assets (avatar, profile photos, social cover)
├── robots.txt          # Search engine directives
├── sitemap.xml         # Sitemap for SEO
└── LICENSE             # MIT License
```

## Tech Stack

- **HTML/CSS/JS** - no frameworks, no build step
- **Leaflet.js** - interactive journey map
- **p5.js** - Snake game in terminal mode
- **Font Awesome** - icons
- **Google Fonts** - Space Grotesk, Space Mono, Caveat, Fira Code

## Run Locally

```bash
# Any static server works
npx serve .

# or
python3 -m http.server 8000
```

## License

This project is open source and available under the [MIT License](LICENSE). Copyright (c) 2026 Raj U. Yadav.


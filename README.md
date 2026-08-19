# Raj U. Yadav — Interactive Portfolio

An interactive, neo-brutalist personal portfolio and CLI terminal built with vanilla HTML5, CSS3, and JavaScript. Zero frameworks, zero build tools, zero runtime overhead — engineered with precision, high-contrast aesthetics, and micro-animations.

**Live Portfolio**: [Raj U. Yadav — Full-Stack Developer](https://rajuyadav03.github.io/)  
**Interactive Terminal**: [Terminal Mode](https://rajuyadav03.github.io/terminal.html)

---

## Overview

Personal portfolio for **Raj U. Yadav**, a Full-Stack Software Developer & Electronics and Computer Science engineering graduate based in Mumbai, Maharashtra. Specializing in high-performance web applications, headless e-commerce, Shopify storefront engineering, RESTful API architecture (Node.js/Laravel), and AI vision systems (Google Gemini Vision API).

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

| Project | Category | Tech Stack | Live Demo | Repository |
|---|---|---|---|---|
| **PCube NGO** | NGO & Fintech | React, Vite, Tailwind CSS v4, Framer Motion, Razorpay, EmailJS | [Live Demo](https://pcube-rho.vercel.app/) | [GitHub](https://github.com/rajuyadav03/Pcube) |
| **ECSSA Website** | Academic Portal | MongoDB, Express.js, React, Node.js, JWT, Tailwind CSS | [Live Demo](https://ecssa-website.vercel.app/) | [GitHub](https://github.com/rajuyadav03/ECSSA-WEBSITE) |
| **EduSpace** | EdTech & Marketplace | React, Vite, Modern CSS, REST APIs, Vercel | [Live Demo](https://edu-space-3tqw.vercel.app/) | [GitHub](https://github.com/rajuyadav03/edu_space) |
| **Insight ERP** | Enterprise Suite | React, Node.js, Express, Database, JWT Auth, Tailwind CSS | [Live Demo](https://erp-xi-eight-30.vercel.app/login) | [GitHub](https://github.com/rajuyadav03/ERP) |
| **MediCare** | HealthTech Portal | React, Node.js, Express, MongoDB, Tailwind CSS, REST APIs | [Live Demo](https://medicare-project-gold.vercel.app/) | [GitHub](https://github.com/rajuyadav03/medicare-project) |
| **Red Dragon Restaurant** | Restaurant Tech | React, Node.js, Express, MySQL, REST APIs, CSS3 | [Live Demo](https://red-dragon-delta.vercel.app/) | [GitHub](https://github.com/rajuyadav03/red-dragon) |
| **SportzVista** | Sports & Branding | React, Vite, Tailwind CSS, REST APIs, Figma | [Live Demo](https://sports-pvt.vercel.app/) | [GitHub](https://github.com/rajuyadav03/sports-pvt) |
| **Vaidik Niramay** | Ayurveda & Health | React, Node.js, Express, MongoDB, Tailwind CSS, REST APIs | *Working On It* | *Coming Soon* |
| **DilUzn** | Multimedia Platform | React, Vite, Node.js, Express.js, Modern CSS, Cloudinary | *Working On It* | *Coming Soon* |
| **AI Medical Report Translator** | AI & Vision | Python, Google Gemini Vision API, OCR, NLP, React | *Working On It* | *Coming Soon* |
| **Video AI** | Computer Vision | Python, OpenCV, Computer Vision, PyTorch, Video Analytics | *In Development* | *Coming Soon* |
| **CuraMind** | AI Mental Health | React, Python, NLP Engine, Node.js, MongoDB, Tailwind CSS | *In Development* | *Coming Soon* |
| **QR Code Generator** | Web Utility | JavaScript (ES6+), HTML5 Canvas, Tailwind CSS, SVG Export | [Live Demo](https://qr-code-gen-iota-roan.vercel.app/) | [GitHub](https://github.com/rajuyadav03/qr-code-gen) |
| **VitalPulse** | Desktop App | Python, Electron, SQLite, Biometrics, Data Visualization | *Desktop Native* | [GitHub](https://github.com/rajuyadav03/vitalpulse) |
| **FocusWall** | Desktop App | Electron, JavaScript, Node.js, Pomodoro, Desktop API | *In Development* | *Coming Soon* |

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


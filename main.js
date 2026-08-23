// Always start at top of page on reload
if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
}
window.scrollTo(0, 0);

// =========================================================
// WEB AUDIO API SOUND SYNTHESIZER (No external files)
// =========================================================
let soundEnabled = localStorage.getItem('soundEnabled') !== 'false';
let audioCtx = null;

function getAudioContext() {
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    return audioCtx;
}

function playRetroClick(freq = 600, duration = 0.04, type = 'sine') {
    if (!soundEnabled) return;
    try {
        const ctx = getAudioContext();
        if (!ctx) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.5, ctx.currentTime + duration);
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + duration);
    } catch (e) {}
}

function playSuccessChime() {
    if (!soundEnabled) return;
    try {
        const ctx = getAudioContext();
        if (!ctx) return;
        const now = ctx.currentTime;
        [523.25, 659.25, 783.99, 1046.50].forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, now + (i * 0.06));
            gain.gain.setValueAtTime(0.06, now + (i * 0.06));
            gain.gain.exponentialRampToValueAtTime(0.001, now + (i * 0.06) + 0.15);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now + (i * 0.06));
            osc.stop(now + (i * 0.06) + 0.15);
        });
    } catch (e) {}
}

const soundToggleBtn = document.getElementById('sound-toggle-btn');
if (soundToggleBtn) {
    function updateSoundIcon() {
        soundToggleBtn.innerHTML = soundEnabled ? '<i class="fas fa-volume-up"></i>' : '<i class="fas fa-volume-mute"></i>';
        soundToggleBtn.title = soundEnabled ? 'Sound FX Enabled (Click to mute)' : 'Sound FX Muted (Click to enable)';
    }
    updateSoundIcon();
    soundToggleBtn.addEventListener('click', () => {
        soundEnabled = !soundEnabled;
        localStorage.setItem('soundEnabled', soundEnabled);
        updateSoundIcon();
        if (soundEnabled) playSuccessChime();
    });
}

// =========================================================
// CONFETTI PARTICLE SYSTEM (Canvas based)
// =========================================================
const confettiCanvas = document.getElementById('confetti-canvas');
let confettiCtx = confettiCanvas ? confettiCanvas.getContext('2d') : null;
let confettiParticles = [];
let confettiAnimationId = null;

function resizeConfetti() {
    if (!confettiCanvas) return;
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
}
resizeConfetti();
window.addEventListener('resize', resizeConfetti);

function triggerConfetti(x = window.innerWidth / 2, y = window.innerHeight / 2, count = 40) {
    const colors = ['#ffd93d', '#ff6b9d', '#66d9ef', '#a8e6cf', '#a29bfe', '#ffffff', '#000000'];
    for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 3 + Math.random() * 8;
        confettiParticles.push({
            x: x,
            y: y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 2,
            size: 6 + Math.random() * 8,
            color: colors[Math.floor(Math.random() * colors.length)],
            rotation: Math.random() * 360,
            rotationSpeed: (Math.random() - 0.5) * 10,
            opacity: 1,
            decay: 0.015 + Math.random() * 0.015
        });
    }
    if (!confettiAnimationId) {
        animateConfetti();
    }
}

function animateConfetti() {
    if (!confettiCtx || confettiParticles.length === 0) {
        if (confettiCtx) confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
        confettiAnimationId = null;
        return;
    }

    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

    for (let i = confettiParticles.length - 1; i >= 0; i--) {
        const p = confettiParticles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.2; // gravity
        p.rotation += p.rotationSpeed;
        p.opacity -= p.decay;

        if (p.opacity <= 0 || p.y > window.innerHeight) {
            confettiParticles.splice(i, 1);
            continue;
        }

        confettiCtx.save();
        confettiCtx.translate(p.x, p.y);
        confettiCtx.rotate((p.rotation * Math.PI) / 180);
        confettiCtx.globalAlpha = p.opacity;
        confettiCtx.fillStyle = p.color;
        confettiCtx.strokeStyle = '#000000';
        confettiCtx.lineWidth = 1.5;
        confettiCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        confettiCtx.strokeRect(-p.size / 2, -p.size / 2, p.size, p.size);
        confettiCtx.restore();
    }

    confettiAnimationId = requestAnimationFrame(animateConfetti);
}

// Loading Screen
window.addEventListener('load', () => {
    const loader = document.querySelector('.loader-overlay');
    setTimeout(() => {
        loader.classList.add('hidden');
    }, 800);
});

// Hero Photo Tilt on Scroll
let photoTilted = false;
const heroPhoto = document.querySelector('.hero-photo');

function updateHeroPhotoScroll() {
    if (!photoTilted && window.scrollY > 5 && heroPhoto) {
        heroPhoto.classList.add('tilted');
        photoTilted = true;
    }
}

// Hero Photo Hover - Reset to starting position
if (heroPhoto) {
    heroPhoto.addEventListener('mouseenter', () => {
        heroPhoto.classList.remove('tilted');
        playRetroClick(750, 0.03);
    });

    heroPhoto.addEventListener('mouseleave', () => {
        if (photoTilted) {
            heroPhoto.classList.add('tilted');
        }
    });
}

// Falling SVG - Terminal icon
let terminalFallen = false;
const decoTerminal = document.querySelector('.deco-terminal');
const heroContent = document.querySelector('.hero-content');

function calculateFallDistance() {
    if (!heroContent || !decoTerminal) return;
    const heroContentRect = heroContent.getBoundingClientRect();
    const heroContentBottom = heroContentRect.bottom;
    const terminalRect = decoTerminal.getBoundingClientRect();
    const terminalFall = Math.max(0, heroContentBottom - terminalRect.bottom - 50);
    decoTerminal.style.setProperty('--fall-distance', `${terminalFall}px`);
}

calculateFallDistance();
window.addEventListener('resize', calculateFallDistance);

function updateTerminalScroll() {
    if (!terminalFallen && window.scrollY > 5 && decoTerminal) {
        decoTerminal.classList.add('falling');
        terminalFallen = true;
    }
}

// Paper Tear Gap Parallax Effect
const pageGap = document.querySelector('.page-gap');
const paperTearBottom = document.querySelector('.paper-tear-bottom');
const paperTearBottomBgGray = document.querySelector('.paper-tear-bottom svg path[fill="#d0d0d0"]');
const tearTapeSticker = document.querySelector('.tear-tape-sticker');
const minGapHeight = -30;

function updateTapePosition() {
    if (paperTearBottom && tearTapeSticker) {
        const rect = paperTearBottom.getBoundingClientRect();
        tearTapeSticker.style.setProperty('--tape-position', `${rect.top}px`);
    }
}

function updateGapParallax() {
    if (!pageGap || !paperTearBottom) return;
    if (window.innerWidth <= 768) return;

    const scrollY = window.scrollY;
    const initialGapHeight = 300;
    const scrollStart = 100;
    const scrollRange = 200;
    const stickerDelay = 30;
    const stickerStart = scrollStart + scrollRange + stickerDelay;
    const stickerRange = 60;

    updateTapePosition();

    if (scrollY <= scrollStart) {
        pageGap.style.setProperty('height', initialGapHeight + 'px', 'important');
        paperTearBottom.style.setProperty('margin-top', '0px', 'important');
        if (paperTearBottomBgGray) paperTearBottomBgGray.style.opacity = '1';
        if (tearTapeSticker) {
            tearTapeSticker.style.transform = 'rotate(-8deg) translateY(-40px) translateZ(30px) rotateX(35deg)';
            tearTapeSticker.style.opacity = '0';
        }
    } else if (scrollY >= scrollStart && scrollY <= scrollStart + scrollRange) {
        const progress = (scrollY - scrollStart) / scrollRange;
        const currentHeight = initialGapHeight - (initialGapHeight - minGapHeight) * progress;

        if (currentHeight >= 0) {
            pageGap.style.setProperty('height', currentHeight + 'px', 'important');
            paperTearBottom.style.setProperty('margin-top', '0px', 'important');
            if (paperTearBottomBgGray) paperTearBottomBgGray.style.opacity = '1';
            if (tearTapeSticker) {
                tearTapeSticker.style.transform = 'rotate(-8deg) translateY(-100px) translateZ(50px) rotateX(45deg)';
                tearTapeSticker.style.opacity = '0';
            }
        } else {
            pageGap.style.setProperty('height', '0px', 'important');
            paperTearBottom.style.setProperty('margin-top', currentHeight + 'px', 'important');
            const negativePart = Math.abs(minGapHeight);
            const negativeProgress = Math.abs(currentHeight) / negativePart;
            const opacity = 1 - negativeProgress;

            if (paperTearBottomBgGray) paperTearBottomBgGray.style.opacity = opacity;
            if (tearTapeSticker) {
                tearTapeSticker.style.transform = 'rotate(-8deg) translateY(-100px) translateZ(50px) rotateX(45deg)';
                tearTapeSticker.style.opacity = '0';
            }
        }
    } else if (scrollY > stickerStart && scrollY < stickerStart + stickerRange) {
        pageGap.style.setProperty('height', '0px', 'important');
        paperTearBottom.style.setProperty('margin-top', minGapHeight + 'px', 'important');
        if (paperTearBottomBgGray) paperTearBottomBgGray.style.opacity = '0';

        if (tearTapeSticker) {
            const stickerProgress = (scrollY - stickerStart) / stickerRange;
            const translateY = -40 + (40 * stickerProgress);
            const translateZ = 30 - (30 * stickerProgress);
            const rotateX = 35 - (35 * stickerProgress);
            const opacityVal = Math.min(1, Math.max(0, (stickerProgress - 0.35) * 1.54));

            tearTapeSticker.style.transform = `rotate(-8deg) translateY(${translateY}px) translateZ(${translateZ}px) rotateX(${rotateX}deg)`;
            tearTapeSticker.style.opacity = opacityVal;
        }
    } else if (scrollY >= stickerStart + stickerRange) {
        pageGap.style.setProperty('height', '0px', 'important');
        paperTearBottom.style.setProperty('margin-top', minGapHeight + 'px', 'important');
        if (paperTearBottomBgGray) paperTearBottomBgGray.style.opacity = '0';
        if (tearTapeSticker) {
            tearTapeSticker.style.transform = 'rotate(-8deg) translateY(0px) translateZ(0px) rotateX(0deg)';
            tearTapeSticker.style.opacity = '1';
        }
    }
}

// Gap Parallax updated via Master Scroll Loop

// Highlight Parallax Effect
const highlights = document.querySelectorAll('.highlight');
const highlightData = new Map();

highlights.forEach((highlight, index) => {
    const direction = index % 2 === 0 ? 'left' : 'right';
    highlight.setAttribute('data-direction', direction);
    highlightData.set(highlight, {
        hasStarted: false,
        startScroll: 0,
        duration: 100,
        direction: direction
    });
});

function updateHighlights() {
    const scrollY = window.scrollY;
    const windowHeight = window.innerHeight;

    highlights.forEach(highlight => {
        const rect = highlight.getBoundingClientRect();
        const elementTop = rect.top + scrollY;
        const data = highlightData.get(highlight);
        const triggerPoint = scrollY + windowHeight * 0.8;

        if (!data.hasStarted && triggerPoint >= elementTop) {
            data.hasStarted = true;
            data.startScroll = scrollY;
        }

        if (data.hasStarted) {
            const progress = Math.min(1, Math.max(0, (scrollY - data.startScroll) / data.duration));
            highlight.style.setProperty('--highlight-progress', `${progress * 100}%`);
        }

        if (data.hasStarted && scrollY < data.startScroll - 50) {
            data.hasStarted = false;
            highlight.style.setProperty('--highlight-progress', '0%');
        }
    });
}

// Highlights updated via Master Scroll Loop

// Journey Timeline Book Flip Effect
const journeyTimeline = document.querySelector('.journey-timeline');
const journeyTimelineBack = document.querySelector('.journey-timeline-back');
const journeyTimelineData = {
    hasStarted: false,
    startScroll: 0,
    pageRange: 200
};

function updateJourneyTimeline() {
    if (!journeyTimeline || !journeyTimelineBack) return;
    if (window.innerWidth < 769) {
        journeyTimeline.style.transform = 'none';
        journeyTimeline.style.zIndex = '10';
        journeyTimeline.style.overflowY = 'auto';
        journeyTimelineBack.style.display = 'none';
        return;
    } else {
        journeyTimelineBack.style.display = 'block';
    }

    const windowHeight = window.innerHeight;
    const rect = journeyTimeline.getBoundingClientRect();

    // Start opening when section is 85% from top of window, fully open when 35% from top
    const startTrigger = windowHeight * 0.85;
    const endTrigger = windowHeight * 0.35;

    let progress = 0;
    if (rect.top <= startTrigger) {
        progress = Math.min(1, Math.max(0, (startTrigger - rect.top) / (startTrigger - endTrigger)));
    }

    const rotateY = 180 - (180 * progress);

    journeyTimeline.style.transform = `rotateY(${rotateY}deg)`;
    journeyTimelineBack.style.transform = `rotateY(${rotateY}deg)`;

    if (rotateY > 95) {
        journeyTimeline.style.zIndex = '1';
        journeyTimelineBack.style.zIndex = '100';
    } else {
        journeyTimeline.style.zIndex = '100';
        journeyTimelineBack.style.zIndex = '1';
    }

    if (progress >= 1) {
        journeyTimeline.style.overflowY = 'auto';
    } else {
        journeyTimeline.style.overflowY = 'hidden';
    }
}

// Journey Timeline updated via Master Scroll Loop

// Theme Toggle
const themeToggle = document.getElementById('theme-toggle');
const body = document.body;
const icon = themeToggle.querySelector('i');

const currentTheme = localStorage.getItem('theme') || 'light';
body.setAttribute('data-theme', currentTheme);
updateIcon(currentTheme);

themeToggle.addEventListener('click', () => {
    playRetroClick(900, 0.05);
    const theme = body.getAttribute('data-theme');
    const newTheme = theme === 'light' ? 'dark' : 'light';

    body.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateIcon(newTheme);
});

function updateIcon(theme) {
    const mobileThemeBtn = document.getElementById('mobile-theme-toggle');
    const mobileIcon = mobileThemeBtn ? mobileThemeBtn.querySelector('i') : null;
    if (theme === 'dark') {
        icon.classList.remove('fa-moon');
        icon.classList.add('fa-sun');
        if (mobileIcon) {
            mobileIcon.classList.remove('fa-moon');
            mobileIcon.classList.add('fa-sun');
        }
    } else {
        icon.classList.remove('fa-sun');
        icon.classList.add('fa-moon');
        if (mobileIcon) {
            mobileIcon.classList.remove('fa-sun');
            mobileIcon.classList.add('fa-moon');
        }
    }
}

// Mobile Menu Drawer Logic
const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
const mobileNavDrawer = document.getElementById('mobile-nav-drawer');
const mobileDrawerClose = document.getElementById('mobile-drawer-close');
const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');
const mobileThemeToggle = document.getElementById('mobile-theme-toggle');
const mobileCmdBtn = document.getElementById('mobile-cmd-btn');
const mobileSoundBtn = document.getElementById('mobile-sound-btn');

function toggleMobileMenu(forceState) {
    if (!mobileNavDrawer || !mobileMenuToggle) return;
    const isOpen = forceState !== undefined ? forceState : !mobileNavDrawer.classList.contains('active');
    if (isOpen) {
        playRetroClick(750, 0.04);
        mobileNavDrawer.classList.add('active');
        mobileMenuToggle.setAttribute('aria-expanded', 'true');
        mobileNavDrawer.setAttribute('aria-hidden', 'false');
        mobileMenuToggle.innerHTML = '<i class="fas fa-times"></i>';
    } else {
        playRetroClick(450, 0.03);
        mobileNavDrawer.classList.remove('active');
        mobileMenuToggle.setAttribute('aria-expanded', 'false');
        mobileNavDrawer.setAttribute('aria-hidden', 'true');
        mobileMenuToggle.innerHTML = '<i class="fas fa-bars"></i>';
    }
}

if (mobileMenuToggle) {
    mobileMenuToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleMobileMenu();
    });
}

if (mobileDrawerClose) {
    mobileDrawerClose.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleMobileMenu(false);
    });
}

mobileNavLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        const targetId = link.getAttribute('href');
        if (targetId && targetId.startsWith('#')) {
            e.preventDefault();
            playRetroClick(600, 0.03);
            toggleMobileMenu(false);
            const targetSection = document.querySelector(targetId);
            if (targetSection) {
                setTimeout(() => {
                    targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }, 120);
            }
        }
    });
});

if (mobileThemeToggle) {
    mobileThemeToggle.addEventListener('click', () => {
        themeToggle.click();
    });
}

if (mobileCmdBtn) {
    mobileCmdBtn.addEventListener('click', () => {
        toggleMobileMenu(false);
        const cmdPaletteBtn = document.getElementById('cmd-palette-btn');
        if (cmdPaletteBtn) cmdPaletteBtn.click();
    });
}

if (mobileSoundBtn) {
    mobileSoundBtn.addEventListener('click', () => {
        const soundToggleBtn = document.getElementById('sound-toggle-btn');
        if (soundToggleBtn) soundToggleBtn.click();
    });
}

// Close mobile drawer on outside click
document.addEventListener('click', (e) => {
    if (mobileNavDrawer && mobileNavDrawer.classList.contains('active')) {
        if (!mobileNavDrawer.contains(e.target) && !mobileMenuToggle.contains(e.target)) {
            toggleMobileMenu(false);
        }
    }
});

// Smooth Scroll for Navigation
document.querySelectorAll('.nav-link, .btn-cta, .btn-cta-secondary').forEach(link => {
    link.addEventListener('click', (e) => {
        const targetId = link.getAttribute('href');
        if (targetId && targetId.startsWith('#')) {
            e.preventDefault();
            playRetroClick(500, 0.03);
            const targetSection = document.querySelector(targetId);
            if (targetSection) {
                targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }
    });
});

// Smart Navbar Scroll
const navbar = document.querySelector('.navbar');
let lastScroll = 0;

function updateSmartNavbar() {
    if (!navbar) return;
    const currentScroll = window.pageYOffset;

    if (currentScroll > lastScroll && currentScroll > 100) {
        navbar.classList.add('navbar-hidden');
    } else if (currentScroll < lastScroll) {
        navbar.classList.remove('navbar-hidden');
    }

    const sections = document.querySelectorAll('section[id]');
    sections.forEach(section => {
        const sectionTop = section.offsetTop - 100;
        const sectionHeight = section.offsetHeight;
        const sectionId = section.getAttribute('id');

        if (currentScroll >= sectionTop && currentScroll < sectionTop + sectionHeight) {
            document.querySelectorAll('.nav-link').forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${sectionId}`) {
                    link.classList.add('active');
                }
            });
        }
    });

    lastScroll = currentScroll;
}

// Intersection Observer for fade-in animations
const observerOptions = {
    threshold: 0.01,
    rootMargin: '50px 0px 50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('fade-in');
        }
    });
}, observerOptions);

const animatedElements = document.querySelectorAll('.section, .timeline-item, .skill-box, .project-card-modern');
animatedElements.forEach(el => {
    observer.observe(el);
    // Immediately reveal any element already in or near viewport
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight + 100 && rect.bottom > -100) {
        el.classList.add('fade-in');
    }
});

// Also check on hashchange or initial load
window.addEventListener('hashchange', () => {
    const target = location.hash ? document.querySelector(location.hash) : null;
    if (target) {
        target.classList.add('fade-in');
        target.querySelectorAll('.timeline-item, .skill-box, .project-card-modern').forEach(child => {
            child.classList.add('fade-in');
        });
    }
});

// Matrix Typing Effect for Hero Greeting
const greetingElement = document.getElementById('hero-greeting');
const finalText = 'Hi there! 👋';
const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';

function matrixTypingEffect() {
    if (!greetingElement) return;
    let iterations = 0;
    const interval = setInterval(() => {
        greetingElement.textContent = finalText
            .split('')
            .map((char, index) => {
                if (index < iterations) {
                    return finalText[index];
                }
                if (char === ' ' || char === '👋') {
                    return char;
                }
                return chars[Math.floor(Math.random() * chars.length)];
            })
            .join('');

        if (iterations >= finalText.length) {
            clearInterval(interval);
        }

        iterations += 1/3;
    }, 50);
}

setTimeout(matrixTypingEffect, 400);

// Journey Map with Leaflet
const initialView = { center: [19.1800, 72.8550], zoom: 11 };

const map = L.map('journey-map', {
    center: initialView.center,
    zoom: initialView.zoom,
    scrollWheelZoom: false,
    zoomControl: true
});

L.tileLayer('https://watercolormaps.collection.cooperhewitt.org/tile/watercolor/{z}/{x}/{y}.jpg', {
    attribution: '© Stamen Design, © OpenStreetMap contributors',
    maxZoom: 16
}).addTo(map);

L.Control.Home = L.Control.extend({
    onAdd: function(map) {
        const container = L.DomUtil.create('div', 'leaflet-bar leaflet-control leaflet-control-home');
        const link = L.DomUtil.create('a', '', container);
        link.href = '#';
        link.title = 'Reset map view';
        link.innerHTML = '<i class="fas fa-home"></i>';

        L.DomEvent.on(link, 'click', function(e) {
            e.preventDefault();
            playRetroClick(600, 0.03);
            map.setView(initialView.center, initialView.zoom);
        });

        return container;
    }
});

new L.Control.Home({ position: 'topright' }).addTo(map);

const locations = [
    {
        coords: [19.0760, 72.8777],
        country: 'Mumbai',
        companies: [
            {
                city: 'Mumbai',
                company: 'Clock Software',
                period: 'Jan 2026 – Apr 2026',
                role: 'Software Developer Intern'
            },
            {
                city: 'Mumbai',
                company: 'Independent Freelance',
                period: '2024 – Present',
                role: 'Web Developer & Brand Consultant'
            },
            {
                city: 'Mumbai',
                company: 'Ping Digital Broadcast',
                period: 'Aug 2025 – Dec 2025',
                role: 'Campus Ambassador (Google Gemini)'
            },
            {
                city: 'Mumbai',
                company: 'RoboKart Pvt. Ltd.',
                period: 'Dec 2024 – Jan 2025',
                role: 'Technology Trainer Intern'
            }
        ]
    },
    {
        coords: [19.2952, 72.8544],
        country: 'Bhayandar',
        companies: [
            {
                city: 'Bhayandar, Mumbai',
                company: 'Shree AGT Multimedia',
                period: 'Feb 2025 – Apr 2025',
                role: 'Software Developer Intern (Laravel & AI)'
            }
        ]
    }
];

const markers = {};

locations.forEach(location => {
    const isCurrent = location.country === 'Mumbai';
    const markerIcon = L.divIcon({
        className: isCurrent ? 'neo-marker neo-marker-current' : 'neo-marker',
        html: `
            <div class="neo-marker-label ${isCurrent ? 'neo-marker-label-current' : ''}">${location.country}</div>
            <div class="neo-marker-pin ${isCurrent ? 'neo-marker-pin-current' : ''}"></div>
        `,
        iconSize: isCurrent ? [35, 35] : [30, 30],
        iconAnchor: isCurrent ? [17.5, 50] : [15, 45],
        popupAnchor: [0, isCurrent ? -50 : -45]
    });

    let popupContent = `<div class="map-popup">`;
    popupContent += `<div class="map-popup-country">${location.country}</div>`;

    location.companies.forEach((company, index) => {
        if (index > 0) popupContent += `<div class="map-popup-divider"></div>`;
        popupContent += `
            <div class="map-popup-company">
                <strong>${company.company}</strong>
                <span>${company.role}</span>
                <small>${company.city}</small>
                <small>${company.period}</small>
            </div>
        `;
    });

    popupContent += `</div>`;

    const marker = L.marker(location.coords, { icon: markerIcon }).addTo(map);
    marker.bindPopup(popupContent);
    markers[location.country] = marker;
});

document.querySelectorAll('.timeline-item-flat').forEach(item => {
    item.addEventListener('click', () => {
        playRetroClick(700, 0.03);
        const country = item.getAttribute('data-country');
        const marker = markers[country];
        if (marker) {
            map.setView(marker.getLatLng(), 12, {
                animate: true,
                duration: 1
            });
            setTimeout(() => {
                marker.openPopup();
            }, 500);
        }
    });
});

// =========================================================
// PROGRESS BAR & BACK TO TOP PROGRESS CIRCLE
// =========================================================
const progressBarFill = document.querySelector('.progress-bar-fill');
const checkpoints = document.querySelectorAll('.checkpoint');
const backToTopBtn = document.getElementById('back-to-top');
const backToTopCircle = document.querySelector('.back-to-top-progress-circle');

function updateProgressBar() {
    const windowHeight = window.innerHeight;
    const documentHeight = document.documentElement.scrollHeight - windowHeight;
    const scrolled = window.scrollY;
    const progress = documentHeight > 0 ? (scrolled / documentHeight) * 100 : 0;

    if (progressBarFill) {
        progressBarFill.style.width = progress + '%';
    }

    // Back to top circular meter
    if (backToTopBtn && backToTopCircle) {
        if (scrolled > 300) {
            backToTopBtn.classList.add('visible');
        } else {
            backToTopBtn.classList.remove('visible');
        }
        const circumference = 140; // 2 * pi * 22 ~= 138.2
        const offset = circumference - (progress / 100) * circumference;
        backToTopCircle.style.strokeDashoffset = Math.max(0, offset);
    }

    const sections = ['hero', 'about', 'experience', 'skills', 'projects', 'education', 'publications', 'contact'];
    let activeIndex = 0;

    sections.forEach((sectionId, index) => {
        const section = document.getElementById(sectionId);
        if (section) {
            const rect = section.getBoundingClientRect();
            if (rect.top <= windowHeight / 2 && rect.bottom >= windowHeight / 2) {
                activeIndex = index;
            }
        }
    });

    checkpoints.forEach((checkpoint, index) => {
        if (index <= activeIndex) {
            checkpoint.classList.add('active');
        } else {
            checkpoint.classList.remove('active');
        }
    });
}

if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
        playRetroClick(800, 0.04);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

checkpoints.forEach(checkpoint => {
    checkpoint.setAttribute('role', 'button');
    checkpoint.setAttribute('tabindex', '0');
    const navigateToCheckpoint = () => {
        playRetroClick(500, 0.03);
        const sectionId = checkpoint.getAttribute('data-section');
        const section = document.getElementById(sectionId);
        if (section) {
            section.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };
    checkpoint.addEventListener('click', navigateToCheckpoint);
    checkpoint.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            navigateToCheckpoint();
        }
    });
});

// =========================================================
// CONSOLIDATED MASTER SCROLL & RESIZE DISPATCHER
// =========================================================
let scrollTicking = false;
function masterScrollHandler() {
    updateHeroPhotoScroll();
    updateTerminalScroll();
    updateGapParallax();
    updateHighlights();
    updateJourneyTimeline();
    updateSmartNavbar();
    updateProgressBar();
}

window.addEventListener('scroll', () => {
    if (!scrollTicking) {
        window.requestAnimationFrame(() => {
            masterScrollHandler();
            scrollTicking = false;
        });
        scrollTicking = true;
    }
}, { passive: true });

window.addEventListener('resize', () => {
    calculateFallDistance();
    updateGapParallax();
    updateJourneyTimeline();
    updateProgressBar();
    if (typeof resizeConfetti === 'function') resizeConfetti();
}, { passive: true });

// Initial frame execution
requestAnimationFrame(masterScrollHandler);

// =========================================================
// LIVE SKILLS SEARCH & FILTER
// =========================================================
const skillsSearchInput = document.getElementById('skills-search-input');
if (skillsSearchInput) {
    const allTags = document.querySelectorAll('.skill-box .tag');

    skillsSearchInput.addEventListener('input', (e) => {
        const query = e.target.value.trim().toLowerCase();
        if (query.length > 0) playRetroClick(850, 0.015);

        allTags.forEach(tag => {
            const text = tag.textContent.toLowerCase();
            if (!query) {
                tag.classList.remove('dimmed', 'highlighted');
            } else if (text.includes(query)) {
                tag.classList.add('highlighted');
                tag.classList.remove('dimmed');
            } else {
                tag.classList.add('dimmed');
                tag.classList.remove('highlighted');
            }
        });
    });
}

// =========================================================
// PROJECT FILTERS
// =========================================================
const filterButtons = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.project-card-modern');

filterButtons.forEach(button => {
    button.setAttribute('aria-pressed', button.classList.contains('active') ? 'true' : 'false');
    button.addEventListener('click', () => {
        playRetroClick(650, 0.03);
        filterButtons.forEach(btn => {
            btn.classList.remove('active');
            btn.setAttribute('aria-pressed', 'false');
        });
        button.classList.add('active');
        button.setAttribute('aria-pressed', 'true');

        const filterValue = button.getAttribute('data-filter');

        projectCards.forEach(card => {
            const categories = card.getAttribute('data-category').split(' ');
            if (filterValue === 'all' || categories.includes(filterValue)) {
                card.style.display = 'flex';
                setTimeout(() => {
                    card.style.opacity = '1';
                    card.style.transform = 'translateY(0)';
                }, 50);
            } else {
                card.style.opacity = '0';
                card.style.transform = 'translateY(20px)';
                setTimeout(() => {
                    card.style.display = 'none';
                }, 200);
            }
        });
    });
});

// =========================================================
// PROJECT DETAILS MODAL DATA & HANDLER
// =========================================================
const projectData = {
    pcube: {
        title: "PCube NGO",
        tagline: "Live on Vercel | React · Vite · Tailwind CSS v4 · Framer Motion · Razorpay · EmailJS",
        overview: "A production-grade, highly responsive platform engineered for PCube Foundation NGO to share humanitarian initiatives, facilitate transparent donation collection, and manage volunteer onboarding.",
        highlights: [
            "Engineered seamless Razorpay payment gateway checkout for transparent donations and automated donor receipts.",
            "Configured dynamic EmailJS integration for real-time contact and volunteer application management.",
            "Implemented buttery-smooth, accessible micro-animations with Framer Motion.",
            "Audited with Google Lighthouse: achieved 95+ scores in Performance, SEO, and Accessibility."
        ],
        tech: ["ReactJS", "Vite", "Tailwind CSS v4", "Framer Motion", "Razorpay", "EmailJS", "Vercel"],
        liveUrl: "https://pcube-rho.vercel.app/",
        repoUrl: "https://github.com/rajuyadav03/Pcube"
    },
    ecssa: {
        title: "ECSSA Website",
        tagline: "Departmental Web Portal (MongoDB · Express.js · React · Node.js)",
        overview: "The official digital portal for the Electronics & Computer Science Department at Shree LR Tiwari College of Engineering, serving hundreds of students and faculty members.",
        highlights: [
            "Engineered departmental event scheduling, workshop registrations, and real-time notification feeds.",
            "Built secure administrative panel for faculty coordinators to manage announcements and student submissions.",
            "Deployed resilient MERN stack architecture with high data consistency and responsive design."
        ],
        tech: ["MongoDB", "Express.js", "ReactJS", "Node.js", "JWT Auth", "REST APIs", "Tailwind CSS"],
        liveUrl: "https://ecssa-website.vercel.app/",
        repoUrl: "https://github.com/rajuyadav03/ECSSA-WEBSITE"
    },
    eduspace: {
        title: "EduSpace",
        tagline: "Live on Vercel | School & College Space Rental Platform (React · Vite · REST APIs)",
        overview: "A dedicated rental marketplace connecting schools, colleges, and educational institutes with tutors and trainers to book classrooms, labs, and halls during weekends and holidays for tuition, training, and events.",
        highlights: [
            "Developed institutional space inventory management for classroom listings, hourly pricing, and booking approvals.",
            "Built teacher and trainer reservation workflows with date/slot pickers and real-time venue availability.",
            "Implemented responsive React + Vite application architecture optimized for seamless discovery and bookings."
        ],
        tech: ["ReactJS", "Vite", "Modern CSS", "REST APIs", "Vercel", "Marketplace Engine"],
        liveUrl: "https://edu-space-3tqw.vercel.app/",
        repoUrl: "https://github.com/rajuyadav03/edu_space"
    },
    erp: {
        title: "Insight ERP",
        tagline: "Live on Vercel | Full-Stack Enterprise Software Suite (React · Node.js · Express)",
        overview: "A cloud-native Enterprise Resource Planning suite designed for businesses to manage workforce records, supply inventory, operational transactions, and administrative oversight from a single unified hub.",
        highlights: [
            "Engineered multi-tier JWT authentication with granular role-based permissions (Admin, Manager, Staff).",
            "Constructed interactive operations dashboards for monitoring real-time employee data and stock movements.",
            "Designed high-performance backend architecture ensuring sub-50ms database response under concurrent load."
        ],
        tech: ["ReactJS", "Node.js", "Express.js", "REST APIs", "JWT Auth", "Tailwind CSS", "Vercel"],
        liveUrl: "https://erp-xi-eight-30.vercel.app/login",
        repoUrl: "https://github.com/rajuyadav03/ERP"
    },
    medicare: {
        title: "MediCare",
        tagline: "Live on Vercel | Doctor Appointment & Healthcare Portal (React · Node.js · MongoDB)",
        overview: "A comprehensive health management and clinic booking portal enabling patients to browse specialized physicians, book calendar appointments, and review clinical histories securely.",
        highlights: [
            "Implemented dynamic doctor schedule availability calendar and instant appointment reservation pipelines.",
            "Created personalized patient portal for managing prescription history, visit statuses, and specialist profiles.",
            "Built administrative moderation dashboard for clinic coordinators to manage departments and doctor shifts."
        ],
        tech: ["ReactJS", "Node.js", "Express.js", "MongoDB", "REST APIs", "Tailwind CSS", "Vercel"],
        liveUrl: "https://medicare-project-gold.vercel.app/",
        repoUrl: "https://github.com/rajuyadav03/medicare-project"
    },
    reddragon: {
        title: "Red Dragon Restaurant",
        tagline: "Live on Vercel | Full-Stack Restaurant Tech (React · Node.js · MySQL · REST APIs)",
        overview: "An integrated restaurant management and ordering solution supporting table-based dine-in ordering, takeaway orders, and real-time administrative operations.",
        highlights: [
            "Supported table-based ordering workflows with digital QR menus and real-time total calculation.",
            "Constructed an administrative dashboard for updating menu items, daily specials, and category stock.",
            "Designed high-performance MySQL relational schema ensuring sub-50ms query response times under peak load."
        ],
        tech: ["ReactJS", "Node.js", "Express.js", "MySQL", "REST APIs", "CSS3", "Vercel"],
        liveUrl: "https://red-dragon-delta.vercel.app/",
        repoUrl: "https://github.com/rajuyadav03/red-dragon"
    },
    sportzvista: {
        title: "SportzVista",
        tagline: "Live on Vercel | Sports Institution & Brand System (React · Vite · Tailwind CSS · Figma)",
        overview: "A modern sports foundation web platform and digital identity system designed to showcase training programs, athletic accomplishments, tournament schedules, and athlete registration.",
        highlights: [
            "Designed complete design system, typography guidelines, and responsive UI components.",
            "Implemented registration flows for athletic trials, clinics, and competitive tournaments.",
            "Engineered clean code architecture prioritizing long-term maintainability and high SEO reach."
        ],
        tech: ["ReactJS", "Vite", "Tailwind CSS", "REST APIs", "Figma Design", "Vercel"],
        liveUrl: "https://sports-pvt.vercel.app/",
        repoUrl: "https://github.com/rajuyadav03/sports-pvt"
    },
    vaidik: {
        title: "Vaidik Niramay",
        tagline: "Full-Stack Web App | Ayurvedic Healthcare & Wellness Platform (React · Node · MongoDB)",
        overview: "A comprehensive holistic wellness platform offering botanical medicine cataloging, dynamic health consultations, dosage guidance, and an Ayurvedic knowledge base.",
        highlights: [
            "Engineered structured herbal formulation database with symptom-guided recommendation filters.",
            "Built practitioner consultation booking pipelines and personalized patient inquiry workflows.",
            "Designed high-efficiency REST APIs and responsive UI with SEO-optimized content rendering."
        ],
        tech: ["ReactJS", "Node.js", "Express.js", "MongoDB", "Tailwind CSS", "REST APIs"],
        liveUrl: null,
        repoUrl: null,
        statusBadge: "Working On It · Coming Soon",
        statusBg: "#fff3bf",
        statusColor: "#744210"
    },
    diluzn: {
        title: "DilUzn",
        tagline: "Full-Stack Web Platform | Multimedia & Creative Digital Experiences (React · Vite · Node)",
        overview: "An interactive full-stack web platform built for multimedia content distribution, creative showcase portfolios, and immersive visual storytelling.",
        highlights: [
            "Engineered responsive multimedia gallery with dynamic audio/visual streaming optimization.",
            "Created custom interactive CSS animations and canvas effects delivering an engaging creative experience.",
            "Built secure CMS backend for smooth content updates and real-time metadata indexing."
        ],
        tech: ["ReactJS", "Vite", "Node.js", "Express.js", "Modern CSS", "Cloudinary"],
        liveUrl: null,
        repoUrl: null,
        statusBadge: "Working On It · Coming Soon",
        statusBg: "#fff3bf",
        statusColor: "#744210"
    },
    aimedical: {
        title: "AI Medical Report Translator",
        tagline: "AI & Computer Vision | Vision & NLP Diagnostic Report Explainer (Python · Gemini Vision)",
        overview: "An intelligent healthcare AI system that processes complex clinical lab reports, diagnostic scans, and medical PDFs to translate technical terminology into clear, patient-friendly explanations.",
        highlights: [
            "Integrated Google Gemini Vision API and OCR pipelines for multi-format medical scan and PDF extraction.",
            "Architected multi-lingual simplification engine transforming dense jargon into clear summaries.",
            "Implemented contextual risk indicator flags and structured question generation for doctor visits."
        ],
        tech: ["Python", "Google Gemini Vision API", "OCR", "NLP Engine", "ReactJS", "FastAPI"],
        liveUrl: null,
        repoUrl: null,
        statusBadge: "Working On It · Coming Soon",
        statusBg: "#fff3bf",
        statusColor: "#744210"
    },
    videoai: {
        title: "Video AI",
        tagline: "Computer Vision & AI | Real-Time Video Analytics & Object Tracking (Python · OpenCV)",
        overview: "A deep-learning computer vision framework engineered for real-time video stream analysis, automated object classification, motion boundary detection, and temporal event indexing.",
        highlights: [
            "Engineered real-time frame processing pipelines with OpenCV and deep learning inference models.",
            "Implemented automated multi-object tracking, spatial boundary detection, and motion triggers.",
            "Built responsive analytical dashboard visualizing frame-by-frame event timeline metrics."
        ],
        tech: ["Python", "OpenCV", "Computer Vision", "PyTorch", "Video Analytics", "REST APIs"],
        liveUrl: null,
        repoUrl: null,
        statusBadge: "In Development · Coming Soon",
        statusBg: "#fce7f3",
        statusColor: "#9d174d"
    },
    curamind: {
        title: "CuraMind",
        tagline: "AI & Full-Stack | AI Mental Health Companion & Mood Analytics (React · Python · NLP)",
        overview: "An AI-driven mental health support platform providing intelligent empathetic conversational assistance, daily mood journaling, sentiment trend analysis, and guided mindfulness tools.",
        highlights: [
            "Integrated natural language processing algorithms for real-time sentiment analysis and crisis detection.",
            "Built secure private journaling system with interactive weekly emotional wellness heatmap tracking.",
            "Designed soothing neo-brutalist user interface with high accessibility and privacy-first protocols."
        ],
        tech: ["ReactJS", "Python", "NLP Engine", "Node.js", "MongoDB", "Tailwind CSS"],
        liveUrl: null,
        repoUrl: null,
        statusBadge: "In Development · Coming Soon",
        statusBg: "#fce7f3",
        statusColor: "#9d174d"
    },
    qrcode: {
        title: "QR Code Generator",
        tagline: "Live on Vercel | High-Speed Custom QR Generator (JavaScript · Canvas API · Tailwind)",
        overview: "A client-side utility for creating customizable QR codes with color palettes, custom center logo embedding, precision margin controls, and high-res vector and raster export formats.",
        highlights: [
            "Engineered real-time Canvas rendering pipeline with instant visual feedback upon parameter changes.",
            "Supported high-resolution PNG, SVG, and PDF download formats with configurable error correction.",
            "Optimized for zero server dependencies with 100% client-side cryptographic and canvas generation."
        ],
        tech: ["JavaScript (ES6+)", "HTML5 Canvas API", "Tailwind CSS", "SVG Export", "Vite", "Vercel"],
        liveUrl: "https://qr-code-gen-iota-roan.vercel.app/",
        repoUrl: "https://github.com/rajuyadav03/qr-code-gen"
    },
    vitalpulse: {
        title: "VitalPulse",
        tagline: "Desktop Application | Health Monitoring & Vital Metrics System (Python · SQLite)",
        overview: "A cross-platform native desktop application built for continuous vital metrics tracking, biometric data visualization, and health pattern analysis with offline-first data storage.",
        highlights: [
            "Architected desktop UI with real-time biometric charts, pulse trends, and automated health threshold alerts.",
            "Implemented local encrypted SQLite database ensuring complete patient privacy and offline reliability.",
            "Packaged as a native cross-platform application with system-tray background monitoring."
        ],
        tech: ["Python", "Electron", "Data Visualization", "SQLite", "Desktop Native", "Biometrics"],
        isDesktop: true,
        liveUrl: null,
        repoUrl: "https://github.com/rajuyadav03/vitalpulse"
    },
    focuswall: {
        title: "FocusWall",
        tagline: "Desktop Application | Productivity & Distraction Blocker (Electron · Node.js)",
        overview: "A native desktop productivity application engineered to maintain deep work states with Pomodoro interval workflows, distraction-blocking rules, and weekly focus analytics.",
        highlights: [
            "Developed native distraction-blocking engine with customizable focus session timers and ambient soundscapes.",
            "Built daily and weekly focus score analytics with visual heatmap trackers.",
            "Engineered as a lightweight background daemon with minimal CPU and memory footprint."
        ],
        tech: ["Electron", "JavaScript", "Node.js", "Desktop API", "Pomodoro Timer", "System Daemon"],
        isDesktop: true,
        liveUrl: null,
        repoUrl: null,
        statusBadge: "Desktop App · In Development",
        statusBg: "#fce7f3",
        statusColor: "#9d174d"
    }
};

const modal = document.getElementById('project-modal');
const modalContainer = document.getElementById('modal-content-container');
const modalCloseBtn = document.getElementById('modal-close-button');

let lastModalTrigger = null;
function openProjectModal(projectId, triggerEl) {
    const project = projectData[projectId];
    if (!project) return;
    lastModalTrigger = triggerEl || document.activeElement;
    playRetroClick(700, 0.04);

    let actionButtonsHtml = '';
    if (project.liveUrl) {
        actionButtonsHtml += `
            <a href="${project.liveUrl}" target="_blank" rel="noopener noreferrer" class="btn-project-action btn-project-live" style="padding: 0.85rem 1.5rem; font-size: 1rem;">
                <i class="fas fa-external-link-alt"></i> Open Live Demo
            </a>
        `;
    } else if (project.isDesktop && project.repoUrl) {
        actionButtonsHtml += `
            <span class="btn-project-action" style="padding: 0.85rem 1.5rem; font-size: 1rem; background: #a8e6cf; color: #000; cursor: default;">
                <i class="fas fa-desktop"></i> Desktop Application
            </span>
        `;
    }

    if (project.repoUrl) {
        actionButtonsHtml += `
            <a href="${project.repoUrl}" target="_blank" rel="noopener noreferrer" class="btn-project-action btn-project-github" style="padding: 0.85rem 1.5rem; font-size: 1rem;">
                <i class="fab fa-github"></i> View GitHub Repository
            </a>
        `;
    } else if (project.statusBadge) {
        actionButtonsHtml += `
            <span class="btn-project-action" style="padding: 0.85rem 1.5rem; font-size: 1rem; background: ${project.statusBg || '#fff3bf'}; color: ${project.statusColor || '#744210'}; cursor: default; font-weight: 700; border: var(--border-width) solid var(--border);">
                <i class="fas fa-hourglass-half"></i> ${project.statusBadge}
            </span>
        `;
    }

    let html = `
        <h3 class="modal-project-title">${project.title}</h3>
        <p class="modal-project-tagline">${project.tagline}</p>

        <h4 class="modal-section-heading"><i class="fas fa-layer-group"></i> Architecture & Overview</h4>
        <p style="line-height: 1.6; margin-bottom: 1.25rem;">${project.overview}</p>

        <h4 class="modal-section-heading"><i class="fas fa-check-circle"></i> Key Achievements & Implementation</h4>
        <ul class="modal-bullets">
            ${project.highlights.map(h => `<li>${h}</li>`).join('')}
        </ul>

        <h4 class="modal-section-heading"><i class="fas fa-code"></i> Technologies Used</h4>
        <div class="project-card-stack" style="border-top: none; margin-bottom: 1.5rem; padding-top: 0;">
            ${project.tech.map(t => `<span class="stack-tag">${t}</span>`).join('')}
        </div>

        <div class="modal-footer-actions">
            ${actionButtonsHtml}
        </div>
    `;

    modalContainer.innerHTML = html;
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    triggerConfetti(window.innerWidth / 2, window.innerHeight / 2, 25);
}

function closeProjectModal() {
    playRetroClick(400, 0.03);
    modal.classList.remove('active');
    document.body.style.overflow = 'auto';
    if (lastModalTrigger && typeof lastModalTrigger.focus === 'function') {
        lastModalTrigger.focus();
    }
}

document.querySelectorAll('.btn-project-details').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const projectId = btn.getAttribute('data-project');
        openProjectModal(projectId, btn);
    });
});

if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', closeProjectModal);
}

if (modal) {
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeProjectModal();
        }
    });
}

// =========================================================
// COMMAND PALETTE (CTRL+K / CMD+K) LOGIC
// =========================================================
const paletteOverlay = document.getElementById('command-palette-overlay');
const paletteInput = document.getElementById('palette-search-input');
const paletteResults = document.getElementById('palette-results');
const cmdPaletteBtn = document.getElementById('cmd-palette-btn');

const paletteCommands = [
    { title: "Download Resume (PDF)", subtitle: "Raj_Yadav_Resume.pdf (Instant Download)", icon: "fa-file-arrow-down", action: () => { window.open('Raj_Yadav_Resume.pdf', '_blank'); }, shortcut: "R" },
    { title: "Home", subtitle: "Jump to hero introduction", icon: "fa-home", action: () => scrollToSection('#hero'), shortcut: "H" },
    { title: "About", subtitle: "View credentials and biography", icon: "fa-user", action: () => scrollToSection('#about'), shortcut: "A" },
    { title: "Journey & Timeline", subtitle: "Experience & internships map", icon: "fa-map-marked-alt", action: () => scrollToSection('#experience'), shortcut: "J" },
    { title: "Skills Grid", subtitle: "Tech stack, languages & frameworks", icon: "fa-tools", action: () => scrollToSection('#skills'), shortcut: "S" },
    { title: "Projects Showcase", subtitle: "8 live production platforms & 15 total", icon: "fa-rocket", action: () => scrollToSection('#projects'), shortcut: "P" },
    { title: "Education & Certifications", subtitle: "B.E. ECS, IIT Bombay NEC, Code Unnati", icon: "fa-graduation-cap", action: () => scrollToSection('#education'), shortcut: "E" },
    { title: "Research & Publications", subtitle: "EduSpace research paper in IJCRT (April 2026)", icon: "fa-book-open", action: () => scrollToSection('#publications'), shortcut: "U" },
    { title: "Read EduSpace Paper (PDF)", subtitle: "IJCRT2604579.pdf (External Link)", icon: "fa-file-pdf", action: () => window.open('https://ijcrt.org/papers/IJCRT2604579.pdf', '_blank'), shortcut: "B" },
    { title: "Get in Touch", subtitle: "Contact cards & instant message", icon: "fa-paper-plane", action: () => scrollToSection('#contact'), shortcut: "C" },
    { title: "Terminal Mode Resume", subtitle: "Open interactive CLI resume terminal", icon: "fa-terminal", action: () => window.location.href = 'terminal.html', shortcut: "T" },
    { title: "Toggle Theme", subtitle: "Switch between Dark & Light Mode", icon: "fa-adjust", action: () => themeToggle.click(), shortcut: "M" },
    { title: "Copy Email Address", subtitle: "rajyu2003@gmail.com", icon: "fa-copy", action: () => copyEmailBtn.click(), shortcut: "@" },
    { title: "Open LinkedIn Profile", subtitle: "linkedin.com/in/rrajuyadav", icon: "fa-linkedin", action: () => window.open('https://www.linkedin.com/in/rrajuyadav', '_blank'), shortcut: "L" },
    { title: "Open GitHub Profile", subtitle: "github.com/rajuyadav03", icon: "fa-github", action: () => window.open('https://github.com/rajuyadav03', '_blank'), shortcut: "G" }
];

let selectedPaletteIndex = 0;
let filteredCommands = [...paletteCommands];

function scrollToSection(selector) {
    closePalette();
    const el = document.querySelector(selector);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderPaletteResults() {
    if (!paletteResults) return;
    if (filteredCommands.length === 0) {
        paletteResults.innerHTML = `<div style="padding: 1.5rem; text-align: center; color: var(--text); opacity: 0.7;">No matching commands found</div>`;
        return;
    }

    paletteResults.innerHTML = filteredCommands.map((cmd, idx) => `
        <div class="palette-item ${idx === selectedPaletteIndex ? 'selected' : ''}" data-index="${idx}">
            <div class="palette-item-left">
                <i class="fas ${cmd.icon}" style="width: 20px; text-align: center;"></i>
                <div>
                    <div>${cmd.title}</div>
                    <small style="opacity: 0.7; font-size: 0.78rem;">${cmd.subtitle}</small>
                </div>
            </div>
            <span class="palette-item-shortcut">${cmd.shortcut}</span>
        </div>
    `).join('');

    paletteResults.querySelectorAll('.palette-item').forEach(item => {
        item.addEventListener('click', () => {
            const idx = parseInt(item.getAttribute('data-index'));
            executePaletteCommand(idx);
        });
    });
}

let lastPaletteTrigger = null;
function openPalette(triggerEl) {
    lastPaletteTrigger = triggerEl || document.activeElement;
    playRetroClick(800, 0.04);
    paletteOverlay.classList.add('active');
    paletteInput.value = '';
    filteredCommands = [...paletteCommands];
    selectedPaletteIndex = 0;
    renderPaletteResults();
    setTimeout(() => paletteInput.focus(), 50);
    document.body.style.overflow = 'hidden';
}

function closePalette() {
    playRetroClick(400, 0.03);
    paletteOverlay.classList.remove('active');
    document.body.style.overflow = 'auto';
    if (lastPaletteTrigger && typeof lastPaletteTrigger.focus === 'function') {
        lastPaletteTrigger.focus();
    }
}

function executePaletteCommand(index) {
    if (filteredCommands[index]) {
        playSuccessChime();
        filteredCommands[index].action();
    }
}

if (cmdPaletteBtn) {
    cmdPaletteBtn.addEventListener('click', openPalette);
}

if (paletteOverlay) {
    paletteOverlay.addEventListener('click', (e) => {
        if (e.target === paletteOverlay) closePalette();
    });
}

if (paletteInput) {
    paletteInput.addEventListener('input', (e) => {
        playRetroClick(900, 0.015);
        const query = e.target.value.trim().toLowerCase();
        filteredCommands = paletteCommands.filter(c => 
            c.title.toLowerCase().includes(query) || 
            c.subtitle.toLowerCase().includes(query)
        );
        selectedPaletteIndex = 0;
        renderPaletteResults();
    });

    paletteInput.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            playRetroClick(600, 0.02);
            selectedPaletteIndex = (selectedPaletteIndex + 1) % filteredCommands.length;
            renderPaletteResults();
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            playRetroClick(600, 0.02);
            selectedPaletteIndex = (selectedPaletteIndex - 1 + filteredCommands.length) % filteredCommands.length;
            renderPaletteResults();
        } else if (e.key === 'Enter') {
            e.preventDefault();
            executePaletteCommand(selectedPaletteIndex);
        } else if (e.key === 'Escape') {
            closePalette();
        }
    });
}

// Global Keyboard Shortcut: Ctrl+K / Cmd+K / ?
document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (paletteOverlay.classList.contains('active')) {
            closePalette();
        } else {
            openPalette();
        }
    } else if (e.key === 'Escape') {
        if (paletteOverlay && paletteOverlay.classList.contains('active')) closePalette();
        if (modal && modal.classList.contains('active')) closeProjectModal();
    }
});

// =========================================================
// QUICK CONTACT FORM HANDLER (Direct Asynchronous API)
// =========================================================
const quickContactForm = document.getElementById('quick-contact-form');
const submitContactBtn = document.getElementById('submit-contact-btn');
const openMailClientBtn = document.getElementById('open-mail-client-btn');
const copyDraftBtn = document.getElementById('copy-draft-btn');

if (quickContactForm) {
    quickContactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('contact-name').value.trim();
        const email = document.getElementById('contact-email').value.trim();
        const msg = document.getElementById('contact-message').value.trim();

        if (!name || !email || !msg) {
            showToast("Please fill in all fields.", "⚠");
            return;
        }

        if (submitContactBtn) {
            submitContactBtn.disabled = true;
            submitContactBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending message...';
        }

        try {
            const response = await fetch('https://formsubmit.co/ajax/e2319f535630c6418ef994c9d543b8d3', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    name: name,
                    email: email,
                    message: msg,
                    _subject: `New Portfolio Inquiry from ${name}`,
                    _template: 'table'
                })
            });

            const data = await response.json();

            if (response.ok || data.success === "true" || data.success === true) {
                playSuccessChime();
                triggerConfetti(window.innerWidth / 2, window.innerHeight * 0.7, 50);
                showToast("Message sent to Raj! Thank you.", "✔");
                quickContactForm.reset();
            } else {
                throw new Error("Form submission error");
            }
        } catch (err) {
            // Fallback to mailto draft
            showToast("Opening draft in your email client...", "✉");
            const subject = encodeURIComponent(`Inquiry from ${name} via Portfolio`);
            const bodyText = encodeURIComponent(`Hi Raj,\n\n${msg}\n\nBest regards,\n${name}\n(${email})`);
            setTimeout(() => {
                window.location.href = `mailto:rajyu2003@gmail.com?subject=${subject}&body=${bodyText}`;
            }, 400);
        } finally {
            if (submitContactBtn) {
                submitContactBtn.disabled = false;
                submitContactBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Send Direct Message';
            }
        }
    });
}

if (openMailClientBtn) {
    openMailClientBtn.addEventListener('click', () => {
        const name = document.getElementById('contact-name').value.trim() || 'Visitor';
        const email = document.getElementById('contact-email').value.trim() || '';
        const msg = document.getElementById('contact-message').value.trim() || 'Hi Raj, I would like to connect with you regarding full-stack opportunities!';

        const subject = encodeURIComponent(`Inquiry from ${name} via Portfolio`);
        const bodyText = encodeURIComponent(`Hi Raj,\n\n${msg}\n\nBest regards,\n${name}${email ? ` (${email})` : ''}`);

        playSuccessChime();
        showToast("Opening your email client...", "✉");
        window.location.href = `mailto:rajyu2003@gmail.com?subject=${subject}&body=${bodyText}`;
    });
}

if (copyDraftBtn) {
    copyDraftBtn.addEventListener('click', () => {
        const name = document.getElementById('contact-name').value || 'Visitor';
        const email = document.getElementById('contact-email').value || '';
        const msg = document.getElementById('contact-message').value || 'Hi Raj, I would like to connect with you regarding full-stack opportunities!';

        const text = `Hi Raj,\n\n${msg}\n\nBest regards,\n${name}${email ? ` (${email})` : ''}`;
        navigator.clipboard.writeText(text).then(() => {
            playSuccessChime();
            triggerConfetti(window.innerWidth / 2, window.innerHeight * 0.8, 30);
            showToast("Message copied to clipboard!", "📋");
        });
    });
}

// =========================================================
// TOAST NOTIFICATION & COPY EMAIL
// =========================================================
const toast = document.getElementById('neo-toast');
const toastText = document.getElementById('neo-toast-text');
let toastTimeout;

function showToast(message, icon = '📋') {
    if (!toast) return;
    toastText.textContent = message;
    const iconEl = toast.querySelector('.neo-toast-icon');
    if (iconEl) iconEl.textContent = icon;

    toast.classList.add('active');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        toast.classList.remove('active');
    }, 3000);
}

const copyEmailBtn = document.getElementById('copy-email-btn');
if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', (e) => {
        const email = copyEmailBtn.getAttribute('data-email') || 'rajyu2003@gmail.com';
        navigator.clipboard.writeText(email).then(() => {
            playSuccessChime();
            const rect = copyEmailBtn.getBoundingClientRect();
            triggerConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2, 35);
            showToast(`Copied ${email} to clipboard!`, '✔');
        }).catch(() => {
            showToast(`Email: ${email}`, '✉');
        });
    });
}

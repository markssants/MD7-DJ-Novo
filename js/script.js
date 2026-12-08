/* =========================================================
   MD7 — APPLE LIQUID GLASS INTERACTIONS & MOTION
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
    initDockNavigation();
    initRevealAnimations();
    initSpecularTilt();
    initHeroCoverPod();
    initAboutSlideshow();
    initSegmentedControl('genre-segmented', btn => {
        const genre = btn.dataset.genre;
        document.querySelectorAll('.genre-panel').forEach(p => p.classList.remove('active'));
        document.getElementById(`${genre}-desc`)?.classList.add('active');
    });

    const genreSeg = document.getElementById('genre-segmented');
    if (genreSeg) {
        const genreBtns = Array.from(genreSeg.querySelectorAll('.seg-btn'));
        let genreTimer = null;
        const startGenreCycle = () => {
            clearInterval(genreTimer);
            genreTimer = setInterval(() => {
                const activeIdx = genreBtns.findIndex(b => b.classList.contains('active'));
                const nextBtn = genreBtns[(activeIdx + 1) % genreBtns.length];
                nextBtn?.click();
            }, 2000);
        };
        genreBtns.forEach(btn => {
            btn.addEventListener('click', e => {
                if (e.isTrusted) startGenreCycle();
            });
        });
        startGenreCycle();
    }
    initGalleryAndLightbox();
    initStickersStream();
    initPresskitLogoStage();
    initReelsCarousel();
    initCopyActions();
    initBookingForm();
});

/* ---------- Toast ---------- */
let toastTimer;
function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

/* ---------- Floating Dock & Active Section ---------- */
function initDockNavigation() {
    const dock = document.getElementById('site-header');
    const burger = document.getElementById('mobile-menu-btn');
    const drawer = document.getElementById('mobile-drawer');
    const navLinks = document.querySelectorAll('.dock-nav a[href^="#"]');
    const sections = document.querySelectorAll('section[id]');

    const updateActive = () => {
        let current = '';
        sections.forEach(sec => {
            if (window.scrollY >= sec.offsetTop - 220) current = sec.id;
        });
        navLinks.forEach(a => {
            a.classList.toggle('active', a.getAttribute('href') === `#${current}`);
        });
    };
    window.addEventListener('scroll', updateActive, { passive: true });
    updateActive();

    if (burger && dock && drawer) {
        burger.addEventListener('click', () => {
            const open = dock.classList.toggle('menu-open');
            burger.setAttribute('aria-expanded', String(open));
            drawer.setAttribute('aria-hidden', String(!open));
        });
        drawer.querySelectorAll('a').forEach(a => {
            a.addEventListener('click', () => {
                dock.classList.remove('menu-open');
                burger.setAttribute('aria-expanded', 'false');
                drawer.setAttribute('aria-hidden', 'true');
            });
        });
    }

    // Parallax smooth scroll on navmenu # links
    const headerLinks = document.querySelectorAll('#site-header a[href^="#"]');
    let scrollAnimId = null;

    const resetParallax = () => {
        sections.forEach(sec => {
            sec.style.transform = '';
            sec.style.willChange = '';
        });
    };

    const cancelScrollAnim = () => {
        if (scrollAnimId !== null) {
            cancelAnimationFrame(scrollAnimId);
            scrollAnimId = null;
            resetParallax();
        }
    };

    window.addEventListener('wheel', cancelScrollAnim, { passive: true });
    window.addEventListener('touchstart', cancelScrollAnim, { passive: true });

    headerLinks.forEach(link => {
        link.addEventListener('click', e => {
            const hash = link.getAttribute('href');
            if (!hash || hash === '#') return;
            const target = document.querySelector(hash);
            if (!target) return;

            e.preventDefault();
            cancelScrollAnim();

            const headerOffset = hash === '#home' ? 0 : 88;
            const targetY = Math.max(0, target.getBoundingClientRect().top + window.scrollY - headerOffset);

            if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                window.scrollTo(0, targetY);
                return;
            }

            const startY = window.scrollY;
            const distance = targetY - startY;
            if (Math.abs(distance) < 2) return;

            const duration = Math.min(1300, Math.max(750, Math.abs(distance) * 0.5));
            const startTime = performance.now();
            const direction = distance > 0 ? 1 : -1;

            target.style.willChange = 'transform, opacity';

            // Curva de deslize suave (aceleração leve e desaceleração longa/sedosa)
            const easeOutQuart = t => 1 - Math.pow(1 - t, 4);

            const step = now => {
                const elapsed = now - startTime;
                const progress = Math.min(1, elapsed / duration);
                const eased = easeOutQuart(progress);

                window.scrollTo(0, startY + distance * eased);

                // Efeito deslizando na seção de destino até encaixar no lugar
                const remaining = 1 - eased;
                const slideOffset = direction * remaining * 42;
                target.style.transform = `translate3d(0, ${slideOffset.toFixed(2)}px, 0)`;

                if (progress < 1) {
                    scrollAnimId = requestAnimationFrame(step);
                } else {
                    scrollAnimId = null;
                    resetParallax();
                }
            };

            scrollAnimId = requestAnimationFrame(step);
        });
    });
}

/* ---------- Spring Scroll Reveal ---------- */
function initRevealAnimations() {
    const els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
        els.forEach(el => el.classList.add('is-visible'));
        return;
    }
    const io = new IntersectionObserver(
        entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    io.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );
    els.forEach(el => io.observe(el));
}

/* ---------- Apple Liquid Glass Specular Glare & Subtle 3D Tilt ---------- */
function initSpecularTilt() {
    if (!window.matchMedia('(hover: hover)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    document.querySelectorAll('.tilt-card').forEach(card => {
        card.addEventListener('mousemove', e => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const px = (x / rect.width) * 100;
            const py = (y / rect.height) * 100;

            card.style.setProperty('--mx', `${px}%`);
            card.style.setProperty('--my', `${py}%`);

            const rotY = ((x / rect.width) - 0.5) * 6;
            const rotX = ((y / rect.height) - 0.5) * -6;
            card.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-3px)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
    });
}

/* ---------- Hero Cover Pod Slideshow ---------- */
function initHeroCoverPod() {
    const pod = document.getElementById('hero-pod');
    const dotsWrap = document.getElementById('hero-dots');
    if (!pod || !dotsWrap) return;

    const slides = Array.from(pod.querySelectorAll('.cover-slide'));
    if (slides.length <= 1) return;

    let current = 0;
    let timer;

    const dots = slides.map((_, idx) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = `cover-dot${idx === 0 ? ' active' : ''}`;
        dot.setAttribute('aria-label', `Foto ${idx + 1}`);
        dot.addEventListener('click', e => {
            e.stopPropagation();
            goTo(idx);
            restart();
        });
        dotsWrap.appendChild(dot);
        return dot;
    });

    function goTo(i) {
        slides[current].classList.remove('active');
        dots[current].classList.remove('active');
        current = (i + slides.length) % slides.length;
        slides[current].classList.add('active');
        dots[current].classList.add('active');
    }

    function restart() {
        clearInterval(timer);
        timer = setInterval(() => goTo(current + 1), 3600);
    }

    pod.addEventListener('click', () => {
        goTo(current + 1);
        restart();
    });

    restart();
}

/* ---------- About Performance Slideshow ---------- */
function initAboutSlideshow() {
    const slides = document.querySelectorAll('.about-slideshow .perf-slide');
    if (slides.length <= 1) return;
    let i = 0;
    setInterval(() => {
        slides[i].classList.remove('active');
        i = (i + 1) % slides.length;
        slides[i].classList.add('active');
    }, 3000);
}

/* ---------- iOS-style Sliding Liquid Glass Segmented Control ---------- */
function initSegmentedControl(id, onChange) {
    const root = document.getElementById(id);
    if (!root) return;
    const thumb = root.querySelector('.seg-thumb');
    const btns = Array.from(root.querySelectorAll('.seg-btn'));

    function moveThumb(btn) {
        if (!thumb || !btn) return;
        thumb.style.width = `${btn.offsetWidth}px`;
        thumb.style.transform = `translateX(${btn.offsetLeft - 5}px)`;
    }

    btns.forEach(btn => {
        btn.addEventListener('click', () => {
            btns.forEach(b => {
                b.classList.remove('active');
                b.setAttribute('aria-selected', 'false');
            });
            btn.classList.add('active');
            btn.setAttribute('aria-selected', 'true');
            moveThumb(btn);
            onChange?.(btn);
        });
    });

    const initial = btns.find(b => b.classList.contains('active')) || btns[0];
    requestAnimationFrame(() => moveThumb(initial));
    window.addEventListener('resize', () => {
        const active = btns.find(b => b.classList.contains('active')) || btns[0];
        moveThumb(active);
    }, { passive: true });
}

/* ---------- Gallery Filter + Load More + Lightbox ---------- */
function initGalleryAndLightbox() {
    const items = Array.from(document.querySelectorAll('#gallery-grid .photo-tile'));
    const loadMoreBtn = document.getElementById('load-more-photos');

    const INITIAL = 8;
    let currentYear = '2025';
    let expanded = false;

    function renderGallery() {
        const matching = items.filter(el => el.dataset.year === currentYear);
        items.forEach(el => el.classList.add('hidden'));

        const limit = expanded ? matching.length : INITIAL;
        matching.forEach((el, idx) => {
            if (idx < limit) el.classList.remove('hidden');
        });

        if (loadMoreBtn) {
            if (matching.length > INITIAL) {
                loadMoreBtn.style.display = 'inline-flex';
                loadMoreBtn.textContent = expanded
                    ? 'Mostrar menos'
                    : `Carregar mais (${matching.length - INITIAL} restantes)`;
            } else {
                loadMoreBtn.style.display = 'none';
            }
        }
    }

    initSegmentedControl('year-segmented', btn => {
        currentYear = btn.dataset.year;
        expanded = false;
        renderGallery();
    });

    loadMoreBtn?.addEventListener('click', () => {
        expanded = !expanded;
        renderGallery();
    });

    renderGallery();

    /* Lightbox */
    const lb = document.getElementById('lightbox');
    const lbImg = document.getElementById('lightbox-img');
    const lbCap = document.getElementById('lightbox-caption');
    const lbClose = document.getElementById('lightbox-close');
    const lbPrev = document.getElementById('lightbox-prev');
    const lbNext = document.getElementById('lightbox-next');

    let list = [];
    let idx = 0;

    function openLB(newList, startIdx) {
        list = newList;
        idx = startIdx;
        updateLB();
        lb.classList.add('open');
        lb.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }

    function closeLB() {
        lb.classList.remove('open');
        lb.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    function updateLB() {
        const item = list[idx];
        if (!item) return;
        lbImg.src = item.src;
        lbImg.alt = item.alt;
        lbCap.textContent = `${item.label} · ${idx + 1} / ${list.length}`;
        const multi = list.length > 1;
        lbPrev.style.display = multi ? 'grid' : 'none';
        lbNext.style.display = multi ? 'grid' : 'none';
    }

    function step(delta) {
        if (list.length <= 1) return;
        idx = (idx + delta + list.length) % list.length;
        updateLB();
    }

    items.forEach(item => {
        const open = () => {
            const yearItems = items.filter(el => el.dataset.year === currentYear);
            const payload = yearItems.map(el => {
                const img = el.querySelector('img');
                return { src: img.src, alt: img.alt, label: `MD7 · ${el.dataset.year}` };
            });
            openLB(payload, Math.max(0, yearItems.indexOf(item)));
        };
        item.addEventListener('click', open);
        item.addEventListener('keydown', e => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
        });
    });

    document.querySelectorAll('.lightbox-trigger').forEach(el => {
        const open = () => {
            const img = el.querySelector('img');
            if (!img) return;
            openLB([{ src: img.src, alt: img.alt, label: img.alt || 'MD7' }], 0);
        };
        el.addEventListener('click', open);
        el.addEventListener('keydown', e => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
        });
    });

    window.__openLightbox = openLB;

    lbClose?.addEventListener('click', closeLB);
    lbPrev?.addEventListener('click', () => step(-1));
    lbNext?.addEventListener('click', () => step(1));
    lb?.addEventListener('click', e => { if (e.target === lb) closeLB(); });
    document.addEventListener('keydown', e => {
        if (!lb?.classList.contains('open')) return;
        if (e.key === 'Escape') closeLB();
        if (e.key === 'ArrowLeft') step(-1);
        if (e.key === 'ArrowRight') step(1);
    });
}

/* ---------- Fluid Infinite Sticker Stream ---------- */
function initStickersStream() {
    const track = document.getElementById('sticker-track');
    if (!track) return;

    const originals = Array.from(track.children);
    const data = originals.map(el => {
        const img = el.querySelector('img');
        return { src: img.src, alt: img.alt, label: img.alt };
    });

    originals.forEach(node => {
        const clone = node.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        track.appendChild(clone);
    });

    Array.from(track.children).forEach((el, i) => {
        const realIdx = i % data.length;
        el.addEventListener('click', () => window.__openLightbox?.(data, realIdx));
    });
}

/* ---------- Presskit Logo Pod & Light/Dark Toggle ---------- */
function initPresskitLogoStage() {
    const stage = document.getElementById('logo-stage');
    const toggle = document.getElementById('logo-bg-toggle');
    if (!stage) return;

    const slides = stage.querySelectorAll('.pk-logo-slide');
    if (slides.length > 1) {
        let i = 0;
        setInterval(() => {
            slides[i].classList.remove('active');
            i = (i + 1) % slides.length;
            if (i === 0) {
                const isLight = stage.classList.toggle('light-bg');
                if (toggle) toggle.textContent = isLight ? 'Fundo Escuro' : 'Fundo Claro';
            }
            slides[i].classList.add('active');
        }, 2600);
    }

    toggle?.addEventListener('click', e => {
        e.stopPropagation();
        const isLight = stage.classList.toggle('light-bg');
        toggle.textContent = isLight ? 'Fundo Escuro' : 'Fundo Claro';
    });
}

/* ---------- After Movies Carousel + Exclusive Playback ---------- */
function initReelsCarousel() {
    const rail = document.getElementById('reels-rail');
    const prev = document.getElementById('reels-prev');
    const next = document.getElementById('reels-next');

    if (rail) {
        const step = () => Math.max(310, rail.clientWidth * 0.72);
        prev?.addEventListener('click', () => rail.scrollBy({ left: -step(), behavior: 'smooth' }));
        next?.addEventListener('click', () => rail.scrollBy({ left: step(), behavior: 'smooth' }));
    }

    const videos = document.querySelectorAll('#videos video');
    videos.forEach(v => {
        v.addEventListener('play', () => {
            videos.forEach(other => {
                if (other !== v && !other.paused) other.pause();
            });
        });
    });
}

/* ---------- Copy Buttons ---------- */
function initCopyActions() {
    const relBtn = document.getElementById('copy-release-btn');
    const relTxt = document.getElementById('artist-release-text');

    relBtn?.addEventListener('click', async () => {
        if (!relTxt) return;
        try {
            await navigator.clipboard.writeText(relTxt.textContent.trim());
            showToast('Release copiado ✨');
        } catch {
            showToast('Não foi possível copiar');
        }
    });

    document.querySelectorAll('[data-copy]').forEach(btn => {
        btn.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(btn.dataset.copy);
                showToast(`Copiado: ${btn.dataset.copy}`);
            } catch {
                showToast('Não foi possível copiar');
            }
        });
    });
}

/* ---------- Booking Form -> WhatsApp ---------- */
function initBookingForm() {
    const form = document.getElementById('booking-form');
    if (!form) return;

    form.addEventListener('submit', e => {
        e.preventDefault();
        const fd = new FormData(form);
        const name = (fd.get('name') || '').toString().trim();
        const email = (fd.get('email') || '').toString().trim();
        const event = (fd.get('event') || '').toString().trim();
        const message = (fd.get('message') || '').toString().trim();

        const text = `Olá MD7! Sou ${name} (${email}).\nEvento/Local: ${event}\n\n${message}`;
        window.open(`https://wa.me/5531982596595?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
        showToast('Abrindo WhatsApp...');
        form.reset();
    });
}

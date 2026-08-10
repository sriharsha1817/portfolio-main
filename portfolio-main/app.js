/**
 * Bommineni Sri Harsha - Portfolio Application Script
 * Architecture: Modular, Vanilla ES6+, Performance-Optimized
 * Features: Dual-Role Switcher (AI/ML vs SDE), Typewriter Effects, Dynamic Resume & Project Filtering
 */

(() => {
    'use strict';

    // --- Configuration ---
    const CONFIG = {
        typewriterSpeed: 90
    };

    // --- Unified Profile Data ---
    const ROLE_DATA = {
        all: {
            description: "I am a final-year Computer Science (AI & ML) student with a strong interest in Artificial Intelligence, Machine Learning, Generative AI, and Software Development. I enjoy building scalable applications, developing AI-powered solutions, and solving real-world problems through clean code, data-driven approaches, and continuous innovation.",
            roleTitle: "AI/ML & Software Development Engineer",
            introText: "I'm <strong>Bommineni Sri Harsha</strong>, a final year Computer Science (AI & ML) student at Malla Reddy College of Engineering and Technology, Hyderabad. I am passionate about building <strong>AI-powered systems</strong>, Retrieval-Augmented Generation (RAG) pipelines, Deep Learning models, and scalable full-stack software applications. I maintain a CGPA of <strong>8.99</strong> and bring strong problem-solving skills with <strong>350+ DSA problems solved</strong> on LeetCode."
        }
    };

    // --- Utilities ---
    const $ = (selector, context = document) => context.querySelector(selector);
    const $$ = (selector, context = document) => context.querySelectorAll(selector);
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // --- Role Switcher Module (HTML text remains 100% authoritative) ---
    function initRoleSwitcher() {
        const roleBtns = $$('.role-btn');
        if (!roleBtns.length) return;

        roleBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                roleBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            });
        });
    }

    // --- UI Modules ---
    function initTypewriter() {
        const title = $('.typewriter');
        const subtitle = $('.typewriter-subtitle');

        if (!title && !subtitle) return;

        if (prefersReducedMotion) {
            if (title) title.textContent = title.dataset.text || '';
            if (subtitle) {
                const firstWord = (subtitle.dataset.texts || '').split(',')[0];
                if (firstWord) subtitle.textContent = firstWord;
            }
            return;
        }

        if (title) {
            const text = title.dataset.text || '';
            let charIndex = 0;
            const startTime = performance.now() + 600;

            const typeStep = (timestamp) => {
                if (document.hidden) return requestAnimationFrame(typeStep);
                if (timestamp < startTime) return requestAnimationFrame(typeStep);

                const targetLength = Math.min(text.length, Math.floor((timestamp - startTime) / CONFIG.typewriterSpeed));

                if (targetLength !== charIndex) {
                    charIndex = targetLength;
                    title.textContent = text.slice(0, charIndex);
                }

                if (charIndex < text.length) {
                    requestAnimationFrame(typeStep);
                }
            };

            title.textContent = '';
            requestAnimationFrame(typeStep);
        }

        if (subtitle) {
            const words = (subtitle.dataset.texts || '').split(',').map(w => w.trim()).filter(Boolean);
            if (!words.length) return;

            let wordIndex = 0;
            let charCount = 0;
            let isDeleting = false;
            let pauseUntil = 0;
            let lastTime = performance.now();

            const loopStep = (timestamp) => {
                if (document.hidden) {
                    lastTime = timestamp;
                    return requestAnimationFrame(loopStep);
                }

                const deltaTime = timestamp - lastTime;
                lastTime = timestamp;
                const currentWord = words[wordIndex];

                if (!isDeleting) {
                    charCount += deltaTime / 140;
                    if (charCount >= currentWord.length) {
                        charCount = currentWord.length;
                        isDeleting = true;
                        pauseUntil = timestamp + 1800;
                    }
                } else if (timestamp > pauseUntil) {
                    charCount -= deltaTime / 110;
                    if (charCount <= 0) {
                        charCount = 0;
                        isDeleting = false;
                        wordIndex = (wordIndex + 1) % words.length;
                    }
                }

                subtitle.textContent = currentWord.slice(0, Math.floor(Math.max(0, Math.min(currentWord.length, charCount))));
                requestAnimationFrame(loopStep);
            };

            requestAnimationFrame(loopStep);
        }
    }

    function initNavigation() {
        const hamburger = $('#hamburger');
        const menu = $('#nav-menu');
        const links = $$('.nav-link');
        const navbar = $('.navbar');

        const toggleMenu = (forceClose = false) => {
            if (!hamburger || !menu) return;
            const isClosing = forceClose || menu.classList.contains('active');

            if (isClosing) {
                hamburger.classList.remove('active');
                menu.classList.remove('active');
                document.body.style.overflow = '';
            } else {
                hamburger.classList.add('active');
                menu.classList.add('active');
                document.body.style.overflow = 'hidden';
            }
        };

        if (hamburger && menu) {
            hamburger.addEventListener('click', () => toggleMenu());

            document.addEventListener('click', (e) => {
                if (!hamburger.contains(e.target) && !menu.contains(e.target)) {
                    toggleMenu(true);
                }
            });
        }

        links.forEach(link => {
            link.addEventListener('click', (e) => {
                if (link.getAttribute('href') === '#') e.preventDefault();
                toggleMenu(true);
            });
        });

        const sections = $$('section[id]');
        if (sections.length) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (!entry.isIntersecting) return;

                    const id = entry.target.id;
                    links.forEach(link => {
                        const isMatch = link.getAttribute('href') === `#${id}`;
                        link.classList.toggle('active', isMatch);
                        if (isMatch) {
                            link.setAttribute('aria-current', 'true');
                        } else {
                            link.removeAttribute('aria-current');
                        }
                    });
                });
            }, { threshold: 0.5 });

            sections.forEach(section => observer.observe(section));
        }

        if (navbar) {
            let isTicking = false;
            const onScroll = () => {
                if (isTicking) return;
                isTicking = true;
                requestAnimationFrame(() => {
                    navbar.classList.toggle('navbar--scrolled', window.scrollY > 50);
                    isTicking = false;
                });
            };
            window.addEventListener('scroll', onScroll, { passive: true });
            onScroll();
        }
    }

    function initParallax() {
        if (prefersReducedMotion) return;

        const hero = $('.hero');
        if (!hero) return;

        const particles = $$('.particle', hero);
        let pointerTicking = false;

        hero.addEventListener('pointermove', (e) => {
            if (pointerTicking) return;
            pointerTicking = true;

            requestAnimationFrame(() => {
                const rect = hero.getBoundingClientRect();
                const mouseX = (e.clientX - rect.left) / rect.width - 0.5;
                const mouseY = (e.clientY - rect.top) / rect.height - 0.5;

                particles.forEach((p, idx) => {
                    const speed = (idx + 1) * 8;
                    p.style.transform = `translate3d(${mouseX * speed}px, ${mouseY * speed}px, 0)`;
                });
                pointerTicking = false;
            });
        }, { passive: true });
    }

    // --- Achievements & Certifications Tab Switcher ---
    function initCertTabSwitcher() {
        const tabBtns = document.querySelectorAll('.cert-tab-btn');
        const certCards = document.querySelectorAll('.achievement-card');

        if (!tabBtns.length || !certCards.length) return;

        function applyTabFilter(targetTab) {
            certCards.forEach(card => {
                const cardCategory = card.getAttribute('data-category');
                if (cardCategory === targetTab) {
                    card.style.display = 'flex';
                } else {
                    card.style.display = 'none';
                }
            });
        }

        // Apply active tab on initial load
        const activeBtn = document.querySelector('.cert-tab-btn.active') || tabBtns[0];
        const initialTab = activeBtn ? activeBtn.getAttribute('data-tab') : 'achievements';
        applyTabFilter(initialTab);

        tabBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const targetTab = btn.getAttribute('data-tab');

                tabBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                applyTabFilter(targetTab);
            });
        });
    }

    // --- Community & Leadership Tab Switcher ---
    function initCommunityTabSwitcher() {
        const tabBtns = document.querySelectorAll('.community-tab-btn');
        const communityCards = document.querySelectorAll('.community-card');

        if (!tabBtns.length || !communityCards.length) return;

        function applyTabFilter(targetTab) {
            communityCards.forEach(card => {
                const cardCategory = card.getAttribute('data-category');
                if (cardCategory === targetTab) {
                    card.style.display = 'flex';
                } else {
                    card.style.display = 'none';
                }
            });
        }

        // Apply active tab on initial load
        const activeBtn = document.querySelector('.community-tab-btn.active') || tabBtns[0];
        const initialTab = activeBtn ? activeBtn.getAttribute('data-tab') : 'volunteer';
        applyTabFilter(initialTab);

        tabBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const targetTab = btn.getAttribute('data-tab');

                tabBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                applyTabFilter(targetTab);
            });
        });
    }

    // --- Initialization ---
    function init() {
        initRoleSwitcher();
        initTypewriter();
        initNavigation();
        initParallax();
        initCertTabSwitcher();
        initCommunityTabSwitcher();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
/**
 * AxonL1 Scroll Reveal Animation System
 * Vanilla JavaScript implementation for smooth scroll animations
 * Similar to React Bits scroll reveal effects
 */

(function () {
    'use strict';

    // Animation configuration
    const config = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px',
        animationDelay: 100, // ms between each element
    };

    // Create Intersection Observer
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                // Add delay based on element order
                const delay = entry.target.dataset.revealDelay || index * config.animationDelay;

                setTimeout(() => {
                    entry.target.classList.add('revealed');
                    // IMPORTANT: Update inline styles to override initial state
                    entry.target.style.opacity = '';
                    entry.target.style.transform = '';
                }, delay);

                // Unobserve after revealing (one-time animation)
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: config.threshold,
        rootMargin: config.rootMargin
    });

    // Initialize scroll reveal
    function initScrollReveal() {
        // Get all elements with reveal class
        const revealElements = document.querySelectorAll('.reveal');

        // If no elements have the reveal class, auto-add to common elements
        if (revealElements.length === 0) {
            autoAddRevealClasses();
        }

        // Observe all reveal elements
        document.querySelectorAll('.reveal').forEach((el, index) => {
            // Set initial state using inline styles (will be cleared when revealed)
            el.style.opacity = '0';
            el.style.transform = 'translateY(30px)';
            el.dataset.revealIndex = index;

            // Start observing
            observer.observe(el);
        });
    }

    // Automatically add reveal classes to common elements
    function autoAddRevealClasses() {
        const selectors = [
            'section',
            '.card',
            '.feature-card',
            'h1', 'h2', 'h3',
            '.hero',
            '.stat-card',
            '.module-card',
            '.step',
            '.info-card',
            '.network-stat',
            '.block-row',
            '.transaction-row',
            'form',
            '.docs-section'
        ];

        selectors.forEach(selector => {
            document.querySelectorAll(selector).forEach(el => {
                // Don't add if already has reveal class
                if (!el.classList.contains('reveal')) {
                    el.classList.add('reveal', 'reveal-fade-up');
                }
            });
        });
    }

    // Initialize on DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initScrollReveal);
    } else {
        initScrollReveal();
    }

    // Expose function to manually trigger reveals
    window.AxonReveal = {
        init: initScrollReveal,
        observe: (element) => observer.observe(element)
    };
})();

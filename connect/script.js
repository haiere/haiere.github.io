/**
 * Connect with Hajir - Modern ES Module
 * Features:
 * - IntersectionObserver reveal & scheduler.yield() task scheduling
 */

const yieldControl = () => {
    if (typeof scheduler !== 'undefined' && typeof scheduler.yield === 'function') {
        return scheduler.yield();
    }
    return new Promise(resolve => requestAnimationFrame(() => resolve()));
};

function initRevealAnimations() {
    const revealElements = Array.from(document.querySelectorAll('[data-reveal]'));
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
        revealElements.forEach(el => el.classList.add('is-visible'));
        return;
    }

    const observer = new IntersectionObserver(
        entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        },
        {
            threshold: 0.08,
            rootMargin: '0px 0px -24px 0px'
        }
    );

    revealElements.forEach((el, index) => {
        el.style.transitionDelay = `${Math.min(index * 55, 220)}ms`;
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.96) {
            el.classList.add('is-visible');
        } else {
            observer.observe(el);
        }
    });
}

async function initApp() {
    initRevealAnimations();
    await yieldControl();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}

document.addEventListener('DOMContentLoaded', () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!prefersReducedMotion && typeof gsap !== 'undefined') {
        const tl = gsap.timeline({ defaults: { ease: 'back.out(1.4)' } });

        tl.from('.hero', {
            opacity: 0,
            y: 22,
            duration: 0.7
        })
        .from('.group', {
            opacity: 0,
            y: 18,
            duration: 0.55,
            stagger: 0.12
        }, '-=0.35')
        .from('.footer', {
            opacity: 0,
            y: 12,
            duration: 0.5
        }, '-=0.2');
    }
});

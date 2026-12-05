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

    // Direct Copy Handler for Crypto Wallet Cards
    const toast = document.getElementById('toast');
    let toastTimer;

    function showToast(message) {
        if (!toast) return;
        toast.textContent = message;
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toast.classList.remove('show');
        }, 2200);
    }

    document.querySelectorAll('.crypto-card').forEach(card => {
        const addrEl = card.querySelector('.address-text');
        if (addrEl) {
            const rawText = addrEl.textContent.trim().toLowerCase();
            if (rawText !== 'comingsoon' && rawText !== 'coming soon' && rawText !== '') {
                card.classList.remove('is-locked');
                card.removeAttribute('disabled');
            }
        }

        card.addEventListener('click', () => {
            if (card.classList.contains('is-locked')) return;

            const address = addrEl ? addrEl.textContent.trim() : '';
            const normalized = address.toLowerCase();
            if (!address || normalized === 'comingsoon' || normalized === 'coming soon') return;

            navigator.clipboard.writeText(address).then(() => {
                const pill = card.querySelector('.copy-pill');
                const coinName = card.querySelector('.name')?.childNodes[0]?.textContent?.trim() || 'Wallet';
                const netTag = card.querySelector('.net-tag')?.textContent?.trim();
                const label = netTag ? `${coinName} (${netTag})` : coinName;

                if (pill) {
                    pill.textContent = 'Copied!';
                    setTimeout(() => {
                        pill.textContent = 'Copy';
                    }, 1800);
                }
                showToast(`${label} address copied!`);
            }).catch(() => {
                showToast('Failed to copy address');
            });
        });
    });
});

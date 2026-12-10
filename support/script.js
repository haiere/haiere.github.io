/**
 * Support Hajir - Modern ES Module
 * Features:
 * - Zero-dependency Pure JS QR Code Generator (ISO/IEC 18004 Byte Mode)
 * - Native <dialog> Modal with invite copy & network warning
 * - Direct Clipboard Copy with accessible status feedback
 * - IntersectionObserver reveal & scheduler.yield() task scheduling
 */

/* ==========================================================================
   1. Lightweight Pure-JS QR Code Encoder (Version 1-6, Error Correction L)
   ========================================================================== */
const QR_CAPACITIES = [0, 17, 32, 53, 78, 106, 134];
const QR_TOTAL_CODEWORDS = [0, 19, 34, 55, 80, 108, 136];
const QR_EC_CODEWORDS = [0, 7, 10, 15, 20, 26, 18];
const QR_ALIGN_POS = [[], [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34]];

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
    let x = 1;
    for (let i = 0; i < 255; i++) {
        GF_EXP[i] = x;
        GF_LOG[x] = i;
        x <<= 1;
        if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) {
        GF_EXP[i] = GF_EXP[i - 255];
    }
})();

function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function getGeneratorPoly(degree) {
    let poly = [1];
    for (let i = 0; i < degree; i++) {
        const next = new Array(poly.length + 1).fill(0);
        const factor = GF_EXP[i];
        for (let j = 0; j < poly.length; j++) {
            next[j] ^= poly[j];
            next[j + 1] ^= gfMul(poly[j], factor);
        }
        poly = next;
    }
    return poly;
}

function computeReedSolomon(data, ecCount) {
    const gen = getGeneratorPoly(ecCount);
    const res = new Uint8Array(ecCount);
    for (const byte of data) {
        const factor = byte ^ res[0];
        res.copyWithin(0, 1);
        res[ecCount - 1] = 0;
        for (let j = 0; j < ecCount; j++) {
            res[j] ^= gfMul(gen[j + 1], factor);
        }
    }
    return res;
}

function generateQRMatrix(text) {
    const encoder = new TextEncoder();
    const bytes = encoder.encode(text);
    const len = bytes.length;

    let version = 1;
    while (version <= 6 && len > QR_CAPACITIES[version]) {
        version++;
    }
    if (version > 6) {
        throw new Error('Wallet address is too long for QR Code');
    }

    const totalData = QR_TOTAL_CODEWORDS[version];
    const ecCount = QR_EC_CODEWORDS[version];

    const bits = [];
    const pushBits = (val, count) => {
        for (let i = count - 1; i >= 0; i--) {
            bits.push((val >>> i) & 1);
        }
    };

    pushBits(0b0100, 4);
    pushBits(len, 8);
    for (const b of bytes) pushBits(b, 8);

    const maxBits = totalData * 8;
    pushBits(0, Math.min(4, maxBits - bits.length));
    while (bits.length % 8 !== 0) bits.push(0);

    const dataCodewords = new Uint8Array(totalData);
    for (let i = 0; i < bits.length / 8; i++) {
        let byte = 0;
        for (let b = 0; b < 8; b++) byte = (byte << 1) | bits[i * 8 + b];
        dataCodewords[i] = byte;
    }

    const padBytes = [0xec, 0x11];
    let padIdx = 0;
    for (let i = bits.length / 8; i < totalData; i++) {
        dataCodewords[i] = padBytes[padIdx];
        padIdx ^= 1;
    }

    let allCodewords = [];
    if (version === 6) {
        const b1 = dataCodewords.slice(0, 68);
        const b2 = dataCodewords.slice(68, 136);
        const ec1 = computeReedSolomon(b1, 18);
        const ec2 = computeReedSolomon(b2, 18);
        for (let i = 0; i < 68; i++) {
            allCodewords.push(b1[i], b2[i]);
        }
        for (let i = 0; i < 18; i++) {
            allCodewords.push(ec1[i], ec2[i]);
        }
    } else {
        const ec = computeReedSolomon(dataCodewords, ecCount);
        allCodewords = [...dataCodewords, ...ec];
    }

    const size = version * 4 + 17;
    const grid = Array.from({ length: size }, () => new Int8Array(size).fill(-1));
    const isFunc = Array.from({ length: size }, () => new Uint8Array(size));

    const setModule = (r, c, val, func = true) => {
        if (r >= 0 && r < size && c >= 0 && c < size) {
            grid[r][c] = val ? 1 : 0;
            if (func) isFunc[r][c] = 1;
        }
    };

    const placeFinder = (row, col) => {
        for (let r = -1; r <= 7; r++) {
            for (let c = -1; c <= 7; c++) {
                const inOuter = r >= 0 && r <= 6 && c >= 0 && c <= 6;
                const inBorder = r === 0 || r === 6 || c === 0 || c === 6;
                const inInner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
                setModule(row + r, col + c, inOuter && (inBorder || inInner), true);
            }
        }
    };
    placeFinder(0, 0);
    placeFinder(0, size - 7);
    placeFinder(size - 7, 0);

    const aligns = QR_ALIGN_POS[version];
    for (const r of aligns) {
        for (const c of aligns) {
            if (isFunc[r][c]) continue;
            for (let dr = -2; dr <= 2; dr++) {
                for (let dc = -2; dc <= 2; dc++) {
                    const isEdge = Math.abs(dr) === 2 || Math.abs(dc) === 2;
                    const isCenter = dr === 0 && dc === 0;
                    setModule(r + dr, c + dc, isEdge || isCenter, true);
                }
            }
        }
    }

    for (let i = 8; i < size - 8; i++) {
        setModule(6, i, i % 2 === 0, true);
        setModule(i, 6, i % 2 === 0, true);
    }

    setModule(size - 8, 8, 1, true);
    for (let i = 0; i < 9; i++) {
        if (i !== 6) {
            isFunc[8][i] = 1;
            isFunc[i][8] = 1;
        }
    }
    for (let i = 0; i < 8; i++) {
        isFunc[8][size - 1 - i] = 1;
        isFunc[size - 1 - i][8] = 1;
    }

    const stream = [];
    for (const cw of allCodewords) {
        for (let b = 7; b >= 0; b--) stream.push((cw >>> b) & 1);
    }

    let bitIdx = 0;
    let upward = true;
    for (let col = size - 1; col >= 1; col -= 2) {
        if (col === 6) col--;
        for (let step = 0; step < size; step++) {
            const row = upward ? size - 1 - step : step;
            for (let dx = 0; dx < 2; dx++) {
                const c = col - dx;
                if (!isFunc[row][c]) {
                    const rawBit = bitIdx < stream.length ? stream[bitIdx++] : 0;
                    const mask = (row + c) % 2 === 0 ? 1 : 0;
                    grid[row][c] = rawBit ^ mask;
                }
            }
        }
        upward = !upward;
    }

    const formatBits = 0x77c4;
    for (let i = 0; i < 15; i++) {
        const bit = (formatBits >>> i) & 1;
        if (i < 6) grid[8][i] = bit;
        else if (i < 8) grid[8][i + 1] = bit;
        else grid[8][size - 15 + i] = bit;

        if (i < 8) grid[size - 1 - i][8] = bit;
        else if (i < 9) grid[15 - i][8] = bit;
        else grid[14 - i][8] = bit;
    }

    return grid;
}

function renderQRToCanvas(canvas, text) {
    const matrix = generateQRMatrix(text);
    const modules = matrix.length;
    const quietZone = 3;
    const totalModules = modules + quietZone * 2;
    const pxSize = 220;
    const scale = pxSize / totalModules;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = pxSize * dpr;
    canvas.height = pxSize * dpr;

    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, pxSize, pxSize);

    ctx.fillStyle = '#13111c';
    for (let r = 0; r < modules; r++) {
        for (let c = 0; c < modules; c++) {
            if (matrix[r][c] === 1) {
                const x = (c + quietZone) * scale;
                const y = (r + quietZone) * scale;
                ctx.fillRect(x, y, Math.ceil(scale * 100) / 100, Math.ceil(scale * 100) / 100);
            }
        }
    }
}

/* ==========================================================================
   2. UI Interactions, Clipboard, Dialog Modal & Reveal Observer
   ========================================================================== */
const yieldToMain = () =>
    typeof scheduler !== 'undefined' && typeof scheduler.yield === 'function'
        ? scheduler.yield()
        : new Promise(resolve => requestAnimationFrame(resolve));

async function initApp() {
    const toastEl = document.getElementById('toast');
    const qrDialog = document.getElementById('qr-dialog');
    const qrCanvas = document.getElementById('qr-canvas');
    const qrTitle = document.getElementById('qr-modal-title');
    const qrNetwork = document.getElementById('qr-modal-network');
    const qrInvite = document.getElementById('qr-modal-invite');
    const qrAddress = document.getElementById('qr-modal-address');
    const qrCloseBtn = document.getElementById('qr-close-btn');
    const qrCopyBtn = document.getElementById('qr-copy-btn');
    const qrCopyLabel = document.getElementById('qr-copy-label');

    let toastTimer = null;
    let currentModalAddress = '';
    let currentModalCoin = '';

    function showToast(message) {
        if (!toastEl) return;
        toastEl.textContent = message;
        toastEl.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toastEl.classList.remove('show');
        }, 2400);
    }

    async function copyAddress(address, label, buttonEl = null, labelEl = null) {
        if (!address) return;
        try {
            await navigator.clipboard.writeText(address);
            showToast(`${label} address copied!`);

            if (buttonEl && labelEl) {
                const originalText = labelEl.textContent;
                buttonEl.classList.add('is-copied');
                labelEl.textContent = 'Copied';
                setTimeout(() => {
                    buttonEl.classList.remove('is-copied');
                    labelEl.textContent = originalText;
                }, 1800);
            }
        } catch {
            showToast('Failed to copy address. Please copy manually.');
        }
    }

    const revealItems = document.querySelectorAll('[data-reveal]');
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(
            entries => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.08 }
        );
        revealItems.forEach(el => observer.observe(el));
    } else {
        revealItems.forEach(el => el.classList.add('is-visible'));
    }

    await yieldToMain();

    document.querySelectorAll('.crypto-card').forEach(card => {
        const coin = card.dataset.coin || 'Crypto';
        const network = card.dataset.network || '';
        const address = card.dataset.address || '';
        const invite = card.dataset.invite || `Support Hajir via ${coin}!`;

        const copyBtn = card.querySelector('.btn-copy');
        const copyLabel = copyBtn?.querySelector('.btn-label');
        const qrBtn = card.querySelector('.btn-qr');

        copyBtn?.addEventListener('click', () => {
            copyAddress(address, coin, copyBtn, copyLabel);
        });

        qrBtn?.addEventListener('click', () => {
            if (!qrDialog || !qrCanvas) return;
            currentModalAddress = address;
            currentModalCoin = coin;

            qrTitle.textContent = coin;
            qrNetwork.textContent = network;
            qrInvite.textContent = invite;
            qrAddress.textContent = address;
            qrCopyLabel.textContent = 'Copy Wallet Address';

            requestAnimationFrame(() => {
                renderQRToCanvas(qrCanvas, address);
                if (typeof qrDialog.showModal === 'function') {
                    qrDialog.showModal();
                } else {
                    qrDialog.setAttribute('open', '');
                }
            });
        });
    });

    qrCloseBtn?.addEventListener('click', () => {
        qrDialog?.close();
    });

    qrDialog?.addEventListener('click', event => {
        const rect = qrDialog.getBoundingClientRect();
        const isOutside =
            event.clientX < rect.left ||
            event.clientX > rect.right ||
            event.clientY < rect.top ||
            event.clientY > rect.bottom;
        if (isOutside) {
            qrDialog.close();
        }
    });

    qrCopyBtn?.addEventListener('click', () => {
        copyAddress(currentModalAddress, currentModalCoin, qrCopyBtn, qrCopyLabel);
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}

const root = document.documentElement;
const cardUrl = document.querySelector('link[rel="canonical"]').href;
const dialog = document.querySelector('dialog[aria-labelledby="qrTitle"]');
const statusMessage = document.querySelector('#notice');
let clearMessage;

const scheme = matchMedia('(prefers-color-scheme: dark)');
function applyTheme(theme) {
    root.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#091528' : '#eaf1f7';
}

let preferredTheme;
try {
    preferredTheme = localStorage.getItem('ydreo_theme');
} catch { /* Storage may be blocked in private browsers. */ }

function followDevice() {
    applyTheme(preferredTheme || (scheme.matches ? 'dark' : 'light'));
}
followDevice();
scheme.addEventListener('change', followDevice);
document.querySelector('#themeToggleBtn').onclick = () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    preferredTheme = next === (scheme.matches ? 'dark' : 'light') ? null : next;
    applyTheme(next);
    try {
        if (preferredTheme) localStorage.setItem('ydreo_theme', preferredTheme);
        else localStorage.removeItem('ydreo_theme');
    } catch { /* Keep the selection for this page view. */ }
};

function updateSky() {
    const hour = new Date().getHours();
    root.dataset.sky = hour < 6 || hour >= 19 ? 'night' : hour >= 17 ? 'sunset' : 'day';
}
updateSky();
document.addEventListener('visibilitychange', updateSky);

const buttons = document.querySelectorAll('nav button');
for (const button of buttons) {
    button.onclick = () => {
        const dock = button.closest('.dock');
        if (dock.getBoundingClientRect().top <= 0) {
            const content = document.querySelector('main section:not([hidden])');
            window.scrollBy(0, content.getBoundingClientRect().top - dock.offsetHeight);
        }
        for (const item of buttons) {
            item.setAttribute('aria-pressed', item === button);
            document.getElementById(item.getAttribute('aria-controls')).hidden = item !== button;
        }
    };
}

const main = document.querySelector('main');
let start;
main.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
}, { passive: true });
main.addEventListener('touchend', event => {
    if (!start || window.getSelection().toString()) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    if (Math.abs(dx) < 65 || Math.abs(dx) < 2 * Math.abs(end.clientY - start.clientY)) return;
    const current = [...buttons].findIndex(button => button.getAttribute('aria-pressed') === 'true');
    buttons[current - Math.sign(dx)]?.click();
}, { passive: true });

async function copy(text, message) {
    try {
        await navigator.clipboard.writeText(text);
        if (dialog.open) dialog.close();
        statusMessage.textContent = message;
        clearTimeout(clearMessage);
        clearMessage = setTimeout(() => statusMessage.textContent = '', 2400);
    } catch {
        window.prompt('Copy this manually', text);
    }
}

document.querySelector('#copyEmail').onclick = () => copy(document.querySelector('.email small').textContent, 'Email copied');
document.querySelector('#qr').onclick = () => dialog.showModal();
const payment = document.querySelector('#payment');
const sharePayment = document.querySelector('#sharePayment');
const paymentStatus = document.querySelector('#paymentStatus');
for (const link of document.querySelectorAll('#payments a')) {
    link.onclick = async event => {
        event.preventDefault();
        const bank = link.querySelector('span').textContent;
        payment.querySelector('h2').textContent = bank;
        const image = new Image();
        image.alt = bank + ' payment QR';
        payment.querySelector('img').replaceWith(image);
        const save = payment.querySelector('a');
        save.hidden = sharePayment.hidden = true;
        paymentStatus.textContent = 'Loading QR…';
        payment.showModal();

        const filename = link.href.split('/').pop();
        let file;
        try {
            if (location.protocol === 'file:') {
                image.src = link.href;
            } else {
                const response = await fetch(link.href);
                if (!response.ok) throw new Error('QR unavailable');
                file = new File([await response.blob()], filename, { type: 'image/png' });
                if (!image.isConnected || !payment.open) return;
                image.src = URL.createObjectURL(file);
                payment.addEventListener('close', () => URL.revokeObjectURL(image.src), { once: true });
            }
            await image.decode();
        } catch {
            if (image.isConnected) paymentStatus.textContent = 'QR unavailable. Reconnect and reopen this payment method.';
            return;
        }
        if (!image.isConnected || !payment.open) return;
        save.href = image.src;
        save.download = filename;
        save.hidden = false;
        paymentStatus.textContent = '';
        if (!file) return;
        const data = navigator.canShare?.({ files: [file] }) ? { files: [file] } : null;
        sharePayment.textContent = data ? 'Share QR' : 'Copy QR link';
        sharePayment.hidden = false;
        sharePayment.onclick = async () => {
            try {
                if (data) await navigator.share(data);
                else {
                    await navigator.clipboard.writeText(link.href);
                    paymentStatus.textContent = 'QR link copied';
                }
            } catch (error) {
                if (error.name !== 'AbortError') paymentStatus.textContent = 'Save the image to share it manually.';
            }
        };
    };
}

document.querySelector('#copyLink').onclick = () => copy(cardUrl, 'Card link copied');
document.querySelector('#share').onclick = async () => {
    if (navigator.share) {
        try {
            await navigator.share({ title: document.querySelector('h1').textContent, url: cardUrl });
            return;
        } catch (error) {
            if (error.name === 'AbortError') return;
        }
    }
    copy(cardUrl, 'Card link copied');
};

if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(error => console.warn('Offline mode unavailable', error));
}

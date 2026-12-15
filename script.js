const root = document.documentElement;
const cardUrl = document.querySelector('link[rel="canonical"]').href;
const dialog = document.querySelector('dialog[aria-labelledby="qrTitle"]');
const statusMessage = document.querySelector('[role="status"]');
let clearMessage;

try {
    if (localStorage.getItem('ydreo_theme') === 'dark') root.dataset.theme = 'dark';
} catch { /* Storage may be blocked in private browsers. */ }

document.querySelector('#themeToggleBtn').onclick = () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try {
        localStorage.setItem('ydreo_theme', root.dataset.theme);
    } catch { /* Keep the selection for this page view. */ }
};

const buttons = document.querySelectorAll('nav button');
for (const button of buttons) {
    button.onclick = () => {
        for (const item of buttons) {
            item.setAttribute('aria-pressed', item === button);
            document.getElementById(item.getAttribute('aria-controls')).hidden = item !== button;
        }
    };
}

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
for (const link of document.querySelectorAll('#payments a')) {
    link.onclick = event => {
        event.preventDefault();
        payment.querySelector('h2').textContent = link.querySelector('span').textContent;
        const previous = payment.querySelector('img');
        const image = new Image();
        image.alt = previous.alt;
        image.src = link.href;
        previous.replaceWith(image);
        payment.querySelector('a').href = link.href;
        payment.showModal();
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

/**
 * Channey Y'Dreo Benedicto Marzan - Digital Contact Card Application Logic
 * Features: vCard Generation, QR Code Rendering, Live Search, Web Share API, Theme Switching
 */

document.addEventListener('DOMContentLoaded', () => {
    
    /* ==========================================================================
       1. Contact Data Configuration
       ========================================================================== */
    const CONTACT_DATA = {
        fn: "Channey Y'Dreo Benedicto Marzan",
        name: "Channey Y'Dreo",
        title: "Lead Software Engineer & Full Stack Developer",
        email: "channeyydreomarzan.neust@gmail.com",
        website: "https://ydreo.dev",
        location: "Nueva Ecija, Philippines",
        org: "Independent Tech Lead / Freelance",
        github: "https://github.com/cym-dev",
        linkedin: "https://www.linkedin.com/in/channey-y-dreo-marzan-91558a26a/",
        facebook: "https://www.facebook.com/channeyydreo.marzan",
        instagram: "https://www.instagram.com/ydriex",
        bio: "Software Engineer & Full Stack Developer specializing in React, Node.js, Laravel, MERN, and AI integrations."
    };

    /* ==========================================================================
       2. Theme Switcher (Dark / Light Mode)
       ========================================================================== */
    const themeToggleBtn = document.getElementById('themeToggleBtn');
    const htmlElem = document.documentElement;

    // Load saved theme or default to dark
    const savedTheme = localStorage.getItem('ydreo_theme') || 'dark';
    htmlElem.setAttribute('data-theme', savedTheme);

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            const currentTheme = htmlElem.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            htmlElem.setAttribute('data-theme', newTheme);
            localStorage.setItem('ydreo_theme', newTheme);
            showToast(`Switched to ${newTheme} mode`, newTheme === 'dark' ? '🌙' : '☀️');
        });
    }

    /* ==========================================================================
       3. Toast Notification Helper
       ========================================================================== */
    const toastElem = document.getElementById('toastNotification');
    const toastIconElem = document.getElementById('toastIcon');
    const toastMsgElem = document.getElementById('toastMessage');
    let toastTimeout = null;

    function showToast(message, icon = '✓') {
        if (!toastElem) return;
        
        toastIconElem.textContent = icon;
        toastMsgElem.textContent = message;
        toastElem.classList.remove('hidden');

        if (toastTimeout) clearTimeout(toastTimeout);

        toastTimeout = setTimeout(() => {
            toastElem.classList.add('hidden');
        }, 3200);
    }

    /* ==========================================================================
       4. vCard (.vcf) Generator & Downloader
       ========================================================================== */
    const vcardBtn = document.getElementById('vcardBtn');

    function generateVCard() {
        const vcardContent = [
            'BEGIN:VCARD',
            'VERSION:3.0',
            `FN:${CONTACT_DATA.fn}`,
            `N:Marzan;Channey Y'Dreo;Benedicto;;`,
            `NICKNAME:Y'dreo`,
            `TITLE:${CONTACT_DATA.title}`,
            `ORG:${CONTACT_DATA.org}`,
            `EMAIL;TYPE=INTERNET,PREF:${CONTACT_DATA.email}`,
            `URL:${CONTACT_DATA.website}`,
            `URL;TYPE=GitHub:${CONTACT_DATA.github}`,
            `URL;TYPE=LinkedIn:${CONTACT_DATA.linkedin}`,
            `ADR;TYPE=WORK,PREF:;;${CONTACT_DATA.location};;;`,
            `NOTE:${CONTACT_DATA.bio}`,
            'END:VCARD'
        ].join('\r\n');

        const blob = new Blob([vcardContent], { type: 'text/vcard;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        
        link.href = url;
        link.setAttribute('download', `Channey_YDreo_Marzan.vcf`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        showToast('vCard contact file downloaded!', '📥');
    }

    if (vcardBtn) {
        vcardBtn.addEventListener('click', generateVCard);
    }

    /* ==========================================================================
       5. Web Share API & Copy Link Handler
       ========================================================================== */
    const shareTopBtn = document.getElementById('shareTopBtn');
    const shareDockBtn = document.getElementById('shareDockBtn');

    async function handleShare() {
        const shareData = {
            title: `${CONTACT_DATA.name} - Digital Contact Card`,
            text: `${CONTACT_DATA.name} | ${CONTACT_DATA.title}`,
            url: CONTACT_DATA.website
        };

        if (navigator.share) {
            try {
                await navigator.share(shareData);
                showToast('Card shared successfully!', '🔗');
            } catch (err) {
                if (err.name !== 'AbortError') {
                    copyToClipboard(CONTACT_DATA.website);
                }
            }
        } else {
            copyToClipboard(CONTACT_DATA.website);
        }
    }

    function copyToClipboard(text) {
        navigator.clipboard.writeText(text).then(() => {
            showToast('Website URL copied to clipboard!', '📋');
        }).catch(() => {
            showToast('Copy failed, please copy manually', '❌');
        });
    }

    if (shareTopBtn) shareTopBtn.addEventListener('click', handleShare);
    if (shareDockBtn) shareDockBtn.addEventListener('click', handleShare);

    /* ==========================================================================
       6. Lightweight SVG QR Code Generator
       ========================================================================== */
    const qrBtn = document.getElementById('qrBtn');
    const qrModal = document.getElementById('qrModal');
    const closeQrModal = document.getElementById('closeQrModal');
    const qrCodeContainer = document.getElementById('qrCodeContainer');
    const copyUrlBtn = document.getElementById('copyUrlBtn');

    // Standalone vector SVG QR Code renderer for contact website
    function renderQRCode(text, container) {
        if (!container) return;
        container.innerHTML = ''; // Reset container

        try {
            if (typeof QRCode !== 'undefined') {
                new QRCode(container, {
                    text: text,
                    width: 180,
                    height: 180,
                    colorDark: "#0f172a",
                    colorLight: "#ffffff"
                });
            } else {
                throw new Error("QRCode library not loaded");
            }
        } catch (e) {
            console.warn("Fallback QR rendering...", e);
            const encodedUrl = encodeURIComponent(text);
            container.innerHTML = `
                <img src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodedUrl}&margin=10&color=0f172a" 
                     alt="QR Code for ${text}" 
                     width="180" 
                     height="180" 
                     style="display:block; border-radius: 8px;" />
            `;
        }
    }

    // Pre-render QR Code into container on init
    renderQRCode(CONTACT_DATA.website, qrCodeContainer);

    if (qrBtn && qrModal) {
        qrBtn.addEventListener('click', () => {
            // Re-render to ensure element is populated
            renderQRCode(CONTACT_DATA.website, qrCodeContainer);
            qrModal.classList.remove('hidden');
            qrModal.setAttribute('aria-hidden', 'false');
        });
    }

    if (closeQrModal && qrModal) {
        closeQrModal.addEventListener('click', () => {
            qrModal.classList.add('hidden');
            qrModal.setAttribute('aria-hidden', 'true');
        });

        qrModal.addEventListener('click', (e) => {
            if (e.target === qrModal) {
                qrModal.classList.add('hidden');
                qrModal.setAttribute('aria-hidden', 'true');
            }
        });
    }

    if (copyUrlBtn) {
        copyUrlBtn.addEventListener('click', () => {
            copyToClipboard(CONTACT_DATA.website);
        });
    }

    /* ==========================================================================
       7. Real-time Live Search & Filtering
       ========================================================================== */
    const cardSearchInput = document.getElementById('cardSearchInput');
    const clearSearchBtn = document.getElementById('clearSearchBtn');
    const searchableItems = document.querySelectorAll('.searchable-item');
    const sectionContainers = document.querySelectorAll('.card-section');

    function performSearch(query) {
        const cleanedQuery = query.trim().toLowerCase();

        if (cleanedQuery.length > 0) {
            clearSearchBtn.classList.remove('hidden');
        } else {
            clearSearchBtn.classList.add('hidden');
        }

        searchableItems.forEach(item => {
            const keywords = item.getAttribute('data-keywords') || '';
            const itemText = item.textContent.toLowerCase();
            
            if (keywords.toLowerCase().includes(cleanedQuery) || itemText.includes(cleanedQuery)) {
                item.style.display = '';
            } else {
                item.style.display = 'none';
            }
        });

        // Hide empty sections if all items in section are hidden
        sectionContainers.forEach(sec => {
            const visibleItems = sec.querySelectorAll('.searchable-item:not([style*="display: none"])');
            if (visibleItems.length === 0 && cleanedQuery.length > 0) {
                sec.style.display = 'none';
            } else {
                sec.style.display = '';
            }
        });
    }

    if (cardSearchInput) {
        cardSearchInput.addEventListener('input', (e) => {
            performSearch(e.target.value);
        });
    }

    if (clearSearchBtn && cardSearchInput) {
        clearSearchBtn.addEventListener('click', () => {
            cardSearchInput.value = '';
            performSearch('');
            cardSearchInput.focus();
        });
    }

    /* ==========================================================================
       8. Tab Category Switcher
       ========================================================================== */
    const tabBtns = document.querySelectorAll('.tab-btn');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const selectedTab = btn.getAttribute('data-tab');

            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // Reset search input on tab change
            if (cardSearchInput && cardSearchInput.value !== '') {
                cardSearchInput.value = '';
                clearSearchBtn.classList.add('hidden');
                searchableItems.forEach(item => item.style.display = '');
            }

            sectionContainers.forEach(sec => {
                const category = sec.getAttribute('data-category');

                if (selectedTab === 'all' || selectedTab === category) {
                    sec.style.display = '';
                } else {
                    sec.style.display = 'none';
                }
            });
        });
    });

    console.log("Channey Y'Dreo Digital Contact Card Loaded Successfully!");
});

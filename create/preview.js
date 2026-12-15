(function (window, document) {
    'use strict';

    window.openRealBrowserPreview = function () {
        if (typeof window.saveCurrentDOMToPageState === 'function') {
            window.saveCurrentDOMToPageState();
        }

        const activePage = typeof window.getCurrentPage === 'function' ? window.getCurrentPage() : null;
        const sitePages = Array.isArray(window.sitePages) && window.sitePages.length
            ? window.sitePages
            : (activePage ? [activePage] : []);
        const currentPageId = window.currentPageId || (sitePages[0] && sitePages[0].id) || 'home';
        const phoneMockup = document.getElementById('phoneMockup');
        const isDesktopPreview = Boolean(phoneMockup && phoneMockup.classList.contains('desktop-mode'));

        const readText = typeof window.readEditableById === 'function'
            ? window.readEditableById
            : (id, allowMultiline = false) => {
                const el = document.getElementById(id);
                if (!el) return '';
                const txt = (el.innerText || el.textContent || '').replace(/\u00A0/g, ' ').trim();
                return allowMultiline ? txt : txt.replace(/\s+/g, ' ');
            };

        const cleanText = typeof window.cleanEditableText === 'function'
            ? window.cleanEditableText
            : (val, allowMultiline = false) => {
                if (typeof val !== 'string') return '';
                const txt = val.replace(/\u00A0/g, ' ').trim();
                return allowMultiline ? txt : txt.replace(/\s+/g, ' ');
            };

        const esc = typeof window.escapeHtml === 'function'
            ? window.escapeHtml
            : (str) => String(str || '')
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;');

        const mapSrc = typeof window.buildMapEmbedSrc === 'function'
            ? window.buildMapEmbedSrc
            : (q) => `https://maps.google.com/maps?q=${encodeURIComponent(q || 'Jakarta')}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

        const resolveHref = typeof window.resolveButtonHref === 'function'
            ? window.resolveButtonHref
            : () => '#kontak';

        const brandName = readText('pvBrand') || (activePage && activePage.title) || 'Website';
        const brandInitial = brandName.charAt(0).toUpperCase() || 'W';
        const seoTitle = cleanText(document.getElementById('seoTitle')?.value || '') || brandName;
        const ogDescText = cleanText((activePage && activePage.desc) || readText('pvDesc', true) || seoTitle, true);
        const ogMainImage = (activePage && activePage.heroImg) || document.getElementById('pvHeroImg')?.src || '';
        const cleanDomain = (document.getElementById('editDomainName')?.value || 'websiteanda')
            .toLowerCase().replace(/[^a-z0-9-]/g, '') || 'websiteanda';
        const ext = document.getElementById('editDomainExt')?.value || '.sitenexs.site';
        const canonicalUrl = `https://${cleanDomain}${ext}`;

        const contactTitle = readText('pvContactTitle') || 'Tertarik & Ingin Bertanya?';
        const contactDesc = readText('pvContactDesc', true) || 'Klik tombol di bawah untuk terhubung langsung dengan kami.';

        const isNavHidden = Boolean(document.getElementById('blockNav')?.classList.contains('feature-hidden'));
        const isNavBtnHidden = Boolean(document.getElementById('pvNavActionBtn')?.classList.contains('feature-hidden'));
        const isHeroBtnHidden = Boolean(document.getElementById('pvHeroActionBtn')?.classList.contains('feature-hidden'));
        const isContactHidden = Boolean(document.getElementById('kontak-preview')?.classList.contains('feature-hidden'));
        const isBottomBtnHidden = Boolean(document.getElementById('pvBottomWaBtn')?.classList.contains('feature-hidden'));

        const pagesHtml = sitePages.map(p => {
            const theme = p.themeColor || '#d97706';
            const fallbackBtns = typeof window.createDefaultButtonsConfig === 'function'
                ? window.createDefaultButtonsConfig(p.cta)
                : {
                    nav: { text: 'Hubungi', actionType: 'url', customUrl: '#kontak-preview' },
                    hero: { text: p.cta || 'Pesan via WhatsApp', actionType: 'wa', waNumber: '6281234567890', waMessage: 'Halo' },
                    bottom: { text: 'Chat Sekarang', actionType: 'wa', waNumber: '6281234567890', waMessage: 'Halo' }
                };
            const btns = p.buttons || fallbackBtns;

            const navText = cleanText(btns.nav?.text);
            const heroText = cleanText(btns.hero?.text);
            const bottomText = cleanText(btns.bottom?.text);

            const navHref = resolveHref(btns.nav);
            const heroHref = resolveHref(btns.hero);
            const bottomHref = resolveHref(btns.bottom);

            const navTargetAttr = btns.nav?.actionType === 'page'
                ? `onclick="showPreviewPage('${esc(btns.nav.targetPageId)}');return false;"`
                : (navHref.startsWith('http') ? 'target="_blank" rel="noopener"' : '');
            const heroTargetAttr = btns.hero?.actionType === 'page'
                ? `onclick="showPreviewPage('${esc(btns.hero.targetPageId)}');return false;"`
                : (heroHref.startsWith('http') ? 'target="_blank" rel="noopener"' : '');
            const bottomTargetAttr = btns.bottom?.actionType === 'page'
                ? `onclick="showPreviewPage('${esc(btns.bottom.targetPageId)}');return false;"`
                : (bottomHref.startsWith('http') ? 'target="_blank" rel="noopener"' : '');

            const cardsHtml = (p.items || []).map(item => `
                <div class="sp-item-card">
                    ${item.img ? `<div class="editable-img-wrap"><img class="sp-item-img" src="${esc(item.img)}" alt="${esc(cleanText(item.title))}"></div>` : ''}
                    <div class="sp-item-body">
                        ${item.title ? `<div class="sp-item-title">${esc(cleanText(item.title))}</div>` : ''}
                        ${item.price ? `<div class="sp-item-price" style="color:${esc(theme)};">${esc(cleanText(item.price))}</div>` : ''}
                        ${item.desc ? `<p class="sp-item-desc">${esc(cleanText(item.desc, true))}</p>` : ''}
                    </div>
                </div>
            `).join('');

            const extraFeaturesHtml = (p.extraFeatures || []).map(f => {
                if (f.type === 'location') {
                    const addr = cleanText(f.address);
                    const hrs = cleanText(f.hours);
                    return `
                    <section class="extra-feature-block">
                        <h2 class="sp-sec-heading">${esc(cleanText(f.heading))}</h2>
                        <div class="sp-info-box" style="margin-bottom:0.55rem;">
                            <div class="sp-info-icon" style="background:${esc(theme)};"><i class="fas fa-map-marker-alt"></i></div>
                            <div style="flex:1; min-width:0;">
                                <div style="font-size:0.84rem; font-weight:800;">${esc(addr)}</div>
                                <div style="font-size:0.74rem; color:#64748b;">${esc(hrs)}</div>
                            </div>
                            <a href="https://maps.google.com/?q=${encodeURIComponent(f.mapQuery || addr)}" target="_blank" rel="noopener" class="sp-cta-small" style="background:${esc(theme)};"><i class="fas fa-directions"></i> Rute</a>
                        </div>
                        <div class="sp-map-frame">
                            <iframe loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="${esc(mapSrc(f.mapQuery || addr))}"></iframe>
                        </div>
                    </section>`;
                }
                if (f.type === 'form') {
                    const cleanTarget = String(f.waTarget || '6281234567890').replace(/[^0-9]/g, '');
                    return `
                    <section class="extra-feature-block">
                        <h2 class="sp-sec-heading">${esc(cleanText(f.heading))}</h2>
                        <p style="text-align:center; font-size:0.78rem; color:#64748b; margin-bottom:0.75rem;">${esc(cleanText(f.subtitle, true))}</p>
                        <form class="sp-form-card" onsubmit="sendFormToWa(event, '${esc(cleanTarget)}')">
                            <input type="text" name="nama" class="sp-form-input" placeholder="Nama Lengkap Anda" required>
                            <input type="text" name="kontak" class="sp-form-input" placeholder="Nomor WhatsApp / Email" required>
                            <textarea name="pesan" class="sp-form-input" rows="2" placeholder="Tulis pesan atau detail pesanan..." required></textarea>
                            <button type="submit" class="sp-cta-small" style="background:${esc(theme)}; justify-content:center; padding:0.55rem; width:100%;">
                                <i class="fab fa-whatsapp"></i> ${esc(cleanText(f.btnLabel))}
                            </button>
                        </form>
                    </section>`;
                }
                if (f.type === 'email_contact') {
                    const emailVal = cleanText(f.email);
                    const hoursVal = cleanText(f.hours);
                    return `
                    <section class="extra-feature-block">
                        <h2 class="sp-sec-heading">${esc(cleanText(f.heading))}</h2>
                        <div class="sp-info-grid">
                            <a href="mailto:${esc(emailVal)}" class="sp-info-box" style="text-decoration:none; color:inherit;">
                                <div class="sp-info-icon" style="background:${esc(theme)};"><i class="fas fa-envelope"></i></div>
                                <div style="min-width:0;">
                                    <div style="font-size:0.7rem; font-weight:700; color:#64748b;">Alamat Email</div>
                                    <div style="font-size:0.82rem; font-weight:800; word-break:break-all;">${esc(emailVal)}</div>
                                </div>
                            </a>
                            <div class="sp-info-box">
                                <div class="sp-info-icon" style="background:${esc(theme)};"><i class="fas fa-clock"></i></div>
                                <div style="min-width:0;">
                                    <div style="font-size:0.7rem; font-weight:700; color:#64748b;">Jam Operasional</div>
                                    <div style="font-size:0.82rem; font-weight:800;">${esc(hoursVal)}</div>
                                </div>
                            </div>
                        </div>
                    </section>`;
                }
                if (f.type === 'gallery') {
                    return `
                    <section class="extra-feature-block">
                        <h2 class="sp-sec-heading">${esc(cleanText(f.heading))}</h2>
                        <div class="sp-gallery-grid">
                            ${(f.photos || []).map(url => `<div class="sp-gallery-item"><img src="${esc(url)}" alt="Galeri"></div>`).join('')}
                        </div>
                    </section>`;
                }
                if (f.type === 'highlights') {
                    return `
                    <section class="extra-feature-block">
                        <h2 class="sp-sec-heading">${esc(cleanText(f.heading))}</h2>
                        <div class="sp-info-grid">
                            ${(f.cards || []).map(c => `
                                <div class="sp-info-box">
                                    <div class="sp-info-icon" style="background:${esc(theme)};"><i class="fas fa-check"></i></div>
                                    <div style="min-width:0;">
                                        <div style="font-size:0.86rem; font-weight:800;">${esc(cleanText(c.title))}</div>
                                        <div style="font-size:0.76rem; color:#64748b;">${esc(cleanText(c.desc, true))}</div>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </section>`;
                }
                if (f.type === 'testimonial') {
                    return `
                    <section class="extra-feature-block">
                        <h2 class="sp-sec-heading">${esc(cleanText(f.heading))}</h2>
                        <div class="sp-info-grid">
                            ${(f.reviews || []).map(r => `
                                <div class="sp-info-box" style="flex-direction:column; gap:0.35rem;">
                                    <div style="color:#f59e0b; font-size:0.75rem;"><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i></div>
                                    <div style="font-size:0.78rem; color:#334155; font-style:italic;">"${esc(cleanText(r.quote, true))}"</div>
                                    <div style="font-size:0.75rem; font-weight:800; color:#0f172a;">${esc(cleanText(r.name))} • <span style="font-weight:600; color:#64748b;">${esc(cleanText(r.role))}</span></div>
                                </div>
                            `).join('')}
                        </div>
                    </section>`;
                }
                return '';
            }).join('');

            const tagText = cleanText(p.tag);
            const titleText = cleanText(p.title);
            const descText = cleanText(p.desc, true);
            const secText = cleanText(p.sec);

            return `
            <div class="pv-page site-preview-canvas ${isDesktopPreview ? 'desktop-preview' : ''}" id="page-${esc(p.id)}" style="display:${p.id === currentPageId ? 'flex' : 'none'}; --site-theme:${esc(theme)};">
                ${!isNavHidden ? `
                <nav class="sp-nav">
                    <div class="sp-brand-wrap">
                        <div class="sp-logo-dot" style="background:${esc(theme)};">${esc(brandInitial)}</div>
                        <div class="sp-brand">${esc(brandName)}</div>
                    </div>
                    ${!isNavBtnHidden && navText ? `<a class="sp-cta-small" style="background:${esc(theme)};" href="${esc(navHref)}" ${navTargetAttr}>${esc(navText)}</a>` : ''}
                </nav>` : ''}

                <section class="sp-hero ${esc(p.layout || 'layout-split')}">
                    <div class="sp-hero-text-box">
                        ${tagText ? `<span class="sp-tag" style="color:${p.layout === 'layout-banner' ? '#fff' : esc(theme)};">${esc(tagText)}</span>` : ''}
                        <h1 class="sp-title">${esc(titleText)}</h1>
                        <p class="sp-desc">${esc(descText)}</p>
                        ${!isHeroBtnHidden && heroText ? `<a class="sp-hero-btn" style="background:${esc(theme)};" href="${esc(heroHref)}" ${heroTargetAttr}>${btns.hero?.actionType === 'wa' ? '<i class="fab fa-whatsapp"></i>' : (btns.hero?.actionType === 'url' ? '<i class="fas fa-link"></i>' : '')} <span>${esc(heroText)}</span></a>` : ''}
                    </div>
                    ${p.heroImg && p.layout !== 'layout-minimal' ? `<div class="editable-img-wrap"><img class="sp-hero-img" src="${esc(p.heroImg)}" alt="${esc(titleText)}"></div>` : ''}
                </section>

                ${(secText || (p.items && p.items.length)) ? `
                <section class="sp-section">
                    <h2 class="sp-sec-heading">${esc(secText)}</h2>
                    <div class="sp-cards">${cardsHtml}</div>
                </section>` : ''}

                ${extraFeaturesHtml}

                ${!isContactHidden ? `
                <section id="kontak" class="sp-contact-strip">
                    <div style="font-size:0.86rem; font-weight:800; margin-bottom:0.22rem;">${esc(contactTitle)}</div>
                    <div style="font-size:0.76rem; color:#64748b; margin-bottom:0.6rem;">${esc(contactDesc)}</div>
                    ${!isBottomBtnHidden && bottomText ? `<a class="sp-cta-small" style="background:${esc(theme)};" href="${esc(bottomHref)}" ${bottomTargetAttr}>${btns.bottom?.actionType === 'wa' ? '<i class="fab fa-whatsapp"></i>' : ''} <span>${esc(bottomText)}</span></a>` : ''}
                </section>` : ''}

                <footer class="sp-footer">&copy; 2026 ${esc(brandName)} • Dibuat dengan <a href="https://sitenexs.com" target="_blank" rel="noopener noreferrer">sitenexs.com</a></footer>
            </div>`;
        }).join('');

        const htmlOutput = `<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${esc(seoTitle)}</title>
    <meta name="description" content="${esc(ogDescText)}">
    <meta property="og:type" content="website">
    <meta property="og:title" content="${esc(seoTitle)}">
    <meta property="og:description" content="${esc(ogDescText)}">
    <meta property="og:image" content="${esc(ogMainImage)}">
    <meta property="og:url" content="${esc(canonicalUrl)}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${esc(seoTitle)}">
    <meta name="twitter:description" content="${esc(ogDescText)}">
    <meta name="twitter:image" content="${esc(ogMainImage)}">
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Plus Jakarta Sans', sans-serif; color: #0f172a; background: #e2e8f0; line-height: 1.5; min-height: 100dvh; overflow-x: hidden; display: flex; justify-content: center; }
        .site-preview-canvas { --site-theme: #d97706; color: #0f172a; background: #ffffff; display: flex; flex-direction: column; position: relative; width: 100%; max-width: 430px; min-height: 100dvh; box-shadow: 0 12px 36px rgba(15, 23, 42, 0.14); }
        @media (min-width: 768px) {
            body { background: #eef2f6; padding: 16px; }
            .site-preview-canvas { max-width: 440px; min-height: calc(100dvh - 32px); border-radius: 20px; overflow: hidden; }
            .site-preview-canvas.desktop-preview { max-width: 1040px; border-radius: 14px; box-shadow: 0 18px 48px rgba(15, 23, 42, 0.14); }
        }
        .sp-nav { padding: 0.7rem 0.95rem; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #f1f5f9; background: rgba(255, 255, 255, 0.96); backdrop-filter: blur(8px); position: sticky; top: 0; z-index: 8; gap: 0.5rem; }
        @media (min-width: 768px) { .site-preview-canvas.desktop-preview .sp-nav { padding: 0.85rem 1.8rem; } }
        .sp-brand-wrap { display: flex; align-items: center; gap: 0.45rem; min-width: 0; flex: 1; }
        .sp-logo-dot { width: 26px; height: 26px; border-radius: 7px; background: var(--site-theme); color: #ffffff; font-weight: 800; font-size: 0.76rem; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .sp-brand { font-weight: 800; font-size: 0.88rem; color: #0f172a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        @media (min-width: 768px) { .site-preview-canvas.desktop-preview .sp-brand { font-size: 1rem; } }
        .sp-cta-small { background: var(--site-theme); color: #ffffff; padding: 0.36rem 0.68rem; border-radius: 7px; font-size: 0.7rem; font-weight: 700; white-space: nowrap; flex-shrink: 0; text-decoration: none; display: inline-flex; align-items: center; gap: 0.3rem; cursor: pointer; border: none; font-family: inherit; }
        .editable-img-wrap { position: relative; overflow: hidden; border-radius: 12px; min-width: 0; }
        .sp-hero-text-box { min-width: 0; max-width: 100%; }
        .sp-hero { padding: 1.25rem 0.95rem 1.05rem 0.95rem; background: linear-gradient(180deg, #f8fafc 0%, #ffffff 100%); display: flex; flex-direction: column; gap: 0.85rem; position: relative; }
        @media (min-width: 768px) {
            .site-preview-canvas.desktop-preview .sp-hero { padding: 2.1rem 1.8rem; }
            .site-preview-canvas.desktop-preview .sp-hero.layout-split { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr); gap: 1.8rem; align-items: center; }
        }
        .sp-hero.layout-center { text-align: center; align-items: center; }
        .sp-hero.layout-center .editable-img-wrap { width: 96px; height: 96px; border-radius: 50%; border: 3px solid #ffffff; box-shadow: 0 8px 20px rgba(15, 23, 42, 0.14); order: -1; }
        .sp-hero.layout-center .sp-hero-img { height: 100%; border-radius: 50%; }
        @media (min-width: 768px) { .site-preview-canvas.desktop-preview .sp-hero.layout-center .editable-img-wrap { width: 132px; height: 132px; } }
        .sp-hero.layout-banner { position: relative; padding: 0; background: #0f172a; color: #ffffff; }
        .sp-hero.layout-banner .editable-img-wrap { border-radius: 0; order: -1; width: 100%; }
        .sp-hero.layout-banner .sp-hero-img { height: 175px; border-radius: 0; opacity: 0.52; }
        .sp-hero.layout-banner .sp-hero-text-box { padding: 1.05rem 0.95rem 1.25rem 0.95rem; margin-top: -2.5rem; position: relative; z-index: 2; }
        @media (min-width: 768px) {
            .site-preview-canvas.desktop-preview .sp-hero.layout-banner .sp-hero-img { height: 250px; }
            .site-preview-canvas.desktop-preview .sp-hero.layout-banner .sp-hero-text-box { padding: 1.4rem 1.8rem 1.8rem 1.8rem; margin-top: -3.6rem; }
        }
        .sp-hero.layout-banner .sp-title { color: #ffffff; }
        .sp-hero.layout-banner .sp-desc { color: #e2e8f0; }
        .sp-hero.layout-square { text-align: center; align-items: center; }
        .sp-hero.layout-square .editable-img-wrap { width: 112px; height: 112px; border-radius: 20px; border: 3px solid var(--site-theme); order: -1; }
        .sp-hero.layout-square .sp-hero-img { height: 100%; border-radius: 17px; }
        @media (min-width: 768px) { .site-preview-canvas.desktop-preview .sp-hero.layout-square .editable-img-wrap { width: 144px; height: 144px; } }
        .sp-hero.layout-side-left { flex-direction: row; align-items: center; gap: 0.85rem; }
        .sp-hero.layout-side-left .editable-img-wrap { order: -1; width: 105px; height: 132px; flex-shrink: 0; border-radius: 14px; }
        .sp-hero.layout-side-left .sp-hero-img { height: 100%; }
        @media (min-width: 768px) {
            .site-preview-canvas.desktop-preview .sp-hero.layout-side-left { gap: 1.8rem; }
            .site-preview-canvas.desktop-preview .sp-hero.layout-side-left .editable-img-wrap { width: 280px; height: 245px; }
        }
        .sp-hero.layout-minimal { text-align: center; align-items: center; padding: 1.5rem 1.05rem; }
        .sp-hero.layout-minimal .editable-img-wrap { display: none; }
        .sp-hero.layout-oval { text-align: center; align-items: center; }
        .sp-hero.layout-oval .editable-img-wrap { width: 92px; height: 124px; border-radius: 999px; border: 3px solid var(--site-theme); box-shadow: 0 10px 22px rgba(15, 23, 42, 0.14); order: -1; }
        .sp-hero.layout-oval .sp-hero-img { height: 100%; border-radius: 999px; }
        @media (min-width: 768px) { .site-preview-canvas.desktop-preview .sp-hero.layout-oval .editable-img-wrap { width: 122px; height: 162px; } }
        .sp-hero.layout-cover-avatar { text-align: center; align-items: center; padding-top: 2.9rem; }
        .sp-hero.layout-cover-avatar::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 70px; background: linear-gradient(135deg, var(--site-theme) 0%, #0f172a 100%); opacity: 0.92; z-index: 0; }
        .sp-hero.layout-cover-avatar .editable-img-wrap { width: 88px; height: 88px; border-radius: 50%; border: 3px solid #ffffff; box-shadow: 0 8px 20px rgba(15, 23, 42, 0.18); order: -1; position: relative; z-index: 1; }
        .sp-hero.layout-cover-avatar .sp-hero-img { height: 100%; border-radius: 50%; }
        .sp-hero.layout-cover-avatar .sp-hero-text-box { position: relative; z-index: 1; }
        @media (min-width: 768px) {
            .site-preview-canvas.desktop-preview .sp-hero.layout-cover-avatar { padding-top: 4.2rem; }
            .site-preview-canvas.desktop-preview .sp-hero.layout-cover-avatar::before { height: 104px; }
            .site-preview-canvas.desktop-preview .sp-hero.layout-cover-avatar .editable-img-wrap { width: 124px; height: 124px; }
        }
        .sp-hero.layout-glass-card { margin: 0.75rem; border-radius: 18px; background: linear-gradient(145deg, #f8fafc 0%, #eff6ff 100%); border: 1.5px solid #dbeafe; box-shadow: 0 12px 24px rgba(15, 23, 42, 0.08); text-align: center; align-items: center; padding: 1.15rem 0.9rem; }
        .sp-hero.layout-glass-card .editable-img-wrap { width: 88px; height: 88px; border-radius: 50%; border: 3px solid var(--site-theme); order: -1; }
        .sp-hero.layout-glass-card .sp-hero-img { height: 100%; border-radius: 50%; }
        @media (min-width: 768px) {
            .site-preview-canvas.desktop-preview .sp-hero.layout-glass-card { margin: 1.4rem 1.8rem; padding: 2rem; }
            .site-preview-canvas.desktop-preview .sp-hero.layout-glass-card .editable-img-wrap { width: 124px; height: 124px; }
        }
        .sp-hero.layout-accent-border { border-left: 5px solid var(--site-theme); background: #f8fafc; margin: 0.75rem; border-radius: 0 14px 14px 0; padding: 1.1rem 0.9rem; }
        .sp-hero.layout-accent-border .editable-img-wrap { height: 135px; border-radius: 10px; }
        @media (min-width: 768px) {
            .site-preview-canvas.desktop-preview .sp-hero.layout-accent-border { margin: 1.4rem 1.8rem; padding: 1.8rem; display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr); gap: 1.6rem; align-items: center; }
            .site-preview-canvas.desktop-preview .sp-hero.layout-accent-border .editable-img-wrap { height: 220px; }
        }
        .sp-hero.layout-side-right { flex-direction: row; align-items: center; gap: 0.85rem; }
        .sp-hero.layout-side-right .editable-img-wrap { width: 105px; height: 132px; flex-shrink: 0; border-radius: 14px; }
        .sp-hero.layout-side-right .sp-hero-img { height: 100%; }
        @media (min-width: 768px) {
            .site-preview-canvas.desktop-preview .sp-hero.layout-side-right { gap: 1.8rem; }
            .site-preview-canvas.desktop-preview .sp-hero.layout-side-right .editable-img-wrap { width: 280px; height: 245px; }
        }
        .sp-hero.layout-polaroid { text-align: center; align-items: center; background: #f8fafc; }
        .sp-hero.layout-polaroid .editable-img-wrap { width: 150px; height: 150px; padding: 7px 7px 20px 7px; background: #ffffff; border-radius: 8px; box-shadow: 0 10px 24px rgba(15, 23, 42, 0.16); border: 1px solid #e2e8f0; transform: rotate(-2deg); order: -1; }
        .sp-hero.layout-polaroid .sp-hero-img { height: 100%; border-radius: 4px; }
        @media (min-width: 768px) { .site-preview-canvas.desktop-preview .sp-hero.layout-polaroid .editable-img-wrap { width: 195px; height: 195px; } }
        .sp-tag { display: inline-block; font-size: 0.64rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: var(--site-theme); background: rgba(37, 99, 235, 0.1); padding: 0.22rem 0.6rem; border-radius: 50px; margin-bottom: 0.42rem; overflow-wrap: anywhere; }
        .sp-hero.layout-banner .sp-tag { background: var(--site-theme); color: #ffffff; }
        .sp-title { font-size: 1.18rem; font-weight: 800; line-height: 1.22; margin-bottom: 0.4rem; color: #0f172a; overflow-wrap: anywhere; }
        @media (min-width: 768px) { .site-preview-canvas.desktop-preview .sp-title { font-size: 1.9rem; } }
        .sp-desc { font-size: 0.77rem; color: #475569; margin-bottom: 0.78rem; line-height: 1.48; overflow-wrap: anywhere; white-space: pre-line; }
        @media (min-width: 768px) { .site-preview-canvas.desktop-preview .sp-desc { font-size: 0.9rem; } }
        .sp-hero-btn { display: inline-flex; align-items: center; justify-content: center; gap: 0.45rem; background: var(--site-theme); color: #ffffff; padding: 0.5rem 0.9rem; border-radius: 9px; font-size: 0.76rem; font-weight: 700; text-decoration: none; cursor: pointer; max-width: 100%; overflow-wrap: anywhere; }
        .sp-hero-img { width: 100%; height: 148px; object-fit: cover; display: block; }
        @media (min-width: 768px) { .site-preview-canvas.desktop-preview .sp-hero-img { height: 240px; } }
        .sp-section { padding: 1.25rem 0.95rem; border-top: 1px solid #f1f5f9; }
        @media (min-width: 768px) { .site-preview-canvas.desktop-preview .sp-section { padding: 1.9rem 1.8rem; } }
        .sp-sec-heading { font-size: 0.95rem; font-weight: 800; margin-bottom: 0.75rem; text-align: center; overflow-wrap: anywhere; }
        @media (min-width: 768px) { .site-preview-canvas.desktop-preview .sp-sec-heading { font-size: 1.15rem; } }
        .sp-cards { display: grid; grid-template-columns: minmax(0, 1fr); gap: 0.7rem; }
        @media (min-width: 768px) { .site-preview-canvas.desktop-preview .sp-cards { grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1rem; } }
        .sp-item-card { border: 1px solid #e2e8f0; border-radius: 11px; overflow: hidden; background: #ffffff; display: flex; flex-direction: column; min-width: 0; }
        .sp-item-card .editable-img-wrap { border-radius: 0; }
        .sp-item-img { width: 100%; height: 116px; object-fit: cover; background: #f1f5f9; display: block; }
        @media (min-width: 768px) { .site-preview-canvas.desktop-preview .sp-item-img { height: 150px; } }
        .sp-item-body { padding: 0.7rem; min-width: 0; }
        .sp-item-title { font-size: 0.84rem; font-weight: 800; margin-bottom: 0.14rem; color: #0f172a; overflow-wrap: anywhere; }
        .sp-item-price { font-size: 0.74rem; font-weight: 700; color: var(--site-theme); margin-bottom: 0.24rem; overflow-wrap: anywhere; }
        .sp-item-desc { font-size: 0.74rem; color: #64748b; line-height: 1.4; overflow-wrap: anywhere; white-space: pre-line; }
        .extra-feature-block { padding: 1.2rem 0.95rem; border-top: 1px solid #f1f5f9; background: #ffffff; min-width: 0; }
        @media (min-width: 768px) { .site-preview-canvas.desktop-preview .extra-feature-block { padding: 1.75rem 1.8rem; } }
        .sp-map-frame { width: 100%; height: 165px; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; background: #f1f5f9; margin-top: 0.55rem; }
        @media (min-width: 768px) { .site-preview-canvas.desktop-preview .sp-map-frame { height: 225px; } }
        .sp-map-frame iframe { width: 100%; height: 100%; border: 0; display: block; }
        .sp-form-card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 0.85rem; display: flex; flex-direction: column; gap: 0.55rem; width: 100%; }
        .sp-form-input { width: 100%; min-width: 0; max-width: 100%; padding: 0.5rem 0.7rem; border: 1px solid #cbd5e1; border-radius: 8px; font-family: inherit; font-size: 0.76rem; background: #ffffff; }
        .sp-gallery-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.55rem; }
        @media (min-width: 768px) { .site-preview-canvas.desktop-preview .sp-gallery-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0.8rem; } }
        .sp-gallery-item { border-radius: 10px; overflow: hidden; border: 1px solid #e2e8f0; min-width: 0; }
        .sp-gallery-item img { width: 100%; height: 108px; object-fit: cover; display: block; }
        @media (min-width: 768px) { .site-preview-canvas.desktop-preview .sp-gallery-item img { height: 148px; } }
        .sp-info-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 0.6rem; }
        @media (min-width: 768px) { .site-preview-canvas.desktop-preview .sp-info-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.85rem; } }
        .sp-info-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 11px; padding: 0.72rem; display: flex; align-items: flex-start; gap: 0.6rem; min-width: 0; }
        .sp-info-icon { width: 32px; height: 32px; border-radius: 8px; background: var(--site-theme); color: #ffffff; display: flex; align-items: center; justify-content: center; font-size: 0.8rem; flex-shrink: 0; }
        .sp-contact-strip { margin: 0.6rem 0.95rem 1rem 0.95rem; padding: 1.05rem 0.85rem; border-radius: 11px; background: #f8fafc; border: 1px solid #e2e8f0; text-align: center; }
        @media (min-width: 768px) { .site-preview-canvas.desktop-preview .sp-contact-strip { margin: 1.15rem 1.8rem 1.6rem 1.8rem; padding: 1.5rem; } }
        .sp-footer { background: #0f172a; color: #94a3b8; text-align: center; padding: 0.95rem; font-size: 0.68rem; margin-top: auto; width: 100%; overflow-wrap: anywhere; }
        .sp-footer a { color: #ffffff; font-weight: 700; text-decoration: underline; }
    </style>
</head>
<body>
    ${pagesHtml || '<div style="padding:2rem;text-align:center;">Tidak ada halaman untuk ditampilkan.</div>'}
    <script>
        function showPreviewPage(id) {
            document.querySelectorAll('.pv-page').forEach(p => p.style.display = p.id === 'page-' + id ? 'flex' : 'none');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        function sendFormToWa(e, waNum) {
            e.preventDefault();
            const fd = new FormData(e.target);
            const text = encodeURIComponent('Halo, saya ' + fd.get('nama') + ' (' + fd.get('kontak') + ').\\n\\n' + fd.get('pesan'));
            window.open('https://wa.me/' + waNum + '?text=' + text, '_blank', 'noopener');
        }
    <\/script>
</body>
</html>`;

        const previewWin = window.open('', '_blank');
        if (!previewWin) {
            alert('Tab pratinjau diblokir browser. Izinkan pop-up untuk situs ini lalu coba lagi.');
            return;
        }

        try {
            previewWin.document.open();
            previewWin.document.write(htmlOutput);
            previewWin.document.close();
        } catch (_) {
            const blob = new Blob([htmlOutput], { type: 'text/html;charset=utf-8' });
            const blobUrl = URL.createObjectURL(blob);
            previewWin.location.href = blobUrl;
            setTimeout(() => URL.revokeObjectURL(blobUrl), 15000);
        }
    };
})(window, document);

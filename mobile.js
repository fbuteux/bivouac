// ======================== MOBILE VIEW ========================
// Activé uniquement sur écrans ≤ 768px
// Vue jour par jour : semaine sélectionnable, onglets Lun→Dim, bouton + flottant

const MOBILE_BREAKPOINT = 768;
let mobileWeekIdx = 0;   // index 0-based de la semaine affichée
let mobileDayIdx  = 0;   // index 0-based du jour affiché (0=Lun … 6=Dim)
let isMobileView  = false;

// ── INIT ──────────────────────────────────────────────────────────────────────
function initMobileView() {
    if (window.innerWidth > MOBILE_BREAKPOINT) return;
    isMobileView = true;

    // Masquer vue desktop
    document.getElementById('main-content').style.display = 'none';
    document.getElementById('toggle-btn').style.display = 'none';
    if (document.getElementById('sidebar')) document.getElementById('sidebar').style.display = 'none';

    // Créer la vue mobile si elle n'existe pas encore
    if (!document.getElementById('mobile-view')) {
        buildMobileShell();
    }
    document.getElementById('mobile-view').style.display = 'flex';
    // Start on the first day of the ordered week
    mobileDayIdx = getMobileDayOrder()[0];
    renderMobileView();
}

function destroyMobileView() {
    isMobileView = false;
    const mv = document.getElementById('mobile-view');
    if (mv) mv.style.display = 'none';
    document.getElementById('main-content').style.display = '';
    const tb = document.getElementById('toggle-btn');
    if (tb) tb.style.display = '';
    const sb = document.getElementById('sidebar');
    if (sb) sb.style.display = '';
}

// ── SHELL HTML (avec boutons supprimer semaine et vue client) ─────────────────
function buildMobileShell() {
    const shell = document.createElement('div');
    shell.id = 'mobile-view';
    shell.style.cssText = `
        display:flex; flex-direction:column;
        position:fixed; inset:0; top:var(--nav-height);
        background:var(--bg); z-index:50; overflow:hidden;
    `;
    shell.innerHTML = `
        <!-- Week selector bar -->
        <div id="mob-week-bar" style="
            display:flex; align-items:center;
            padding:8px 14px; background:var(--card);
            border-bottom:0.5px solid var(--divider-2); flex-shrink:0; gap:8px;
        ">
            <button id="mob-week-prev" onclick="mobileWeekNav(-1)" style="
                background:none;border:none;color:var(--accent);font-size:24px;
                cursor:pointer;padding:0 2px;line-height:1;flex-shrink:0;
                -webkit-tap-highlight-color:transparent;
            ">‹</button>
            <div id="mob-week-label" style="
                font-size:13px;font-weight:700;color:var(--text);text-align:center;flex:1;
                line-height:1.3;padding:4px 0;
                -webkit-user-select:none;user-select:none;-webkit-touch-callout:none;
                -webkit-tap-highlight-color:transparent;
            "></div>
            <button id="mob-week-next" onclick="mobileWeekNav(1)" style="
                background:none;border:none;color:var(--accent);font-size:24px;
                cursor:pointer;padding:0 2px;line-height:1;flex-shrink:0;
                -webkit-tap-highlight-color:transparent;
            ">›</button>
            <!-- Supprimer semaine -->
            <button onclick="mobileDeleteWeek()" id="mob-del-week" style="
                background:var(--card-2);border:0.5px solid var(--divider-2);color:var(--text-dim);
                width:32px;height:32px;border-radius:var(--radius-sm);
                cursor:pointer;flex-shrink:0;
                display:flex;align-items:center;justify-content:center;
                font-size:18px;font-weight:300;
                -webkit-tap-highlight-color:transparent;
            " title="Supprimer cette semaine">−</button>
            <!-- Ajouter semaine -->
            <button onclick="mobileAddWeek()" style="
                background:var(--card-2);border:0.5px solid var(--divider-2);color:var(--text-2);
                width:32px;height:32px;border-radius:var(--radius-sm);
                cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0;
                font-size:20px;font-weight:300;
                -webkit-tap-highlight-color:transparent;
            " title="Ajouter une semaine">+</button>
            <!-- Menu déroulant (⋯) -->
            <div style="position:relative;flex-shrink:0;">
                <button id="mob-menu-btn" onclick="toggleMobMenu(event)" style="
                    background:var(--card-2);border:0.5px solid var(--divider-2);
                    color:var(--text-2);border-radius:var(--radius-sm);
                    cursor:pointer;padding:0;width:32px;height:32px;
                    display:flex;align-items:center;justify-content:center;
                    font-size:20px;font-weight:700;letter-spacing:1px;
                    -webkit-tap-highlight-color:transparent;
                " title="Menu">⋯</button>
                <div id="mob-menu-dropdown" style="
                    display:none;position:absolute;right:0;top:38px;
                    background:#22251F;border:1px solid #5C5F55;border-radius:12px;
                    padding:6px 0;min-width:200px;box-shadow:0 8px 30px rgba(0,0,0,0.6);
                    font-size:13px;z-index:9999;
                ">
                    <button onclick="mobMenuAction('date')" style="
                        display:flex;align-items:center;gap:10px;width:100%;background:none;
                        border:none;color:var(--text);padding:12px 16px;cursor:pointer;
                        font-size:13px;font-family:inherit;text-align:left;
                        -webkit-tap-highlight-color:transparent;
                    "><span>Date de début</span></button>
                    <button onclick="mobMenuAction('client')" style="
                        display:flex;align-items:center;gap:10px;width:100%;background:none;
                        border:none;color:var(--text);padding:12px 16px;cursor:pointer;
                        font-size:13px;font-family:inherit;text-align:left;
                        -webkit-tap-highlight-color:transparent;
                    "><span>Vue client</span></button>
                    <div style="height:0.5px;background:var(--divider-2);margin:4px 0;"></div>
                    <button onclick="mobMenuAction('new')" style="
                        display:flex;align-items:center;gap:10px;width:100%;background:none;
                        border:none;color:var(--red,#ff3b30);padding:12px 16px;cursor:pointer;
                        font-size:13px;font-family:inherit;text-align:left;
                        -webkit-tap-highlight-color:transparent;
                    ">✦ <span>Nouveau programme</span></button>
                </div>
            </div>
        </div>
        <!-- Date picker inline (caché par défaut) -->
        <div id="mob-date-bar" style="
            display:none; align-items:center; gap:10px;
            padding:8px 14px; background:var(--card-2);
            border-bottom:0.5px solid var(--divider-2); flex-shrink:0;
        ">
            <span style="font-size:12px;color:var(--text-dim);flex-shrink:0;">📅 Date de début :</span>
            <input id="mob-start-date" type="date" oninput="onMobStartDateChange(this.value)" style="
                flex:1;background:var(--card);border:0.5px solid var(--divider-2);
                color:var(--text);border-radius:8px;padding:6px 10px;
                font-size:13px;font-family:inherit;outline:none;
            ">
            <button onclick="document.getElementById('mob-date-bar').style.display='none'" style="
                background:none;border:none;color:var(--text-dim);font-size:20px;cursor:pointer;
                padding:0 2px;line-height:1;-webkit-tap-highlight-color:transparent;
            ">×</button>
        </div>

        <!-- Day tabs -->
        <div id="mob-day-tabs" style="
            display:flex; overflow-x:auto; background:var(--card);
            border-bottom:0.5px solid var(--divider-2); flex-shrink:0;
            scrollbar-width:none; -webkit-overflow-scrolling:touch;
        ">
        </div>

        <!-- Day content -->
        <div id="mob-day-content" style="
            flex:1; overflow-y:auto; padding:12px 14px 90px;
            overflow-x:hidden; will-change:transform;
        "></div>

        <!-- FAB -->
        <button id="mob-fab" onclick="openMobileSearch()" style="
            position:fixed; bottom:20px; right:16px; z-index:200;
            width:52px; height:52px; border-radius:50%;
            background:var(--accent-fill); border:none; color:white;
            font-size:26px; cursor:pointer;
            box-shadow:0 4px 20px rgba(142,166,240,0.45);
            display:flex; align-items:center; justify-content:center;
            -webkit-tap-highlight-color:transparent;
        ">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        </button>
    `;
    document.body.appendChild(shell);
    // Appui long sur « Semaine N » → menu de la semaine
    _attachWeekGesture(document.getElementById('mob-week-label'));
    // Swiper installé une seule fois sur le conteneur fixe
    setTimeout(_initDaySwiper, 0);
}

// ── RENDER ────────────────────────────────────────────────────────────────────
function renderMobileView() {
    if (!isMobileView) return;
    const totalWeeks = tbody.rows.length;
    mobileWeekIdx = Math.max(0, Math.min(mobileWeekIdx, totalWeeks - 1));
    mobileDayIdx  = Math.max(0, Math.min(mobileDayIdx, 6));

    renderMobileWeekBar(totalWeeks);
    renderMobileDayTabs();
    renderMobileDayContent();
}

function renderMobileWeekBar(totalWeeks) {
    const row   = tbody.rows[mobileWeekIdx];
    const wc    = row ? row.cells[0] : null;
    const isDl  = wc ? wc.getAttribute('data-deload') === 'true' : false;
    const label = document.getElementById('mob-week-label');
    const startLabel = getWeekStartLabel(mobileWeekIdx);
    label.innerHTML = `Semaine ${mobileWeekIdx + 1}${isDl ? ' <span style="font-size:10px;color:var(--accent);background:rgba(142,166,240,0.15);border-radius:6px;padding:2px 6px;font-weight:600;">Deload</span>' : ''}${startLabel ? `<div style="font-size:10px;color:var(--text-dim);font-weight:500;margin-top:1px;">${startLabel}</div>` : ''}`;

    document.getElementById('mob-week-prev').style.opacity = mobileWeekIdx === 0 ? '0.3' : '1';
    document.getElementById('mob-week-next').style.opacity = mobileWeekIdx >= totalWeeks - 1 ? '0.3' : '1';
    
    // Désactiver bouton supprimer s'il n'y a qu'une semaine
    const delBtn = document.getElementById('mob-del-week');
    if (delBtn) delBtn.style.opacity = totalWeeks <= 1 ? '0.3' : '1';
}

function renderMobileDayTabs() {
    const tabsEl = document.getElementById('mob-day-tabs');
    tabsEl.innerHTML = '';
    const row = tbody.rows[mobileWeekIdx];
    const dayOrder = getMobileDayOrder(); // [realIdx0, realIdx1, …]
    const shortDays = ['Lu','Ma','Me','Je','Ve','Sa','Di'];

    dayOrder.forEach((realDayIdx, tabPos) => {
        const cell = row ? row.cells[realDayIdx + 1] : null;
        const count = cell ? cell.querySelectorAll('.placed-exo').length : 0;
        const btn = document.createElement('button');
        const isActive = realDayIdx === mobileDayIdx;
        btn.style.cssText = `
            flex:1; min-width:40px; padding:10px 4px 8px;
            background:none; border:none;
            border-bottom:2px solid ${isActive ? 'var(--accent)' : 'transparent'};
            color:${isActive ? 'var(--text)' : 'var(--text-dim)'};
            font-size:12px; font-weight:${isActive ? '700' : '500'};
            cursor:pointer; font-family:inherit;
            white-space:nowrap; transition:color .12s, border-color .12s;
            -webkit-tap-highlight-color:transparent;
        `;
        btn.innerHTML = shortDays[realDayIdx] + (count > 0
            ? '<span style="display:block;margin:3px auto 0;width:4px;height:4px;border-radius:50%;background:' + (isActive ? 'var(--accent)' : 'var(--text-faint)') + ';"></span>'
            : '<span style="display:block;height:7px;"></span>');
        btn.onclick = () => { mobileDayIdx = realDayIdx; renderMobileView(); };
        tabsEl.appendChild(btn);
    });
}

// Items de 1er niveau d'une cellule (exercices ET circuits), dans l'ordre.
function _mobTopItems(cell) {
    return Array.from(cell.children).filter(ch => ch.classList.contains('placed-exo') || ch.classList.contains('circuit-box'));
}

function renderMobileDayContent() {
    const content = document.getElementById('mob-day-content');
    content.innerHTML = '';
    const row = tbody.rows[mobileWeekIdx];
    if (!row) return;
    const cell = row.cells[mobileDayIdx + 1];
    if (!cell) return;

    const items = _mobTopItems(cell);

    if (items.length === 0) {
        content.innerHTML = `
            <div style="
                display:flex;flex-direction:column;align-items:center;justify-content:center;
                min-height:200px;color:var(--text-faint);text-align:center;gap:10px;padding:40px 24px;
            ">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="opacity:.5;"><rect x="3" y="3" width="18" height="18" rx="3"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>
                <div style="font-size:14px;font-weight:500;color:var(--text-dim);">Repos ou journée libre</div>
                <div style="font-size:12px;color:var(--text-faint);">Appuie sur + pour ajouter des exercices</div>
                <div style="font-size:11px;color:var(--text-faint);opacity:.7;">ou appui long pour coller une journée / créer un circuit</div>
            </div>`;
        // Appui long 0,4 s sur une journée vide → menu (coller, créer un circuit)
        _attachEmptyDayGesture(content.firstElementChild, cell);
        return;
    }

    items.forEach(srcEl => {
        if (srcEl.classList.contains('circuit-box')) content.appendChild(_buildMobileBoxCard(srcEl, cell));
        else content.appendChild(_buildMobileExoCard(srcEl, cell));
    });
}

// Résumé court d'un exercice placé (sous le nom de la carte).
function _mobSummary(srcEl) {
    let summary = '';
    try {
        if (srcEl.dataset.cardType === 'muscu' && srcEl.dataset.setsData) {
            const sets = JSON.parse(srcEl.dataset.setsData);
            const u = srcEl.dataset.unit === 'sec' ? 's' : '';
            if (sets.length) {
                const sr = sets.every(s => s.reps === sets[0].reps);
                const sk = sets.every(s => s.weight === sets[0].weight);
                if (sr && sk && sets[0].weight > 0) summary = `${sets.length}×${sets[0].reps}${u} · ${sets[0].weight}kg`;
                else if (sr) summary = `${sets.length}×${sets[0].reps}${u}`;
                else summary = `${sets.length} série${sets.length > 1 ? 's' : ''}`;
            }
        } else if (srcEl.dataset.cardType === 'run' && srcEl.dataset.runData) {
            const d = JSON.parse(srcEl.dataset.runData);
            if (d.type === 'course') summary = `${fmtDuration(d.duration)} · ${fmtPace(d.paceMin, d.paceSec)}`;
            else summary = `${d.blocs}× @ ${fmtPace(d.effortPaceMin, d.effortPaceSec)}`;
        } else if (srcEl.dataset.cardType === 'hyrox' && srcEl.dataset.hyroxData) {
            const d = JSON.parse(srcEl.dataset.hyroxData);
            summary = d.distance ? `${d.distance}m` : (d.reps ? `${d.reps} reps` : '');
            if (d.weight) summary += (summary ? ' · ' : '') + `${d.weight}kg`;
        } else if (srcEl.dataset.cardType === 'cardio' && srcEl.dataset.cardioData) {
            const d = JSON.parse(srcEl.dataset.cardioData);
            if (d.duration) summary = `${d.duration}min`;
            if (d.distance) summary += (summary ? ' · ' : '') + `${d.distance}m`;
            if (d.reps) summary += (summary ? ' · ' : '') + `${d.reps} reps`;
        }
    } catch(e) {}
    return summary;
}

const MOB_MODE_BADGES = { force:'FORCE', pyramide:'PYRA', progressif:'PROG', degressif:'DEG' };

// Carte d'un exercice (au 1er niveau OU à l'intérieur d'un circuit).
function _buildMobileExoCard(srcEl, cell) {
    const card = document.createElement('div');
    card.className = 'mob-exo-card';
    card.style.cssText = `
        display:flex; align-items:center; gap:12px;
        background:${srcEl.style.backgroundColor};
        border-radius:12px; padding:14px 14px; margin-bottom:8px;
        cursor:pointer; -webkit-tap-highlight-color:rgba(255,255,255,0.04);
    `;
    const badgeLabel = MOB_MODE_BADGES[srcEl.dataset.trainingMode] || '';
    card.innerHTML = `
        <span style="width:10px;height:10px;border-radius:50%;flex-shrink:0;background:${srcEl.dataset.color || 'var(--text-dim)'};"></span>
        <div style="flex:1;min-width:0;">
            <div style="font-size:14px;font-weight:600;display:flex;align-items:center;gap:6px;color:var(--text);">
                ${srcEl.dataset.name || ''}
                ${badgeLabel ? `<span style="font-size:9px;background:rgba(255,255,255,0.08);color:var(--text-dim);padding:2px 5px;border-radius:4px;font-weight:600;letter-spacing:.3px;">${badgeLabel}</span>` : ''}
            </div>
            <div style="font-size:12px;color:var(--text-dim);margin-top:3px;font-weight:400;">${_mobSummary(srcEl)}</div>
        </div>
        <button class="mob-card-del" style="
            background:none;border:none;color:var(--text-faint);
            font-size:20px;cursor:pointer;padding:6px;flex-shrink:0;line-height:1;
            -webkit-tap-highlight-color:transparent;
        ">×</button>
    `;
    card._srcEl = srcEl;
    card.addEventListener('click', e => {
        e.stopPropagation();
        // Un geste (drag / menu) vient d'avoir lieu → on annule le clic.
        if (card._suppressClick) { card._suppressClick = false; e.preventDefault(); return; }
        if (e.target.classList.contains('mob-card-del')) {
            srcEl.remove();
            renderMobileView();
            syncClientProgram();
            return;
        }
        if (srcEl.dataset.cardType === 'muscu') openEditModal(srcEl);
        else if (srcEl.dataset.cardType === 'run') openRunModal(srcEl);
        else if (srcEl.dataset.cardType === 'hyrox') openHyroxModal(srcEl);
        else if (srcEl.dataset.cardType === 'cardio') openCardioModal(srcEl);
    });
    _attachMobileCardGestures(card, srcEl, cell, card);
    return card;
}

// Carte d'un circuit : entête éditable (nom, tours, repos), ses exercices,
// bouton d'ajout. Les modifs sont écrites dans la box du tableau (source unique).
function _buildMobileBoxCard(box, cell) {
    const drop = box.querySelector('.box-drop');
    const wrap = document.createElement('div');
    wrap.className = 'mob-box';
    wrap._srcEl = box;
    wrap.innerHTML = `
        <div class="mob-box-head">
            <span class="mob-box-grip" title="Déplacer le circuit">⠿</span>
            <input class="mob-box-name" maxlength="40" placeholder="Circuit">
            <label class="mob-box-param">×<input class="mob-box-rounds" inputmode="numeric"></label>
            <label class="mob-box-param"><input class="mob-box-rest" inputmode="numeric">s</label>
            <button class="mob-box-del" title="Supprimer le circuit">×</button>
        </div>
        <div class="mob-box-body">
            <div class="mob-box-list"></div>
            <button class="mob-box-add">+ Ajouter au circuit</button>
        </div>`;
    const nameIn = wrap.querySelector('.mob-box-name');
    const roundsIn = wrap.querySelector('.mob-box-rounds');
    const restIn = wrap.querySelector('.mob-box-rest');
    nameIn.value = box.dataset.boxName || 'Circuit';
    roundsIn.value = box.dataset.rounds || 1;
    restIn.value = box.dataset.restSec || 0;
    // Recopie dans la box du tableau (dataset + champs desktop) puis synchro.
    const bind = (input, key, deskSel, parse) => input.addEventListener('input', () => {
        const v = parse(input.value);
        box.dataset[key] = v;
        const d = box.querySelector(deskSel); if (d) d.value = v;
        syncClientProgram();
    });
    bind(nameIn, 'boxName', '.box-name', v => v);
    bind(roundsIn, 'rounds', '.box-rounds', v => parseInt(v) || 1);
    bind(restIn, 'restSec', '.box-rest', v => parseInt(v) || 0);
    wrap.querySelector('.mob-box-del').addEventListener('click', e => {
        e.stopPropagation();
        const n = drop ? drop.querySelectorAll(':scope > .placed-exo').length : 0;
        if (n && !confirm(`Supprimer le circuit et ses ${n} exercice${n > 1 ? 's' : ''} ?`)) return;
        box.remove(); renderMobileView(); syncClientProgram();
    });
    wrap.querySelector('.mob-box-add').addEventListener('click', e => { e.stopPropagation(); if (drop) openMobileSearch(drop); });

    const list = wrap.querySelector('.mob-box-list');
    const exos = drop ? Array.from(drop.querySelectorAll(':scope > .placed-exo')) : [];
    if (!exos.length) list.innerHTML = '<div class="mob-box-empty">Circuit vide</div>';
    exos.forEach(el => list.appendChild(_buildMobileExoCard(el, cell)));

    // Déplacement du circuit entier : poignée ⠿ uniquement (les champs restent éditables).
    _attachMobileCardGestures(wrap, box, cell, wrap.querySelector('.mob-box-grip'));
    return wrap;
}

// ── SWIPE JOURS ───────────────────────────────────────────────────────────────
// Swipe horizontal fiable : bloque le scroll vertical pendant le geste horizontal
// ── Swipe horizontal fiable avec animation slide CSS ─────────────────────────
// Le contenu est dans mob-day-content ; on installe le listener sur le parent
// (mob-swipe-wrapper) pour ne pas re-attacher à chaque renderMobileDayContent
function _initDaySwiper() {
    const wrapper = document.getElementById('mob-day-content');
    if (!wrapper || wrapper._swiperReady) return;
    wrapper._swiperReady = true;

    let sx = 0, sy = 0, active = false, horizontal = null;

    wrapper.addEventListener('touchstart', e => {
        if (e.touches.length !== 1) return;
        sx = e.touches[0].clientX;
        sy = e.touches[0].clientY;
        active = true;
        horizontal = null;
    }, { passive: true });

    wrapper.addEventListener('touchmove', e => {
        if (!active || e.touches.length !== 1) return;
        const dx = e.touches[0].clientX - sx;
        const dy = e.touches[0].clientY - sy;
        if (horizontal === null) {
            if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return; // pas encore déterminé
            horizontal = Math.abs(dx) >= Math.abs(dy);
        }
        if (horizontal) e.preventDefault();
    }, { passive: false });

    wrapper.addEventListener('touchend', e => {
        if (!active) return;
        active = false;
        if (!horizontal) return;
        const dx = e.changedTouches[0].clientX - sx;
        const dy = e.changedTouches[0].clientY - sy;
        if (Math.abs(dx) < 44 || Math.abs(dy) > Math.abs(dx) * 0.7) return;
        const dir = dx < 0 ? 1 : -1;
        // Navigate within ordered days
        const dayOrder = getMobileDayOrder();
        const curTabPos = dayOrder.indexOf(mobileDayIdx);
        const nextTabPos = curTabPos + dir;
        if (nextTabPos < 0 || nextTabPos > 6) return;
        const nextRealIdx = dayOrder[nextTabPos];
        // Animation slide
        const w = wrapper.offsetWidth;
        wrapper.style.transition = 'none';
        wrapper.style.transform = 'translateX(0)';
        requestAnimationFrame(() => {
            wrapper.style.transition = 'transform .22s cubic-bezier(0.25,0.46,0.45,0.94)';
            wrapper.style.transform = 'translateX(' + (dir < 0 ? w : -w) + 'px)';
            setTimeout(() => {
                mobileDayIdx = nextRealIdx;
                wrapper.style.transition = 'none';
                wrapper.style.transform = 'translateX(' + (dir < 0 ? -w : w) + 'px)';
                renderMobileDayTabs();
                renderMobileDayContent();
                requestAnimationFrame(() => {
                    wrapper.style.transition = 'transform .22s cubic-bezier(0.25,0.46,0.45,0.94)';
                    wrapper.style.transform = 'translateX(0)';
                });
            }, 180);
        });
    }, { passive: true });
}


// ── GESTES TACTILES SUR UNE CARTE (déplacer / menu journée) ──────────────────
//  Appui 0,1 s  → l'exercice se soulève, on le glisse pour le réordonner.
//  Appui 0,4 s (immobile) → menu Copier / Coller / Vider la journée.
function _getMobileAfterCard(cont, y, dragCard) {
    const els = [...cont.children].filter(c => c !== dragCard && c._srcEl);
    let closest = null, off = -Infinity;
    els.forEach(c => { const b = c.getBoundingClientRect(); const o = y - b.top - b.height/2; if (o < 0 && o > off) { off = o; closest = c; } });
    return closest; // null => insérer en fin
}
// card   : élément visuel qui se soulève (carte exo OU carte circuit)
// srcEl  : élément du tableau correspondant (.placed-exo OU .circuit-box)
// cell   : cellule du jour (pour le menu)
// handle : zone qui reçoit le geste (la carte, ou la poignée ⠿ d'un circuit)
// Le réordonnancement reste dans le même conteneur (jour, ou intérieur du circuit).
function _attachMobileCardGestures(card, srcEl, cell, handle) {
    handle = handle || card;
    let t05 = null, t15 = null, startX = 0, startY = 0, mode = null, line = null;
    const lift   = () => { card.style.transition = 'transform .12s, box-shadow .12s, opacity .12s'; card.style.transform = 'scale(0.98)'; card.style.opacity = '0.6'; card.style.boxShadow = '0 8px 24px rgba(0,0,0,0.5)'; if (navigator.vibrate) navigator.vibrate(15); };
    const unlift = () => { card.style.transform = ''; card.style.opacity = ''; card.style.boxShadow = ''; };
    const clearTimers = () => { clearTimeout(t05); clearTimeout(t15); };
    const dropLine = () => { const d = document.createElement('div'); d.className = 'mob-drop-line'; d.style.cssText = 'height:3px;background:var(--accent);border-radius:2px;margin:3px 2px;box-shadow:0 0 6px var(--accent);'; return d; };

    handle.addEventListener('touchstart', e => {
        if (e.touches.length !== 1) return;
        e.stopPropagation(); // une carte dans un circuit ne déclenche pas le circuit
        startX = e.touches[0].clientX; startY = e.touches[0].clientY; mode = null;
        t05 = setTimeout(() => { if (mode === null) { mode = 'armed'; lift(); } }, 100);
        t15 = setTimeout(() => { if (mode === 'armed') { mode = 'menu'; unlift(); card._suppressClick = true; _showMobileDayMenu(cell); } }, 400);
    }, { passive: true });

    handle.addEventListener('touchmove', e => {
        if (e.touches.length !== 1) return;
        const x = e.touches[0].clientX, y = e.touches[0].clientY;
        const dx = x - startX, dy = y - startY;
        if (mode === null) {
            if (Math.abs(dx) > 8 || Math.abs(dy) > 8) clearTimers(); // scroll/swipe : pas un appui long
            return;
        }
        if (mode === 'armed') {
            if (Math.abs(dy) > 6 || Math.abs(dx) > 6) { mode = 'dragging'; clearTimeout(t15); card._suppressClick = true; }
            else return;
        }
        if (mode === 'dragging') {
            e.preventDefault(); // bloque le scroll pendant le déplacement
            const cont = card.parentNode;
            const after = _getMobileAfterCard(cont, y, card);
            if (!line) line = dropLine();
            if (after == null) cont.appendChild(line);
            else cont.insertBefore(line, after);
        }
    }, { passive: false });

    handle.addEventListener('touchend', () => {
        clearTimers();
        if (mode === 'dragging') {
            let afterCard = null;
            if (line) { afterCard = line.nextElementSibling; while (afterCard && !afterCard._srcEl) afterCard = afterCard.nextElementSibling; line.remove(); line = null; }
            unlift();
            const parent = srcEl.parentElement; // cellule OU .box-drop du circuit
            const targetSrc = (afterCard && afterCard !== card) ? afterCard._srcEl : null;
            if (parent) {
                if (targetSrc && targetSrc.parentElement === parent) parent.insertBefore(srcEl, targetSrc);
                else parent.appendChild(srcEl);
            }
            card._suppressClick = true;
            renderMobileView();
            syncClientProgram();
        } else if (mode === 'armed') {
            unlift();
        }
        mode = null;
    }, { passive: true });

    handle.addEventListener('touchcancel', () => { clearTimers(); if (line) { line.remove(); line = null; } unlift(); mode = null; }, { passive: true });
}

// Appui long 0,4 s sur une journée VIDE → menu (pour coller). Pas de drag possible.
function _attachEmptyDayGesture(el, cell) {
    if (!el) return;
    let timer = null, sx = 0, sy = 0;
    const clear = () => clearTimeout(timer);
    el.addEventListener('touchstart', e => {
        if (e.touches.length !== 1) return;
        sx = e.touches[0].clientX; sy = e.touches[0].clientY;
        timer = setTimeout(() => { if (navigator.vibrate) navigator.vibrate(15); _showMobileDayMenu(cell); }, 400);
    }, { passive: true });
    el.addEventListener('touchmove', e => {
        const dx = e.touches[0].clientX - sx, dy = e.touches[0].clientY - sy;
        if (Math.abs(dx) > 8 || Math.abs(dy) > 8) clear(); // scroll/swipe : on annule
    }, { passive: true });
    el.addEventListener('touchend', clear, { passive: true });
    el.addEventListener('touchcancel', clear, { passive: true });
}

// ── MENU JOURNÉE MOBILE (action sheet) ───────────────────────────────────────
function _closeMobileDayMenu() { const m = document.getElementById('mob-day-menu'); if (m) m.remove(); }
function _showMobileDayMenu(cell) {
    _closeMobileDayMenu();
    const count = _mobTopItems(cell).length;
    const hasClip = !!dayClipboard;
    const overlay = document.createElement('div');
    overlay.id = 'mob-day-menu';
    overlay.style.cssText = 'position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,0.5);display:flex;align-items:flex-end;animation:none;';
    const sheet = document.createElement('div');
    sheet.style.cssText = 'width:100%;background:#17191A;border-radius:18px 18px 0 0;padding:6px 0 calc(env(safe-area-inset-bottom,12px) + 6px);box-shadow:0 -8px 30px rgba(0,0,0,0.5);';
    const title = document.createElement('div');
    title.textContent = 'Journée';
    title.style.cssText = 'text-align:center;font-size:12px;color:var(--text-dim);padding:12px;font-weight:600;text-transform:uppercase;letter-spacing:.5px;';
    sheet.appendChild(title);
    const mk = (label, color, fn, disabled) => {
        const b = document.createElement('button');
        b.textContent = label;
        b.style.cssText = `display:block;width:100%;background:none;border:none;border-top:0.5px solid #22251F;color:${disabled ? '#555' : color};font-size:16px;padding:17px;font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;`;
        if (!disabled) b.onclick = () => { fn(); _closeMobileDayMenu(); };
        sheet.appendChild(b);
    };
    mk('🔁  Créer un circuit', 'var(--text)', () => { createBox(cell, {}); renderMobileView(); syncClientProgram(); }, false);
    mk('📋  Copier la journée', 'var(--text)', () => copyDay(cell), count === 0);
    mk('📌  Coller ici' + (hasClip ? ` (${dayClipboard.length})` : ''), 'var(--green)', () => { pasteDay(cell); renderMobileView(); }, !hasClip);
    if (boxClipboard) mk('🔁  Coller le circuit · ' + (boxClipboard.name || ''), 'var(--green)', () => { pasteBox(cell); renderMobileView(); }, false);
    mk('🗑  Vider la journée', 'var(--red)', () => { clearDay(cell); renderMobileView(); }, count === 0);
    mk('Annuler', 'var(--text-dim)', () => {}, false);
    overlay.appendChild(sheet);
    overlay.addEventListener('click', e => { if (e.target === overlay) _closeMobileDayMenu(); });
    document.body.appendChild(overlay);
}

// ── MENU SEMAINE MOBILE (appui long sur le libellé de la semaine) ────────────
function _attachWeekGesture(el) {
    if (!el) return;
    let timer = null, sx = 0, sy = 0;
    const clear = () => clearTimeout(timer);
    el.addEventListener('touchstart', e => {
        if (e.touches.length !== 1) return;
        sx = e.touches[0].clientX; sy = e.touches[0].clientY;
        timer = setTimeout(() => { if (navigator.vibrate) navigator.vibrate(15); _showMobileWeekMenu(); }, 400);
    }, { passive: true });
    el.addEventListener('touchmove', e => {
        const dx = e.touches[0].clientX - sx, dy = e.touches[0].clientY - sy;
        if (Math.abs(dx) > 8 || Math.abs(dy) > 8) clear();
    }, { passive: true });
    el.addEventListener('touchend', clear, { passive: true });
    el.addEventListener('touchcancel', clear, { passive: true });
    el.addEventListener('contextmenu', e => e.preventDefault());
}
function _showMobileWeekMenu() {
    _closeMobileDayMenu();
    const row = tbody.rows[mobileWeekIdx];
    if (!row) return;
    const total = tbody.rows.length;
    const hasItems = !!row.querySelector('.placed-exo, .circuit-box');
    const hasClip = !!weekClipboard;
    const overlay = document.createElement('div');
    overlay.id = 'mob-day-menu'; // même feuille que le menu journée
    overlay.style.cssText = 'position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,0.5);display:flex;align-items:flex-end;';
    const sheet = document.createElement('div');
    sheet.style.cssText = 'width:100%;background:#17191A;border-radius:18px 18px 0 0;padding:6px 0 calc(env(safe-area-inset-bottom,12px) + 6px);box-shadow:0 -8px 30px rgba(0,0,0,0.5);';
    const title = document.createElement('div');
    title.textContent = `Semaine ${mobileWeekIdx + 1}`;
    title.style.cssText = 'text-align:center;font-size:12px;color:var(--text-dim);padding:12px;font-weight:600;text-transform:uppercase;letter-spacing:.5px;';
    sheet.appendChild(title);
    const mk = (label, color, fn, disabled) => {
        const b = document.createElement('button');
        b.textContent = label;
        b.style.cssText = `display:block;width:100%;background:none;border:none;border-top:0.5px solid #22251F;color:${disabled ? '#555' : color};font-size:16px;padding:17px;font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;`;
        if (!disabled) b.onclick = () => { _closeMobileDayMenu(); fn(); };
        sheet.appendChild(b);
    };
    mk('⧉  Dupliquer la semaine', 'var(--text)', () => {
        duplicateRow(row);
        mobileWeekIdx = tbody.rows.length - 1; // on affiche la copie
        renderMobileView();
    }, false);
    mk('📋  Copier la semaine', 'var(--text)', () => copyWeek(row), !hasItems);
    mk('📌  Coller ici', 'var(--green)', () => {
        if (hasItems && !confirm(`Remplacer le contenu de la semaine ${mobileWeekIdx + 1} ?`)) return;
        pasteWeek(row); renderMobileView();
    }, !hasClip);
    mk('🗑  Supprimer la semaine', 'var(--red)', () => mobileDeleteWeek(), total <= 1);
    mk('Annuler', 'var(--text-dim)', () => {}, false);
    overlay.appendChild(sheet);
    overlay.addEventListener('click', e => { if (e.target === overlay) _closeMobileDayMenu(); });
    document.body.appendChild(overlay);
}

// ── NAVIGATION ET GESTION DES SEMAINES ────────────────────────────────────────
function mobileWeekNav(delta) {
    const total = tbody.rows.length;
    const next = mobileWeekIdx + delta;
    if (next < 0 || next >= total) return;
    mobileWeekIdx = next;
    renderMobileView();
}

function mobileAddWeek() {
    addRow();
    mobileWeekIdx = tbody.rows.length - 1;
    mobileDayIdx = getMobileDayOrder()[0];
    renderMobileView();
    syncClientProgram();
}

function mobileDeleteWeek() {
    const total = tbody.rows.length;
    if (total <= 1) {
        alert("Impossible de supprimer la dernière semaine.");
        return;
    }
    if (confirm(`Supprimer la semaine ${mobileWeekIdx + 1} ?`)) {
        tbody.deleteRow(mobileWeekIdx);
        if (mobileWeekIdx >= tbody.rows.length) mobileWeekIdx = tbody.rows.length - 1;
        if (mobileWeekIdx < 0) mobileWeekIdx = 0;
        updateTableAndDeload();
        renderMobileView();
        syncClientProgram();
    }
}

// ── MENU DÉROULANT ────────────────────────────────────────────────────────────
function toggleMobMenu(e) {
    e.stopPropagation();
    const dd = document.getElementById('mob-menu-dropdown');
    if (!dd) return;
    const open = dd.style.display === 'block';
    dd.style.display = open ? 'none' : 'block';
    if (!open) {
        setTimeout(() => {
            document.addEventListener('click', _closeMobMenu, { once: true });
        }, 0);
    }
}
function _closeMobMenu() {
    const dd = document.getElementById('mob-menu-dropdown');
    if (dd) dd.style.display = 'none';
}
function mobMenuAction(action) {
    _closeMobMenu();
    if (action === 'client') {
        openClientView();
    } else if (action === 'export') {
        openProgressionModal();
    } else if (action === 'import') {
        openImportModal();
    } else if (action === 'date') {
        const bar = document.getElementById('mob-date-bar');
        if (!bar) return;
        const desktopVal = document.getElementById('start-date')?.value || '';
        const mobInput = document.getElementById('mob-start-date');
        if (mobInput) mobInput.value = desktopVal;
        bar.style.display = bar.style.display === 'flex' ? 'none' : 'flex';
    } else if (action === 'new') {
        if (confirm('Créer un nouveau programme ? Toutes les données non exportées seront perdues.')) {
            localStorage.removeItem('benchmaster_client_program');
            localStorage.removeItem('benchmaster_progname');
            localStorage.removeItem('benchmaster_notes');
            localStorage.removeItem('benchmaster_maxes');
            localStorage.removeItem('benchmaster_progression');
            location.reload();
        }
    }
}
function onMobStartDateChange(val) {
    const di = document.getElementById('start-date');
    if (di) {
        di.value = val;
        refreshWeekDates();
        syncClientProgram();
    }
    renderMobileView();
}

// ── ORDRE DES JOURS DYNAMIQUE ─────────────────────────────────────────────────
// Retourne [0..6] réordonné selon le jour de la semaine de la date de début
// 0=Lundi, 1=Mardi, ... 6=Dimanche (convention DAYS)
function getMobileDayOrder() {
    const raw = document.getElementById('start-date')?.value;
    if (!raw) return [0,1,2,3,4,5,6];
    const d = new Date(raw + 'T00:00:00');
    const jsDay = d.getDay(); // 0=Sun
    const startDayIdx = jsDay === 0 ? 6 : jsDay - 1; // 0=Mon … 6=Sun
    return Array.from({ length: 7 }, (_, i) => (startDayIdx + i) % 7);
}

// ── MOBILE SEARCH (bottom sheet) ─────────────────────────────────────────────
let _mobSearchActiveMethod = null;

// target (optionnel) : .box-drop d'un circuit ; sinon la journée affichée.
function openMobileSearch(target) {
    const row = tbody.rows[mobileWeekIdx];
    if (!row) return;
    floatingTargetCell = (target && target.nodeType === 1) ? target : row.cells[mobileDayIdx + 1];

    const sheet = document.getElementById('mobile-search-sheet');
    if (!sheet) return;

    const inp = document.getElementById('mob-search-input');
    if (inp) inp.value = '';
    _mobSearchActiveMethod = null;
    _renderMobSearchHome();

    sheet.style.transition = 'transform .3s cubic-bezier(0.32, 0.72, 0, 1)';
    sheet.style.transform = 'translateY(0)';
    sheet.style.pointerEvents = 'auto';
    sheet.style.bottom = '0';
    document.getElementById('mob-search-backdrop').style.display = 'block';

    if (window.visualViewport) {
        const _vvFn = () => {
            const vv = window.visualViewport;
            const offset = window.innerHeight - (vv.offsetTop + vv.height);
            sheet.style.bottom = Math.max(0, offset) + 'px';
        };
        window.visualViewport.addEventListener('resize', _vvFn);
        window.visualViewport.addEventListener('scroll', _vvFn);
        sheet._vvCleanup = () => {
            window.visualViewport.removeEventListener('resize', _vvFn);
            window.visualViewport.removeEventListener('scroll', _vvFn);
        };
    }
    _attachSheetSwipeClose(sheet);
}

function closeMobileSearch() {
    const sheet = document.getElementById('mobile-search-sheet');
    if (sheet) {
        sheet.style.transition = 'transform .3s cubic-bezier(0.32, 0.72, 0, 1)';
        sheet.style.transform = 'translateY(100%)';
        sheet.style.pointerEvents = 'none';
        sheet.style.bottom = '0';
        if (sheet._vvCleanup) { sheet._vvCleanup(); sheet._vvCleanup = null; }
    }
    document.getElementById('mob-search-backdrop').style.display = 'none';
    floatingTargetCell = null;
    _mobSearchActiveMethod = null;
}

function _attachSheetSwipeClose(sheet) {
    if (sheet._swipeAttached) return;
    sheet._swipeAttached = true;
    const handle = document.getElementById('mob-sheet-handle-area');
    if (!handle) return;
    let sy = 0, dragging = false;
    handle.addEventListener('touchstart', e => {
        sy = e.touches[0].clientY; dragging = true;
        sheet.style.transition = 'none';
    }, { passive: true });
    handle.addEventListener('touchmove', e => {
        if (!dragging) return;
        const dy = e.touches[0].clientY - sy;
        if (dy > 0) sheet.style.transform = 'translateY(' + dy + 'px)';
    }, { passive: true });
    handle.addEventListener('touchend', e => {
        if (!dragging) return; dragging = false;
        const dy = e.changedTouches[0].clientY - sy;
        sheet.style.transition = 'transform .3s cubic-bezier(0.32, 0.72, 0, 1)';
        if (dy > 80) closeMobileSearch();
        else sheet.style.transform = 'translateY(0)';
    }, { passive: true });
}

const MOB_METHODS = [
    { id:'ppl',        label:'PPL'    },
    { id:'split',      label:'Split'  },
    { id:'upperlower', label:'U / L'  },
    { id:'pdc',        label:'PDC'    },
    { id:'run',        label:'Run'    },
    { id:'hyrox',      label:'Hyrox'  },
    { id:'cardio',     label:'Cardio' },
];

function _renderMobSearchHome() {
    const body = document.getElementById('mob-sheet-body');
    if (!body) return;
    body.innerHTML = '<div style="padding:16px 14px 8px;">'
        + '<div style="font-size:11px;font-weight:600;color:var(--text-dim);letter-spacing:.3px;margin-bottom:12px;">Catégorie</div>'
        + '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;">'
        + MOB_METHODS.map(m =>
            '<button onclick="_openMobMethod(\'' + m.id + '\')" style="'
            + 'background:var(--card-2);border:0.5px solid var(--divider-2);border-radius:12px;'
            + 'padding:14px 4px 12px;cursor:pointer;color:var(--text-2);'
            + 'font-size:12px;font-weight:600;font-family:inherit;'
            + 'display:flex;flex-direction:column;align-items:center;gap:4px;'
            + 'transition:background .12s,border-color .12s;'
            + '-webkit-tap-highlight-color:rgba(255,255,255,0.06);'
            + '">' + m.label + '</button>'
        ).join('')
        + '</div></div>';
}

function _openMobMethod(methodId) {
    _mobSearchActiveMethod = methodId;
    _renderMobMethodContent(methodId, '');
}

function _renderMobMethodContent(methodId, searchTerm) {
    const body = document.getElementById('mob-sheet-body');
    if (!body) return;
    const norm = normalizeString(searchTerm.toLowerCase().trim());
    const methodLabel = (MOB_METHODS.find(m => m.id === methodId) || {}).label || methodId;

    let html = '<div style="display:flex;align-items:center;gap:6px;padding:10px 14px 10px;border-bottom:0.5px solid var(--divider-2);flex-shrink:0;">'
        + '<button onclick="_backToMobHome()" style="background:none;border:none;color:var(--accent);font-size:22px;cursor:pointer;padding:0 4px;line-height:1;flex-shrink:0;-webkit-tap-highlight-color:transparent;">‹</button>'
        + '<span style="font-size:15px;font-weight:600;flex:1;">' + methodLabel + '</span>'
        + '</div>'
        + '<div style="overflow-y:auto;flex:1;">';

    const groups = _getMobGroupsForMethod(methodId, norm);
    const hasItems = groups.some(g => g.items.length > 0);

    if (!hasItems) {
        html += '<div style="padding:24px;text-align:center;color:var(--text-dim);font-size:13px;">Aucun exercice trouvé</div>';
    } else {
        groups.forEach(g => {
            if (!g.items.length) return;
            const gid = 'mob-grp-' + g.label.replace(/[^a-z0-9]/gi, '');
            html += '<div>'
                + '<button onclick="_toggleMobGrp(\'' + gid + '\',this)" style="'
                + 'width:100%;background:none;border:none;'
                + 'color:var(--accent);font-size:11px;font-weight:700;text-transform:uppercase;'
                + 'letter-spacing:.8px;padding:14px 14px 8px;cursor:pointer;text-align:left;'
                + 'display:flex;justify-content:space-between;align-items:center;font-family:inherit;'
                + '-webkit-tap-highlight-color:transparent;">'
                + '<span>' + g.label + '</span>'
                + '<span style="font-size:10px;color:var(--text-faint);transform:rotate(-90deg);display:inline-block;transition:transform .2s;">▾</span></button>'
                + '<div id="' + gid + '" style="display:none;flex-direction:column;">';
            g.items.forEach(item => {
                const d = item.data;
                const sub = _getMobSubtitle(item);
                html += '<button onclick="_mobAddItem(\'' + item.type + '\',\'' + d.id + '\',event)" style="'
                    + 'display:flex;align-items:center;gap:12px;'
                    + 'width:calc(100% - 20px);margin:0 10px 4px;background:var(--card-2);border:none;border-radius:10px;'
                    + 'padding:12px 14px;cursor:pointer;color:var(--text);'
                    + 'font-family:inherit;text-align:left;'
                    + '-webkit-tap-highlight-color:rgba(255,255,255,0.06);"'
                    + ' onpointerdown="this.style.background=\'var(--card-3)\'"'
                    + ' onpointerup="this.style.background=\'var(--card-2)\'"'
                    + ' onpointerleave="this.style.background=\'var(--card-2)\'">'
                    + '<span style="width:10px;height:10px;border-radius:50%;flex-shrink:0;background:' + (d.color || 'var(--text-dim)') + ';"></span>'
                    + '<div style="flex:1;min-width:0;">'
                    + '<div style="font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + d.name + '</div>'
                    + '<div style="font-size:10px;color:var(--text-dim);">' + sub + '</div>'
                    + '</div>'
                    + '<span class="mob-add-icon" style="color:var(--accent);font-size:18px;flex-shrink:0;font-weight:700;">+</span>'
                    + '</button>';
            });
            html += '</div></div>';
        });
    }
    html += '</div>';
    body.innerHTML = html;
}

function _backToMobHome() {
    _mobSearchActiveMethod = null;
    const inp = document.getElementById('mob-search-input');
    if (inp) inp.value = '';
    _renderMobSearchHome();
}

function _toggleMobGrp(id, btn) {
    const el = document.getElementById(id);
    if (!el) return;
    const closed = el.style.display === 'none';
    el.style.display = closed ? 'flex' : 'none';
    el.style.flexDirection = 'column';
    const arrow = btn.querySelector('span:last-child');
    if (arrow) arrow.style.transform = closed ? 'rotate(0deg)' : 'rotate(-90deg)';
}

function _getMobGroupsForMethod(methodId, norm) {
    if (methodId === 'run') {
        return [
            { label:'Sortie', items: runLibrary.filter(r => r.type==='course' && (!norm || libMatches(r, norm))).map(d=>({type:'run',data:d})) },
            { label:'Fractionné', items: runLibrary.filter(r => r.type==='fractionne' && (!norm || libMatches(r, norm))).map(d=>({type:'run',data:d})) },
            { label:'Renfo Run', items: exerciseLibrary.filter(ex => ex.categories.includes('Renfo Run') && (!norm || libMatches(ex, norm))).map(d=>({type:'muscu',data:d})) },
        ];
    }
    if (methodId === 'hyrox') {
        return [
            { label:'Stations', items: hyroxLibrary.filter(h => h.categories.includes('Hyrox Station') && (!norm || libMatches(h, norm))).map(d=>({type:'hyrox',data:d})) },
            { label:'Course', items: hyroxLibrary.filter(h => h.categories.includes('Hyrox Course') && (!norm || libMatches(h, norm))).map(d=>({type:'hyrox',data:d})) },
            { label:'Renfo', items: exerciseLibrary.filter(ex => ex.categories.includes('Renfo Run') && (!norm || libMatches(ex, norm))).map(d=>({type:'muscu',data:d})) },
        ];
    }
    if (methodId === 'cardio') {
        const def = trainingMethods['cardio'] || {};
        return Object.entries(def).map(function(entry) {
            return { label: entry[0], items: cardioLibrary.filter(c => c.categories.some(cat => entry[1].includes(cat)) && (!norm || libMatches(c, norm))).map(d=>({type:'cardio',data:d})) };
        });
    }
    const key = methodId === 'pdc' ? 'pdc' : methodId;
    const def = trainingMethods[key] || {};
    return Object.entries(def).map(function(entry) {
        return { label: entry[0], items: exerciseLibrary.filter(ex => ex.categories.some(c => entry[1].includes(c)) && (!norm || libMatches(ex, norm))).map(d=>({type:'muscu',data:d})) };
    });
}

function _getMobSubtitle(item) {
    const d = item.data;
    if (item.type === 'muscu') { const mat = materiels.find(m => m.id === d.materielId); return mat ? mat.name : ''; }
    if (item.type === 'run') return d.type === 'fractionne' ? 'Fractionné' : 'Course';
    if (item.type === 'hyrox') return 'Station Hyrox';
    if (item.type === 'cardio') return 'Cardio';
    return '';
}

function _mobAddItem(type, id, evt) {
    if (!floatingTargetCell) return;
    if (type === 'muscu') createPlacedExercise(floatingTargetCell, id);
    else if (type === 'run') createPlacedRun(floatingTargetCell, id);
    else if (type === 'hyrox') createPlacedHyrox(floatingTargetCell, id);
    else if (type === 'cardio') createPlacedCardio(floatingTargetCell, id);
    syncClientProgram();
    renderMobileView();
    // Feedback ✓ sur le bouton
    if (evt && evt.currentTarget) {
        const icon = evt.currentTarget.querySelector('.mob-add-icon');
        if (icon) {
            icon.textContent = '✓';
            icon.style.color = 'var(--green)';
            setTimeout(() => { icon.textContent = '+'; icon.style.color = 'var(--accent)'; }, 900);
        }
    }
}

function _renderMobSearchResults(term) {
    const body = document.getElementById('mob-sheet-body');
    if (!body) return;
    const norm = normalizeString(term.toLowerCase().trim());
    let allItems = [];
    exerciseLibrary.forEach(ex => {
        if (libMatches(ex, norm))
            allItems.push({ type:'muscu', data:ex });
    });
    runLibrary.forEach(r => { if (libMatches(r, norm)) allItems.push({ type:'run', data:r }); });
    hyroxLibrary.forEach(h => { if (libMatches(h, norm)) allItems.push({ type:'hyrox', data:h }); });
    cardioLibrary.forEach(c => { if (libMatches(c, norm)) allItems.push({ type:'cardio', data:c }); });

    if (!allItems.length) {
        body.innerHTML = '<div style="padding:24px;text-align:center;color:var(--text-dim);font-size:13px;">Aucun résultat pour « ' + term + ' »</div>';
        return;
    }
    let html = '<div style="overflow-y:auto;flex:1;padding-top:8px;">';
    allItems.forEach(item => {
        const d = item.data;
        const sub = _getMobSubtitle(item);
        html += '<button onclick="_mobAddItem(\'' + item.type + '\',\'' + d.id + '\',event)" style="'
            + 'display:flex;align-items:center;gap:12px;width:calc(100% - 20px);margin:0 10px 4px;background:var(--card-2);border:none;border-radius:10px;'
            + 'padding:12px 14px;cursor:pointer;color:var(--text);font-family:inherit;text-align:left;'
            + '-webkit-tap-highlight-color:rgba(255,255,255,0.06);"'
            + ' onpointerdown="this.style.background=\'var(--card-3)\'"'
            + ' onpointerup="this.style.background=\'var(--card-2)\'"'
            + ' onpointerleave="this.style.background=\'var(--card-2)\'">'
            + '<span style="width:10px;height:10px;border-radius:50%;flex-shrink:0;background:' + (d.color || 'var(--text-dim)') + ';"></span>'
            + '<div style="flex:1;min-width:0;">'
            + '<div style="font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + d.name + '</div>'
            + '<div style="font-size:10px;color:var(--text-dim);">' + sub + '</div>'
            + '</div>'
            + '<span class="mob-add-icon" style="color:var(--accent);font-size:18px;flex-shrink:0;font-weight:700;">+</span>'
            + '</button>';
    });
    html += '</div>';
    body.innerHTML = html;
}

function buildMobileSearchSheet() {
    if (document.getElementById('mobile-search-sheet')) return;

    const bd = document.createElement('div');
    bd.id = 'mob-search-backdrop';
    bd.style.cssText = 'display:none;position:fixed;inset:0;z-index:500;background:rgba(0,0,0,0.55);backdrop-filter:blur(2px);';
    bd.onclick = closeMobileSearch;
    document.body.appendChild(bd);

    const sheet = document.createElement('div');
    sheet.id = 'mobile-search-sheet';
    sheet.style.cssText = 'position:fixed;bottom:0;left:0;right:0;z-index:501;'
        + 'background:#17191A;border-radius:20px 20px 0 0;'
        + 'border-top:1px solid var(--divider);'
        + 'box-shadow:0 -8px 40px rgba(0,0,0,0.6);'
        + 'transform:translateY(100%);pointer-events:none;'
        + 'transition:transform .3s cubic-bezier(0.32, 0.72, 0, 1);'
        + 'display:flex;flex-direction:column;'
        + 'height:72vh;min-height:340px;'
        + 'padding-bottom:env(safe-area-inset-bottom, 0px);';

    sheet.innerHTML = '<div id="mob-sheet-handle-area" style="flex-shrink:0;padding:10px 14px 0;cursor:grab;">'
        + '<div style="display:flex;align-items:center;gap:8px;padding-bottom:10px;border-bottom:0.5px solid var(--divider-2);">'
        + '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#A3A597" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>'
        + '<input id="mob-search-input" type="search" placeholder="Rechercher un exercice…"'
        + ' style="flex:1;background:none;border:none;color:white;font-size:15px;font-family:inherit;outline:none;"'
        + ' autocomplete="off" autocorrect="off" spellcheck="false">'
        + '<button onclick="closeMobileSearch()" style="'
        + 'background:var(--card-2);border:0.5px solid var(--divider-2);'
        + 'color:var(--text-dim);width:28px;height:28px;border-radius:50%;'
        + 'cursor:pointer;font-size:16px;display:flex;align-items:center;justify-content:center;flex-shrink:0;'
        + '-webkit-tap-highlight-color:transparent;">×</button>'
        + '</div></div>'
        + '<div id="mob-sheet-body" style="flex:1;overflow-y:auto;display:flex;flex-direction:column;min-height:0;"></div>';

    document.body.appendChild(sheet);

    document.getElementById('mob-search-input').addEventListener('input', function() {
        const v = this.value.trim();
        if (v.length > 0) {
            _renderMobSearchResults(v);
        } else if (_mobSearchActiveMethod) {
            _renderMobMethodContent(_mobSearchActiveMethod, '');
        } else {
            _renderMobSearchHome();
        }
    });
}

// ── VUE CLIENT (ouvre view.html avec les données du programme) ─────────────────
function getTargetDateFromMobile() {
    const startDateStr = document.getElementById('start-date').value;
    if (!startDateStr) return new Date();
    const startDate = new Date(startDateStr + 'T00:00:00');
    const weekOffset = mobileWeekIdx;
    const dayOffset = getMobileDayOrder().indexOf(mobileDayIdx); // la semaine commence au jour de début
    const target = new Date(startDate);
    target.setDate(startDate.getDate() + weekOffset * 7 + dayOffset);
    return target;
}

// Remplacer openClientView
function openClientView() {
    const targetDate = getTargetDateFromMobile();
    localStorage.setItem('benchmaster_client_target_date', targetDate.toISOString());
    const programData = exportProgramData();
    localStorage.setItem('benchmaster_client_program', JSON.stringify(programData));
    // Intégré au dashboard (index.html) : on bascule sur son onglet Vue client.
    try { if (window.parent !== window && window.parent.openClientViewTab) { window.parent.openClientViewTab(); return; } } catch (e) {}
    window.open('view.html', '_blank');
}

// ── HOOK INTO MODAL CLOSE ────────────────────────────────────────────────────
const _origCloseModals = closeModals;
closeModals = function() {
    _origCloseModals();
    if (isMobileView) renderMobileView();
};

// ── SWIPE DOWN TO CLOSE MODALS ON MOBILE ─────────────────────────────────────
// Observe quand une modal-overlay s'affiche et attache le handler touch
function _attachModalSwipeClose(overlay) {
    if (overlay._swipeModalAttached) return;
    overlay._swipeModalAttached = true;

    const modal = overlay.querySelector('.modal');
    if (!modal) return;

    let sy = 0, startTranslate = 0, dragging = false;

    // Poignée = toute la modal-header (zone naturelle pour le geste)
    const header = modal.querySelector('.modal-header');
    const dragZone = header || modal;

    dragZone.addEventListener('touchstart', e => {
        if (e.touches.length !== 1) return;
        sy = e.touches[0].clientY;
        dragging = true;
        startTranslate = 0;
        modal.style.transition = 'none';
    }, { passive: true });

    dragZone.addEventListener('touchmove', e => {
        if (!dragging || e.touches.length !== 1) return;
        const dy = e.touches[0].clientY - sy;
        if (dy > 0) {
            modal.style.transform = 'translateY(' + dy + 'px)';
        }
    }, { passive: true });

    dragZone.addEventListener('touchend', e => {
        if (!dragging) return;
        dragging = false;
        const dy = e.changedTouches[0].clientY - sy;
        modal.style.transition = 'transform .28s cubic-bezier(0.25,0.46,0.45,0.94)';
        if (dy > 90) {
            // Fermer : animer vers le bas puis closeModals
            modal.style.transform = 'translateY(110%)';
            setTimeout(() => {
                modal.style.transform = '';
                modal.style.transition = '';
                closeModals();
            }, 260);
        } else {
            modal.style.transform = 'translateY(0)';
            setTimeout(() => {
                modal.style.transform = '';
                modal.style.transition = '';
            }, 280);
        }
    }, { passive: true });

    // Curseur grab sur la zone de drag
    if (dragZone) dragZone.style.cursor = 'grab';
}

// Observer les modaux qui s'affichent
function _initModalSwipes() {
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
        // MutationObserver sur style.display pour détecter l'ouverture
        const obs = new MutationObserver(() => {
            if (overlay.style.display !== 'none' && overlay.style.display !== '') {
                _attachModalSwipeClose(overlay);
            }
        });
        obs.observe(overlay, { attributes: true, attributeFilter: ['style'] });
    });
}

// ── RESIZE HANDLER ────────────────────────────────────────────────────────────
window.addEventListener('resize', () => {
    if (window.innerWidth <= MOBILE_BREAKPOINT && !isMobileView) {
        initMobileView();
    } else if (window.innerWidth > MOBILE_BREAKPOINT && isMobileView) {
        destroyMobileView();
    }
});

// ── AUTO-INIT on DOM ready ────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    buildMobileSearchSheet();
    _initModalSwipes();
    if (window.innerWidth <= MOBILE_BREAKPOINT) {
        const waitLib = setInterval(() => {
            if (exerciseLibrary.length > 0) {
                clearInterval(waitLib);
                initMobileView();
            }
        }, 100);
        setTimeout(() => { clearInterval(waitLib); initMobileView(); }, 1500);
    }
});

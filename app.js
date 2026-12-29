// ============================================================================
// Lógica principal: Datos de Empresa · Auditoría Res. 0312 · Firma · PDF
// ============================================================================

(function () {
  const { PHVA_META, STANDARDS_0312 } = window.SGSST_DATA;
  const STORAGE_KEY = 'sgsst_pwa_state_v1';

  const DEFAULT_STATE = {
    company: {
      name: 'Mi Empresa Ejemplo S.A.S.',
      nit: '901.234.567-8',
      sector: 'Servicios y Comercio',
      workers: 8,
      risk: 'I',
      city: 'Bogotá D.C.',
      rep: 'Carlos Andrés Pérez',
      resp: 'María Fernanda Gómez',
      license: 'Curso 50h SG-SST / Lic. SST'
    },
    auditProfile: 7,
    manualProfileOverride: false,
    auditCycleFilter: 'Todos',
    auditAnswers: {
      '1.1.1': { status: 'cumple', evidence: 'Carta de designación firmada y certificado 50h', finding: '', owner: '', dueDate: '' },
      '1.1.4': { status: 'cumple', evidence: 'Planillas PILA y afiliación ARL al día', finding: '', owner: '', dueDate: '' },
      '2.4.1': { status: 'no_cumple', evidence: '', finding: 'Falta firmar y aprobar el Plan Anual de Trabajo', owner: 'Responsable SG-SST', dueDate: '' }
    },
    signatures: {
      responsable: null,
      representante: null
    },
    docStamped: {
      responsable: true,
      representante: true
    },
    activeSigRole: 'responsable'
  };

  let state = loadState();
  let mainPad = null;
  let modalPad = null;
  let modalSignTargetRole = 'responsable';
  let deferredInstallPrompt = null;

  // ==================== PERSISTENCIA ====================
  function structuredCloneSafe(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredCloneSafe(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return {
        ...structuredCloneSafe(DEFAULT_STATE),
        ...parsed,
        company: { ...DEFAULT_STATE.company, ...(parsed.company || {}) },
        signatures: { ...DEFAULT_STATE.signatures, ...(parsed.signatures || {}) },
        docStamped: { ...DEFAULT_STATE.docStamped, ...(parsed.docStamped || {}) }
      };
    } catch (_) {
      return structuredCloneSafe(DEFAULT_STATE);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      showToast('No se pudo guardar en almacenamiento local.');
    }
  }

  // ==================== UTILIDADES ====================
  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
  }

  function getRecommendedStandards(workers, risk) {
    const w = Math.max(1, Number(workers) || 1);
    const highRisk = risk === 'IV' || risk === 'V';
    if (highRisk) {
      return {
        count: 60,
        article: 'Art. 16 Res. 0312',
        reason: `Riesgo ${risk} (IV o V siempre exige 60 estándares sin importar N.º de trabajadores)`
      };
    }
    if (w > 50) {
      return {
        count: 60,
        article: 'Art. 16 Res. 0312',
        reason: `${w} trabajadores (> 50 trabajadores exige 60 estándares)`
      };
    }
    if (w >= 11) {
      return {
        count: 21,
        article: 'Art. 9 Res. 0312',
        reason: `${w} trabajadores (11 a 50) · Riesgo ${risk} (I-III)`
      };
    }
    return {
      count: 7,
      article: 'Art. 3 Res. 0312',
      reason: `${w} trabajador(es) (≤ 10) · Riesgo ${risk} (I-III)`
    };
  }

  function getApplicableStandards(profile = state.auditProfile) {
    return STANDARDS_0312.filter((s) => s.groups.includes(Number(profile)));
  }

  function computeAuditMetrics(profile = state.auditProfile) {
    const list = getApplicableStandards(profile);
    const totalApplicableWeight = list.reduce((acc, s) => acc + s.weight, 0);

    let earnedWeight = 0;
    let cumpleCount = 0;
    let noCumpleCount = 0;
    let noAplicaCount = 0;

    const byCycle = {
      Planear: { earned: 0, max: 0, total: 0, done: 0 },
      Hacer: { earned: 0, max: 0, total: 0, done: 0 },
      Verificar: { earned: 0, max: 0, total: 0, done: 0 },
      Actuar: { earned: 0, max: 0, total: 0, done: 0 }
    };

    const nonConformities = [];

    for (const s of list) {
      const ans = state.auditAnswers[s.id] || {};
      const st = ans.status || '';
      byCycle[s.cycle].max += s.weight;
      byCycle[s.cycle].total += 1;

      if (st === 'cumple' || st === 'no_aplica') {
        earnedWeight += s.weight;
        byCycle[s.cycle].earned += s.weight;
        byCycle[s.cycle].done += 1;
        if (st === 'cumple') cumpleCount++;
        if (st === 'no_aplica') noAplicaCount++;
      } else if (st === 'no_cumple') {
        noCumpleCount++;
        nonConformities.push({ standard: s, answer: ans });
      }
    }

    const score = totalApplicableWeight > 0 ? (earnedWeight / totalApplicableWeight) * 100 : 0;

    let level = 'CRÍTICO';
    let levelClass = 'semaforo-critico';
    let levelDesc = 'Menor a 60%: Requiere Plan de Mejoramiento inmediato, seguimiento trimestral y reporte a la ARL.';

    if (score > 85) {
      level = 'ACEPTABLE';
      levelClass = 'semaforo-aceptable';
      levelDesc = 'Mayor a 85%: Mantener evidencias vigentes y soportes listos para auditoría o revisión de la ARL.';
    } else if (score >= 60) {
      level = 'MODERADAMENTE ACEPTABLE';
      levelClass = 'semaforo-moderado';
      levelDesc = 'Entre 60% y 85%: Ejecutar Plan de Mejoramiento con responsables y fechas de cierre.';
    }

    return {
      list,
      score,
      cumpleCount,
      noCumpleCount,
      noAplicaCount,
      level,
      levelClass,
      levelDesc,
      byCycle,
      nonConformities
    };
  }

  function applyAutoStandardsFromCompany(notify = false) {
    const rec = getRecommendedStandards(state.company.workers, state.company.risk);
    const changed = Number(state.auditProfile) !== rec.count;
    if (!state.manualProfileOverride) {
      state.auditProfile = rec.count;
    }
    saveState();
    renderAudit();
    if (document.getElementById('view-pdf').classList.contains('active')) {
      renderDocumentPreview();
    }
    if (notify && changed) {
      showToast(`✅ Habilitados automáticamente ${rec.count} Estándares Mínimos (${rec.article}).`);
    }
    return rec;
  }

  // ==================== NAVEGACIÓN ====================
  function switchTab(tabId) {
    document.querySelectorAll('.view-panel').forEach((v) => {
      v.classList.toggle('active', v.id === `view-${tabId}`);
    });
    document.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tabId);
    });

    if (tabId === 'firma' && mainPad) {
      setTimeout(() => mainPad.resize(true), 40);
    }
    if (tabId === 'pdf') {
      renderDocumentPreview();
    }
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  // ==================== 1. RENDER EMPRESA ====================
  function renderCompany() {
    const c = state.company;
    const coWorkersEl = document.getElementById('co-workers');
    if (document.activeElement !== document.getElementById('co-name')) document.getElementById('co-name').value = c.name;
    if (document.activeElement !== document.getElementById('co-nit')) document.getElementById('co-nit').value = c.nit;
    if (document.activeElement !== document.getElementById('co-sector')) document.getElementById('co-sector').value = c.sector;
    if (document.activeElement !== coWorkersEl) coWorkersEl.value = c.workers;
    document.getElementById('co-risk').value = c.risk;
    if (document.activeElement !== document.getElementById('co-city')) document.getElementById('co-city').value = c.city;
    if (document.activeElement !== document.getElementById('co-rep')) document.getElementById('co-rep').value = c.rep;
    if (document.activeElement !== document.getElementById('co-resp')) document.getElementById('co-resp').value = c.resp;
    if (document.activeElement !== document.getElementById('co-license')) document.getElementById('co-license').value = c.license;

    const rec = getRecommendedStandards(c.workers, c.risk);
    document.getElementById('company-recommendation').textContent =
      `✓ Habilitado según ${rec.article}: ${rec.count} Estándares Mínimos`;
    document.getElementById('topbar-company-label').textContent =
      `${c.name || 'Auditoría 0312'} · ${state.auditProfile} estándares`;

    const metrics = computeAuditMetrics();
    document.getElementById('home-applicable-count').textContent = `${state.auditProfile}`;
    document.getElementById('home-applicable-reason').textContent = `${rec.article} · ${rec.reason}`;
    document.getElementById('home-score-value').textContent = `${metrics.score.toFixed(1)}%`;
    document.getElementById('home-score-level').textContent = metrics.level;

    const sigCount = (state.signatures.responsable ? 1 : 0) + (state.signatures.representante ? 1 : 0);
    document.getElementById('home-sigs-count').textContent = `${sigCount} / 2`;
    document.getElementById('nav-score-badge').textContent = `${Math.round(metrics.score)}%`;
    document.getElementById('nav-sig-badge').textContent = `${sigCount}/2`;
  }

  // ==================== 2. RENDER AUDITORÍA 0312 ====================
  function renderAudit() {
    const rec = getRecommendedStandards(state.company.workers, state.company.risk);
    if (!state.manualProfileOverride && Number(state.auditProfile) !== rec.count) {
      state.auditProfile = rec.count;
      saveState();
    }

    const metrics = computeAuditMetrics();

    // Semáforo
    const banner = document.getElementById('audit-semaforo');
    banner.className = `semaforo-banner ${metrics.levelClass}`;
    document.getElementById('semaforo-title').textContent = metrics.level;
    document.getElementById('semaforo-desc').textContent = metrics.levelDesc;
    document.getElementById('semaforo-score').textContent = `${metrics.score.toFixed(1)}%`;
    document.getElementById('semaforo-counts').textContent =
      `${metrics.cumpleCount} cumplen · ${metrics.noCumpleCount} no cumplen · ${metrics.noAplicaCount} N/A (de ${metrics.list.length})`;

    // Sincronizar controles rápidos de trabajadores y riesgo
    const auditWorkersEl = document.getElementById('audit-workers');
    const auditRiskEl = document.getElementById('audit-risk');
    const chkManualEl = document.getElementById('chk-manual-profile');
    if (auditWorkersEl && document.activeElement !== auditWorkersEl) auditWorkersEl.value = state.company.workers;
    if (auditRiskEl) auditRiskEl.value = state.company.risk;
    if (chkManualEl) chkManualEl.checked = Boolean(state.manualProfileOverride);

    document.getElementById('audit-legal-badge').textContent = state.manualProfileOverride
      ? `Modo manual: ${state.auditProfile} Estándares (norma sugiere ${rec.count})`
      : `✓ Habilitado (${rec.article}): ${rec.count} Estándares Mínimos`;
    document.getElementById('audit-profile-hint').textContent =
      `Criterio aplicado: ${rec.reason}. Cambia trabajadores o nivel de riesgo para habilitar el grupo correspondiente.`;

    // Chips perfil activo (bloquea los que no aplican salvo modo manual)
    document.querySelectorAll('[data-profile]').forEach((b) => {
      const pVal = Number(b.dataset.profile);
      const isLegal = pVal === rec.count;
      const isActive = pVal === Number(state.auditProfile);
      b.classList.toggle('active', isActive);
      b.disabled = !state.manualProfileOverride && !isLegal;

      const baseLabel = pVal === 60 ? '60 Estándares (100%)' : `${pVal} Estándares`;
      if (state.manualProfileOverride) {
        b.textContent = isLegal ? `✓ ${baseLabel}` : baseLabel;
      } else if (isLegal) {
        b.textContent = `✓ ${baseLabel} · Habilitado`;
      } else {
        b.textContent = `🔒 ${baseLabel}`;
      }
    });

    // Barras PHVA
    document.getElementById('audit-phva-bars').innerHTML = ['Planear', 'Hacer', 'Verificar', 'Actuar']
      .map((cycle) => {
        const meta = PHVA_META[cycle];
        const info = metrics.byCycle[cycle];
        const pct = info.max > 0 ? (info.earned / info.max) * 100 : 0;
        return `
          <div class="stat-box">
            <div style="display:flex; justify-content:space-between; font-size:12.5px;">
              <strong>${cycle}</strong>
              <span style="font-weight:800; color:${meta.color};">${pct.toFixed(0)}%</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width:${pct}%; background:${meta.color};"></div>
            </div>
            <div class="stat-sub" style="margin-top:5px;">${info.done} / ${info.total} ítems</div>
          </div>`;
      })
      .join('');

    // Lista filtrada
    const filtered = metrics.list.filter((s) => {
      if (state.auditCycleFilter === 'Todos') return true;
      if (state.auditCycleFilter === 'NoCumple') {
        return (state.auditAnswers[s.id]?.status || '') === 'no_cumple';
      }
      return s.cycle === state.auditCycleFilter;
    });

    const listEl = document.getElementById('audit-list');
    if (!filtered.length) {
      listEl.innerHTML = `<div class="card" style="text-align:center; color:var(--text-muted);">No hay estándares en este filtro.</div>`;
    } else {
      listEl.innerHTML = filtered
        .map((s) => {
          const ans = state.auditAnswers[s.id] || {};
          const st = ans.status || '';
          const statusCls = st ? `status-${st}` : '';
          return `
            <div class="audit-item ${statusCls}" data-std-id="${s.id}">
              <div class="audit-item-top">
                <div style="display:flex; flex-wrap:wrap; align-items:center; gap:6px;">
                  <span class="audit-code">${s.id}</span>
                  <span class="pill pill-${s.cycle.toLowerCase()}">${s.cycle}</span>
                  <span style="font-size:11.5px; color:var(--text-soft);">${esc(s.section)} · Peso ${s.weight}%</span>
                </div>
                <div class="status-toggle">
                  <button type="button" class="st-btn ${st === 'cumple' ? 'active-cumple' : ''}" data-set-status="${s.id}" data-val="cumple">✓ Cumple</button>
                  <button type="button" class="st-btn ${st === 'no_cumple' ? 'active-no_cumple' : ''}" data-set-status="${s.id}" data-val="no_cumple">✕ No cumple</button>
                  <button type="button" class="st-btn ${st === 'no_aplica' ? 'active-no_aplica' : ''}" data-set-status="${s.id}" data-val="no_aplica">N/A</button>
                </div>
              </div>
              <div class="audit-title">${esc(s.title)}</div>
              <p class="audit-guide">${esc(s.guide)}</p>
              <div class="audit-doc-hint"><strong>📁 Soporte sugerido:</strong> ${esc(s.docHint)}</div>
              <div class="audit-details">
                <input type="text" data-std-field="evidence" data-std-id="${s.id}" value="${esc(ans.evidence || '')}" placeholder="Evidencia / Soporte o justificación N/A..." />
                <input type="text" data-std-field="finding" data-std-id="${s.id}" value="${esc(ans.finding || '')}" placeholder="${st === 'no_cumple' ? '⚠️ Describe hallazgo / acción de mejora...' : 'Observación adicional (opcional)...'}" />
              </div>
            </div>`;
        })
        .join('');
    }

    // Plan de Mejoramiento
    const impEl = document.getElementById('improvement-plan-container');
    if (!metrics.nonConformities.length) {
      impEl.innerHTML = `<p style="font-size:13px; color:var(--ok); margin:0;">✅ No hay ítems marcados en "No cumple" actualmente.</p>`;
    } else {
      impEl.innerHTML = `
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Estándar</th>
                <th>Hallazgo / Acción correctiva</th>
                <th>Responsable</th>
                <th>Fecha cierre</th>
              </tr>
            </thead>
            <tbody>
              ${metrics.nonConformities
                .map(
                  ({ standard, answer }) => `
                <tr>
                  <td><strong>${standard.id}</strong><br /><span style="font-size:12px; color:var(--text-muted);">${esc(standard.title)}</span></td>
                  <td><input type="text" style="width:100%; padding:6px 8px; border:1px solid var(--border-strong); border-radius:7px;" data-std-field="finding" data-std-id="${standard.id}" value="${esc(answer.finding || '')}" placeholder="Actividad para cerrar brecha..." /></td>
                  <td><input type="text" style="width:100%; padding:6px 8px; border:1px solid var(--border-strong); border-radius:7px;" data-std-field="owner" data-std-id="${standard.id}" value="${esc(answer.owner || state.company.resp || '')}" placeholder="Responsable" /></td>
                  <td><input type="date" style="padding:6px 8px; border:1px solid var(--border-strong); border-radius:7px;" data-std-field="dueDate" data-std-id="${standard.id}" value="${esc(answer.dueDate || '')}" /></td>
                </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>`;
    }

    renderCompany();
  }

  // ==================== 3. FIRMA EN PANTALLA ====================
  function initSignaturePads() {
    const mainCanvas = document.getElementById('main-sig-canvas');
    const mainPlaceholder = document.getElementById('main-sig-placeholder');

    mainPad = new window.TouchSignaturePad(mainCanvas, {
      color: '#0f172a',
      lineWidth: 2.8,
      onChange: (empty) => {
        mainPlaceholder.style.display = empty ? 'grid' : 'none';
      }
    });

    const modalCanvas = document.getElementById('modal-sig-canvas');
    const modalPlaceholder = document.getElementById('modal-sig-placeholder');

    modalPad = new window.TouchSignaturePad(modalCanvas, {
      color: '#0f172a',
      lineWidth: 3.0,
      onChange: (empty) => {
        modalPlaceholder.style.display = empty ? 'grid' : 'none';
      }
    });

    window.addEventListener('resize', () => {
      mainPad.resize(true);
      if (document.getElementById('modal-quick-sign').classList.contains('open')) {
        modalPad.resize(true);
      }
    });

    renderSavedSignatures();
  }

  function renderSavedSignatures() {
    const roles = [
      {
        key: 'responsable',
        label: 'Responsable SG-SST / Auditor',
        person: state.company.resp || 'Responsable SG-SST',
        extra: state.company.license || 'Licencia SST / Curso 50h'
      },
      {
        key: 'representante',
        label: 'Representante Legal / Empleador',
        person: state.company.rep || 'Representante Legal',
        extra: state.company.name || 'Empresa'
      }
    ];

    document.querySelectorAll('[data-sig-role]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.sigRole === state.activeSigRole);
    });

    document.getElementById('saved-signatures-grid').innerHTML = roles
      .map((r) => {
        const img = state.signatures[r.key];
        return `
          <div class="saved-sig-card">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
              <div>
                <strong style="font-size:14px;">${r.label}</strong>
                <div style="font-size:12px; color:var(--text-muted);">${esc(r.person)} · ${esc(r.extra)}</div>
              </div>
              <span class="pill ${img ? 'pill-ok' : 'pill-neutral'}">${img ? 'Guardada' : 'Pendiente'}</span>
            </div>
            <div class="saved-sig-preview">
              ${
                img
                  ? `<img src="${img}" alt="Firma de ${esc(r.label)}" />`
                  : `<span style="font-size:12.5px; color:var(--text-soft);">Sin firma todavía. Trázala arriba con el dedo.</span>`
              }
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:8px;">
              <button type="button" class="btn btn-soft btn-sm" data-open-quick-sign="${r.key}">✍️ Firmar en grande</button>
              ${
                img
                  ? `<button type="button" class="btn btn-primary btn-sm" data-paste-to-docs="${r.key}">📌 Pegar en PDF</button>
                     <a class="btn btn-secondary btn-sm" href="${img}" download="firma-${r.key}.png">⬇️ PNG</a>
                     <button type="button" class="btn btn-danger btn-sm" data-delete-sig="${r.key}">🗑️</button>`
                  : ''
              }
            </div>
          </div>`;
      })
      .join('');

    renderCompany();
  }

  function openQuickSignModal(roleKey) {
    modalSignTargetRole = roleKey;
    const label = roleKey === 'responsable' ? 'Responsable SG-SST / Auditor' : 'Representante Legal / Empleador';
    const person = roleKey === 'responsable' ? state.company.resp : state.company.rep;
    document.getElementById('modal-sign-title').textContent = `✍️ Firma: ${label}`;
    document.getElementById('modal-sign-subtitle').textContent =
      `Firmante: ${person || label}. Traza con tu dedo y pulsa "Guardar y pegar firma".`;

    document.getElementById('modal-quick-sign').classList.add('open');
    modalPad.clear();
    setTimeout(() => modalPad.resize(false), 50);
  }

  function closeQuickSignModal() {
    document.getElementById('modal-quick-sign').classList.remove('open');
  }

  // ==================== 4. VISTA PREVIA PDF E IMPRESIÓN ====================
  function buildSignatureSlotsHTML() {
    const slots = [
      {
        key: 'responsable',
        name: state.company.resp || 'Responsable SG-SST',
        role: `Responsable SG-SST / Auditor · ${state.company.license || 'Res. 0312'}`
      },
      {
        key: 'representante',
        name: state.company.rep || 'Representante Legal',
        role: `Representante Legal / Empleador · ${state.company.name || ''}`
      }
    ];

    return `
      <div class="doc-section-title">4. Firmas de Aprobación y Constancia</div>
      <div class="doc-signatures-row" style="margin-top: 12px; border-top: none; padding-top: 0;">
        ${slots
          .map((s) => {
            const hasSaved = Boolean(state.signatures[s.key]);
            const isStamped = hasSaved && state.docStamped[s.key];
            return `
              <div class="doc-sig-slot ${isStamped ? 'signed' : ''}">
                <div class="doc-sig-canvas-area">
                  ${
                    isStamped
                      ? `<img src="${state.signatures[s.key]}" alt="Firma ${esc(s.name)}" />`
                      : `<span style="font-size:12px; color:#94a3b8;">${
                          hasSaved ? 'Firma guardada lista para pegar' : 'Sin firma pegada todavía'
                        }</span>`
                  }
                </div>
                <div class="doc-sig-line">${esc(s.name)}</div>
                <div class="doc-sig-role">${esc(s.role)}</div>
                <div class="doc-sig-actions no-print">
                  ${
                    hasSaved && !isStamped
                      ? `<button type="button" class="btn btn-primary btn-sm" data-toggle-stamp="${s.key}">📌 Pegar firma guardada</button>`
                      : ''
                  }
                  <button type="button" class="btn btn-soft btn-sm" data-open-quick-sign="${s.key}">
                    ✍️ ${isStamped ? 'Volver a firmar con dedo' : 'Firmar aquí con el dedo'}
                  </button>
                  ${
                    isStamped
                      ? `<button type="button" class="btn btn-secondary btn-sm" data-toggle-stamp="${s.key}">Quitar</button>`
                      : ''
                  }
                </div>
              </div>`;
          })
          .join('')}
      </div>`;
  }

  function renderDocumentPreview() {
    const c = state.company;
    const today = new Date().toLocaleDateString('es-CO', { year: 'numeric', month: 'long', day: 'numeric' });
    const metrics = computeAuditMetrics();

    const phvaRows = ['Planear', 'Hacer', 'Verificar', 'Actuar']
      .map((cy) => {
        const info = metrics.byCycle[cy];
        const pct = info.max > 0 ? ((info.earned / info.max) * 100).toFixed(1) : '0.0';
        return `<tr><td><strong>${cy}</strong></td><td>${info.done}</td><td>${info.total}</td><td><strong>${pct}%</strong></td></tr>`;
      })
      .join('');

    const allStdRows = metrics.list
      .map((s) => {
        const ans = state.auditAnswers[s.id] || {};
        const st = ans.status || '';
        const badge =
          st === 'cumple'
            ? '<span class="pill pill-ok">✓ Cumple</span>'
            : st === 'no_cumple'
            ? '<span class="pill pill-danger">✕ No cumple</span>'
            : st === 'no_aplica'
            ? '<span class="pill pill-neutral">N/A</span>'
            : '<span class="pill pill-warn">Pendiente</span>';
        const notes = [
          ans.evidence ? `<strong>Evidencia:</strong> ${esc(ans.evidence)}` : '',
          ans.finding ? `<strong>Hallazgo:</strong> ${esc(ans.finding)}` : ''
        ]
          .filter(Boolean)
          .join('<br />');
        return `
          <tr>
            <td><strong>${s.id}</strong></td>
            <td>${s.cycle}</td>
            <td>${esc(s.title)}</td>
            <td>${s.weight}%</td>
            <td>${badge}</td>
            <td style="font-size:12px;">${notes || '<span style="color:var(--text-soft);">—</span>'}</td>
          </tr>`;
      })
      .join('');

    const ncRows = metrics.nonConformities.length
      ? metrics.nonConformities
          .map(
            ({ standard, answer }) => `
          <tr>
            <td><strong>${standard.id}</strong> (${standard.cycle})</td>
            <td>${esc(standard.title)}</td>
            <td>${esc(answer.finding || 'Definir acción correctiva')}</td>
            <td>${esc(answer.owner || c.resp || 'Resp. SST')}</td>
            <td>${esc(answer.dueDate || 'Por definir')}</td>
          </tr>`
          )
          .join('')
      : `<tr><td colspan="5" style="text-align:center;">No se registraron estándares en estado "No cumple".</td></tr>`;

    document.getElementById('document-preview-container').innerHTML = `
      <div class="doc-header-box">
        <div>
          <div style="font-size:11.5px; font-weight:700; color:var(--text-soft); text-transform:uppercase;">Sistema de Gestión de Seguridad y Salud en el Trabajo (SG-SST)</div>
          <h2>ACTA DE AUDITORÍA · ESTÁNDARES MÍNIMOS RES. 0312 DE 2019</h2>
        </div>
        <div style="text-align:right; font-size:12px; color:var(--text-muted);">
          <div><strong>Código:</strong> SST-0312</div>
          <div><strong>Fecha:</strong> ${today}</div>
          <div><strong>Ciudad:</strong> ${esc(c.city || 'Colombia')}</div>
        </div>
      </div>

      <div class="doc-meta-grid">
        <div><strong>Empresa:</strong> ${esc(c.name)}</div>
        <div><strong>NIT:</strong> ${esc(c.nit)}</div>
        <div><strong>Actividad / Sector:</strong> ${esc(c.sector)}</div>
        <div><strong>Trabajadores / Riesgo ARL:</strong> ${esc(c.workers)} · Clase ${esc(c.risk)} (${state.auditProfile} estándares)</div>
        <div><strong>Responsable SG-SST:</strong> ${esc(c.resp)}</div>
        <div><strong>Representante Legal:</strong> ${esc(c.rep)}</div>
      </div>

      <div class="doc-section-title">1. Resultado Global y Desempeño por Ciclo PHVA</div>
      <p style="font-size:13.5px; line-height:1.55;">
        Evaluando los <strong>${state.auditProfile} Estándares Mínimos</strong> habilitados por la Resolución 0312 de 2019, la empresa obtuvo un cumplimiento de
        <strong>${metrics.score.toFixed(1)}%</strong> en nivel <strong>${metrics.level}</strong>
        (${metrics.cumpleCount} cumplen · ${metrics.noCumpleCount} no cumplen · ${metrics.noAplicaCount} N/A de ${metrics.list.length}).
      </p>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr><th>Fase PHVA</th><th>Cumplen / N.A.</th><th>Total Aplicables</th><th>% Cumplimiento</th></tr>
          </thead>
          <tbody>${phvaRows}</tbody>
        </table>
      </div>

      <div class="doc-section-title">2. Detalle Completo de Estándares Mínimos Evaluados (${metrics.list.length} estándares)</div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr><th>Ítem</th><th>Ciclo</th><th>Estándar Mínimo (Res. 0312)</th><th>Peso</th><th>Estado</th><th>Evidencia / Hallazgo</th></tr>
          </thead>
          <tbody>${allStdRows}</tbody>
        </table>
      </div>

      <div class="doc-section-title">3. Plan de Mejoramiento (Hallazgos en "No cumple")</div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr><th>Ítem</th><th>Estándar</th><th>Hallazgo / Acción Correctiva</th><th>Responsable</th><th>Fecha Cierre</th></tr>
          </thead>
          <tbody>${ncRows}</tbody>
        </table>
      </div>

      ${buildSignatureSlotsHTML()}

      <p style="font-size:11px; color:#64748b; margin-top:20px; border-top:1px solid #e2e8f0; padding-top:8px;">
        Documento generado como apoyo documental para autoevaluación de Estándares Mínimos (Resolución 0312 de 2019). La verificación y firma legal corresponden a la empresa y al responsable del SG-SST.
      </p>`;
  }

  // ==================== EVENTOS GLOBALES ====================
  function bindEvents() {
    document.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    document.body.addEventListener('click', (ev) => {
      const gotoBtn = ev.target.closest('[data-goto]');
      if (gotoBtn) {
        switchTab(gotoBtn.dataset.goto);
        return;
      }

      const profileBtn = ev.target.closest('[data-profile]');
      if (profileBtn) {
        if (profileBtn.disabled) return;
        state.auditProfile = Number(profileBtn.dataset.profile);
        saveState();
        renderAudit();
        showToast(`Perfil cambiado a ${state.auditProfile} Estándares Mínimos.`);
        return;
      }

      const cycleBtn = ev.target.closest('[data-cycle-filter]');
      if (cycleBtn) {
        state.auditCycleFilter = cycleBtn.dataset.cycleFilter;
        document.querySelectorAll('[data-cycle-filter]').forEach((b) =>
          b.classList.toggle('active', b === cycleBtn)
        );
        renderAudit();
        return;
      }

      const statusBtn = ev.target.closest('[data-set-status]');
      if (statusBtn) {
        const id = statusBtn.dataset.setStatus;
        const val = statusBtn.dataset.val;
        const prev = state.auditAnswers[id] || {};
        state.auditAnswers[id] = {
          ...prev,
          status: prev.status === val ? '' : val
        };
        saveState();
        renderAudit();
        return;
      }

      const sigRoleBtn = ev.target.closest('[data-sig-role]');
      if (sigRoleBtn) {
        state.activeSigRole = sigRoleBtn.dataset.sigRole;
        saveState();
        renderSavedSignatures();
        return;
      }

      const quickSignBtn = ev.target.closest('[data-open-quick-sign]');
      if (quickSignBtn) {
        openQuickSignModal(quickSignBtn.dataset.openQuickSign);
        return;
      }

      const pasteDocsBtn = ev.target.closest('[data-paste-to-docs]');
      if (pasteDocsBtn) {
        const key = pasteDocsBtn.dataset.pasteToDocs;
        state.docStamped[key] = true;
        saveState();
        switchTab('pdf');
        showToast('Firma pegada en el acta y lista para PDF.');
        return;
      }

      const delSigBtn = ev.target.closest('[data-delete-sig]');
      if (delSigBtn) {
        const key = delSigBtn.dataset.deleteSig;
        state.signatures[key] = null;
        saveState();
        renderSavedSignatures();
        renderDocumentPreview();
        showToast('Firma eliminada.');
        return;
      }

      const toggleStampBtn = ev.target.closest('[data-toggle-stamp]');
      if (toggleStampBtn) {
        const key = toggleStampBtn.dataset.toggleStamp;
        state.docStamped[key] = !state.docStamped[key];
        saveState();
        renderDocumentPreview();
        showToast(state.docStamped[key] ? 'Firma pegada en el documento.' : 'Firma retirada de esta vista.');
        return;
      }

      const closeModalBtn = ev.target.closest('[data-close-modal]');
      if (closeModalBtn) {
        document.getElementById(closeModalBtn.dataset.closeModal).classList.remove('open');
      }
    });

    // Inputs de texto de empresa (guardado automático al escribir)
    ['co-name', 'co-nit', 'co-sector', 'co-city', 'co-rep', 'co-resp', 'co-license'].forEach((id) => {
      document.getElementById(id).addEventListener('input', () => {
        state.company.name = document.getElementById('co-name').value.trim();
        state.company.nit = document.getElementById('co-nit').value.trim();
        state.company.sector = document.getElementById('co-sector').value.trim();
        state.company.city = document.getElementById('co-city').value.trim();
        state.company.rep = document.getElementById('co-rep').value.trim();
        state.company.resp = document.getElementById('co-resp').value.trim();
        state.company.license = document.getElementById('co-license').value.trim();
        saveState();
        document.getElementById('topbar-company-label').textContent =
          `${state.company.name || 'Auditoría 0312'} · ${state.auditProfile} estándares`;
      });
    });

    // Campos de auditoría (evidencia, hallazgo, responsable, fecha)
    document.body.addEventListener('input', (ev) => {
      const el = ev.target;
      if (el.dataset && el.dataset.stdField && el.dataset.stdId) {
        const id = el.dataset.stdId;
        const field = el.dataset.stdField;
        state.auditAnswers[id] = {
          ...(state.auditAnswers[id] || {}),
          [field]: el.value
        };
        saveState();
      }
    });

    // Actualización automática EN VIVO al cambiar N.º de trabajadores o Nivel de Riesgo ARL
    function handleCompanySizeOrRiskChange(newWorkers, newRisk) {
      if (newWorkers === '' || Number(newWorkers) < 1) return;
      state.company.workers = Math.max(1, Number(newWorkers) || 1);
      state.company.risk = newRisk || 'I';
      applyAutoStandardsFromCompany(true);
    }

    ['input', 'change'].forEach((evt) => {
      document.getElementById('co-workers').addEventListener(evt, (ev) => {
        handleCompanySizeOrRiskChange(ev.target.value, document.getElementById('co-risk').value);
      });
      document.getElementById('audit-workers').addEventListener(evt, (ev) => {
        handleCompanySizeOrRiskChange(ev.target.value, document.getElementById('audit-risk').value);
      });
    });
    document.getElementById('co-risk').addEventListener('change', (ev) => {
      handleCompanySizeOrRiskChange(document.getElementById('co-workers').value, ev.target.value);
    });
    document.getElementById('audit-risk').addEventListener('change', (ev) => {
      handleCompanySizeOrRiskChange(document.getElementById('audit-workers').value, ev.target.value);
    });

    document.getElementById('chk-manual-profile').addEventListener('change', (ev) => {
      state.manualProfileOverride = ev.target.checked;
      if (!state.manualProfileOverride) {
        const rec = getRecommendedStandards(state.company.workers, state.company.risk);
        state.auditProfile = rec.count;
      }
      saveState();
      renderAudit();
      showToast(
        state.manualProfileOverride
          ? 'Modo prueba manual activado.'
          : 'Modo automático Res. 0312 restaurado.'
      );
    });

    document.getElementById('btn-save-company').addEventListener('click', () => {
      state.company = {
        name: document.getElementById('co-name').value.trim() || 'Mi Empresa S.A.S.',
        nit: document.getElementById('co-nit').value.trim(),
        sector: document.getElementById('co-sector').value.trim(),
        workers: Math.max(1, Number(document.getElementById('co-workers').value) || 1),
        risk: document.getElementById('co-risk').value,
        city: document.getElementById('co-city').value.trim(),
        rep: document.getElementById('co-rep').value.trim(),
        resp: document.getElementById('co-resp').value.trim(),
        license: document.getElementById('co-license').value.trim()
      };
      const rec = applyAutoStandardsFromCompany(false);
      renderSavedSignatures();
      showToast(`Datos guardados. Habilitados ${rec.count} estándares (${rec.article}).`);
    });

    // Controles del pad de firma
    document.querySelectorAll('[data-pen-color]').forEach((dot) => {
      dot.addEventListener('click', () => {
        document.querySelectorAll('[data-pen-color]').forEach((d) => d.classList.remove('selected'));
        dot.classList.add('selected');
        mainPad.setColor(dot.dataset.penColor);
        modalPad.setColor(dot.dataset.penColor);
      });
    });

    document.getElementById('pen-width').addEventListener('input', (ev) => {
      mainPad.setLineWidth(ev.target.value);
      modalPad.setLineWidth(ev.target.value);
    });

    document.getElementById('btn-sig-undo').addEventListener('click', () => mainPad.undo());
    document.getElementById('btn-sig-clear').addEventListener('click', () => mainPad.clear());
    document.getElementById('btn-sig-fullscreen').addEventListener('click', () =>
      openQuickSignModal(state.activeSigRole)
    );

    document.getElementById('btn-save-signature').addEventListener('click', () => {
      const dataURL = mainPad.exportTrimmedDataURL();
      if (!dataURL) {
        showToast('Primero traza tu firma en el recuadro con el dedo o mouse.');
        return;
      }
      state.signatures[state.activeSigRole] = dataURL;
      state.docStamped[state.activeSigRole] = true;
      saveState();
      mainPad.clear();
      renderSavedSignatures();
      showToast('✅ Firma guardada y lista para el PDF.');
    });

    document.getElementById('sig-upload-input').addEventListener('change', (ev) => {
      const file = ev.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        state.signatures[state.activeSigRole] = reader.result;
        state.docStamped[state.activeSigRole] = true;
        saveState();
        renderSavedSignatures();
        showToast('Imagen de firma cargada y pegada en el acta.');
      };
      reader.readAsDataURL(file);
      ev.target.value = '';
    });

    // Modal firma grande
    document.getElementById('btn-close-sign-modal').addEventListener('click', closeQuickSignModal);
    document.getElementById('btn-modal-undo').addEventListener('click', () => modalPad.undo());
    document.getElementById('btn-modal-clear').addEventListener('click', () => modalPad.clear());
    document.getElementById('btn-modal-confirm-sign').addEventListener('click', () => {
      const dataURL = modalPad.exportTrimmedDataURL();
      if (!dataURL) {
        showToast('Traza tu firma antes de guardar.');
        return;
      }
      state.signatures[modalSignTargetRole] = dataURL;
      state.docStamped[modalSignTargetRole] = true;
      saveState();
      closeQuickSignModal();
      renderSavedSignatures();
      renderDocumentPreview();
      showToast('✅ Firma capturada y pegada en el documento.');
    });

    // Botones PDF e Imprimir
    document.getElementById('btn-stamp-all-sigs').addEventListener('click', () => {
      if (!state.signatures.responsable && !state.signatures.representante) {
        showToast('Aún no tienes firmas guardadas. Te llevo a Firma.');
        switchTab('firma');
        return;
      }
      state.docStamped.responsable = true;
      state.docStamped.representante = true;
      saveState();
      renderDocumentPreview();
      showToast('✍️ Firmas pegadas en el acta.');
    });

    async function triggerPdfDownload() {
      try {
        showToast('Generando PDF completo con estándares y firmas...');
        const metrics = computeAuditMetrics();
        const result = await window.SGSST_PDF.generateAndDownloadPdf({ state, metrics });
        showToast(`✅ PDF guardado: ${result.filename} (${result.pages} pág.)`);
      } catch (err) {
        console.error(err);
        showToast('No se pudo generar el PDF automáticamente. Usa Imprimir.');
      }
    }

    document.getElementById('btn-download-pdf').addEventListener('click', triggerPdfDownload);
    document.getElementById('btn-audit-download-pdf').addEventListener('click', triggerPdfDownload);

    document.getElementById('btn-print-doc').addEventListener('click', () => {
      renderDocumentPreview();
      window.print();
    });

    // Modales instalar y respaldo
    document.getElementById('btn-install-app').addEventListener('click', () => {
      document.getElementById('modal-install').classList.add('open');
    });
    document.getElementById('btn-backup-menu').addEventListener('click', () => {
      document.getElementById('modal-backup').classList.add('open');
    });

    document.getElementById('btn-export-json').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `respaldo-auditoria-0312-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Respaldo JSON descargado.');
    });

    document.getElementById('input-import-json').addEventListener('change', (ev) => {
      const file = ev.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          state = { ...structuredCloneSafe(DEFAULT_STATE), ...parsed };
          saveState();
          renderAll();
          document.getElementById('modal-backup').classList.remove('open');
          showToast('Respaldo restaurado correctamente.');
        } catch (_) {
          showToast('Archivo de respaldo no válido.');
        }
      };
      reader.readAsText(file);
      ev.target.value = '';
    });

    document.getElementById('btn-reset-all').addEventListener('click', () => {
      if (!confirm('¿Seguro que quieres reiniciar los datos y firmas?')) return;
      state = structuredCloneSafe(DEFAULT_STATE);
      saveState();
      renderAll();
      document.getElementById('modal-backup').classList.remove('open');
      showToast('Datos reiniciados.');
    });

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      document.getElementById('native-install-wrap').style.display = 'block';
    });

    document.getElementById('btn-trigger-pwa-install').addEventListener('click', async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      document.getElementById('native-install-wrap').style.display = 'none';
      document.getElementById('modal-install').classList.remove('open');
    });
  }

  function registerSW() {
    if (
      'serviceWorker' in navigator &&
      (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')
    ) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  function renderAll() {
    renderCompany();
    renderAudit();
    renderSavedSignatures();
    renderDocumentPreview();
  }

  document.addEventListener('DOMContentLoaded', () => {
    bindEvents();
    initSignaturePads();
    renderAll();
    registerSW();
  });
})();

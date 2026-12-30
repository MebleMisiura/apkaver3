const DEFAULT_STATE = {
  city: 'Miejscowość',
  date: '',
  contractNo: '............',
  contractDate: '...............',
  blocks: [
    {
      id: 1,
      cabinets: ['Dolnych', 'Wysokich'],
      frontType: 'Fornir',
      frontMill: 'ramiak 35',
      frontGrain: 'Poziome',
      frontColor: 'Dąb naturalny',
      frontThickness: '18mm',
      corpusType: 'płyta laminowana',
      corpusColor: 'Biały alpejski',
      edgeColor: 'Biały alpejski',
      edgeThickness: '0,8mm',
      drawerColor: 'Antracytowe',
      hdfOption: 'Szare',
      hdfCustom: '',
      innerDrawerColor: 'Nie dotyczy',
      drawerFrontMode: 'corpus',
      drawerFrontCustom: ''
    }
  ],
  countertop: {
    type: 'Laminowany',
    thickness: '38 mm',
    pattern: 'Dąb craft'
  },
  wall: {
    type: 'Jak blat',
    mounting: 'Przed kuchnią',
    pattern: ''
  }
};

let state = structuredClone(DEFAULT_STATE);

function computeDrawerItems(b) {
  if (b.drawerColor === 'Nie dotyczy') return null;
  const hdfVal = b.hdfOption === 'Inny' ? (b.hdfCustom.trim() || 'Inny') : b.hdfOption;
  const items = [
    { label: 'HDF:', value: hdfVal },
    { label: 'Kolor szuflad:', value: b.drawerColor }
  ];
  if (b.innerDrawerColor !== 'Nie dotyczy') {
    items.push({ label: 'Szuflady wewn.:', value: b.innerDrawerColor });
    const df = b.drawerFrontMode === 'corpus'
      ? (b.corpusColor.trim() || 'jak korpus')
      : (b.drawerFrontCustom.trim() || '');
    if (df) items.push({ label: 'Kolor frontów:', value: df });
  }
  return items;
}

function computePlinthRows(blocks) {
  const rows = [];
  for (const b of blocks) {
    const cabs = b.cabinets || [];
    const hasHanging = cabs.includes('Wiszących');
    const hasTall = cabs.includes('Wysokich');
    const others = cabs.filter(c => c !== 'Wiszących');

    // Osobny blok wyłącznie "Wiszących" -> pomijamy w całości
    if (cabs.length === 1 && hasHanging) continue;

    let scopeLabel = '';
    if (hasHanging && others.length > 0) {
      // Blok mieszany z "Wiszącymi" -> tylko dla szafek wysokich (jeśli występują)
      scopeLabel = hasTall ? 'dla szafek wysokich' : '';
    } else if (others.length > 0) {
      scopeLabel = `Dla szafek ${others.join(', ')}`;
    }

    if (!scopeLabel) continue;

    rows.push({
      scope: scopeLabel,
      type: b.frontType || '',
      color: b.frontColor || ''
    });
  }
  return rows;
}

function computeWallRow(wall, countertop) {
  if (wall.type === 'Jak blat') {
    if (countertop.type === 'Laminowany') {
      const pattern = (countertop.pattern || '').trim();
      return {
        label: 'Ściany',
        items: [
          { label: 'Rodzaj:', value: 'Płyta Splashback 10mm' },
          ...(pattern ? [{ label: 'Wzór:', value: pattern }] : [])
        ]
      };
    }
    return {
      label: 'Ściany',
      items: [{ label: 'Rodzaj:', value: `Jak blat (${countertop.type})` }]
    };
  }
  if (wall.type === 'Płyta Splashback 10mm') {
    const pattern = (wall.pattern || '').trim();
    return {
      label: 'Ściany',
      items: [
        { label: 'Rodzaj:', value: 'Płyta Splashback 10mm' },
        ...(pattern ? [{ label: 'Wzór:', value: pattern }] : [{ label: 'Wzór:', value: '............' }])
      ]
    };
  }
  if (wall.type === 'Glazura') {
    return {
      label: 'Ściany',
      items: [
        { label: 'Rodzaj:', value: 'Glazura' },
        { label: 'Montaż:', value: wall.mounting }
      ]
    };
  }
  return {
    label: 'Ściany',
    items: [{ label: 'Rodzaj:', value: 'Inne - po stronie inwestora' }]
  };
}

function renderKv(items) {
  return `<div class="kv-line">${items.map(it =>
    `<span class="kv"><span class="kv-label">${escapeHtml(it.label)}</span> ${escapeHtml(it.value)}</span>`
  ).join('')}</div>`;
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function syncCountertopControls() {
  const t = state.countertop.type;
  const thickSelect = document.getElementById('countertopThickness');
  const thickWrap = document.getElementById('countertopThicknessWrap');
  const patternWrap = document.getElementById('countertopPatternWrap');

  if (t === 'Laminowany') {
    thickWrap.classList.remove('hidden');
    patternWrap.classList.remove('hidden');
    setSelectOptions(thickSelect, ['38 mm', '28 mm'], state.countertop.thickness);
    if (!['38 mm', '28 mm'].includes(state.countertop.thickness)) state.countertop.thickness = '38 mm';
  } else if (t === 'HPL') {
    thickWrap.classList.add('hidden');
    patternWrap.classList.remove('hidden');
    state.countertop.thickness = '12 mm';
  } else {
    thickWrap.classList.remove('hidden');
    patternWrap.classList.add('hidden');
    setSelectOptions(thickSelect, ['30 mm', '20 mm'], state.countertop.thickness);
    if (!['30 mm', '20 mm'].includes(state.countertop.thickness)) state.countertop.thickness = '30 mm';
  }
}

function syncWallControls() {
  const w = state.wall.type;
  const mountWrap = document.getElementById('wallMountingWrap');
  const patternWrap = document.getElementById('wallPatternWrap');

  mountWrap.classList.toggle('hidden', w !== 'Glazura');
  patternWrap.classList.toggle('hidden', w !== 'Płyta Splashback 10mm');
}

function setSelectOptions(selectEl, values, current) {
  selectEl.innerHTML = values.map(v => `<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`).join('');
  selectEl.value = values.includes(current) ? current : values[0];
}

function renderBlocksEditor() {
  const wrap = document.getElementById('blocksEditor');
  wrap.innerHTML = state.blocks.map((b, idx) => {
    const showDrawerFront = b.drawerColor !== 'Nie dotyczy' && b.innerDrawerColor !== 'Nie dotyczy';
    const cabOptions = ['Dolnych', 'Wysokich', 'Wiszących'];
    return `
      <div class="block-card" data-id="${b.id}">
        <div class="block-card-head">
          <span>Blok #${idx + 1}</span>
          ${state.blocks.length > 1 ? `<button type="button" class="btn btn-ghost del-block-btn" data-id="${b.id}">Usuń</button>` : ''}
        </div>
        <div class="grid-2">
          ${cabOptions.map(c => `
            <label style="flex-direction:row;align-items:center;gap:6px;margin:0">
              <input type="checkbox" class="cab-check" data-id="${b.id}" value="${c}" ${b.cabinets.includes(c) ? 'checked' : ''} />
              ${c}
            </label>
          `).join('')}
        </div>
        <div class="grid-2">
          <label>Rodzaj frontów
            <input type="text" class="b-field" data-id="${b.id}" data-key="frontType" value="${escapeHtml(b.frontType)}" />
          </label>
          <label>Kolor frontów
            <input type="text" class="b-field" data-id="${b.id}" data-key="frontColor" value="${escapeHtml(b.frontColor)}" />
          </label>
        </div>
        <div class="grid-2">
          <label>Szuflady
            <select class="b-field" data-id="${b.id}" data-key="drawerColor">
              ${['Antracytowe', 'Białe', 'Szare', 'Nie dotyczy'].map(v =>
                `<option value="${v}" ${b.drawerColor === v ? 'selected' : ''}>${v}</option>`
              ).join('')}
            </select>
          </label>
          <label>Szuflady wewnętrzne
            <select class="b-field" data-id="${b.id}" data-key="innerDrawerColor">
              ${['Nie dotyczy', 'Antracytowe', 'Białe', 'Szare'].map(v =>
                `<option value="${v}" ${b.innerDrawerColor === v ? 'selected' : ''}>${v}</option>`
              ).join('')}
            </select>
          </label>
        </div>
        ${showDrawerFront ? `
          <label>Kolor frontów (szuflady)
            <input type="text" class="b-field" data-id="${b.id}" data-key="drawerFrontCustom" value="${escapeHtml(b.drawerFrontCustom)}" />
          </label>
        ` : ''}
      </div>
    `;
  }).join('');
}

function renderPreview() {
  const dateText = state.date ? `${state.city}, ${state.date}` : `${state.city}, dnia`;
  document.getElementById('docDateLine').textContent = dateText;
  document.getElementById('docSubtitle').textContent =
    `Specyfikacja do umowy ${state.contractNo || '............'} z dnia ${state.contractDate || '...............'}`;

  const blocksContainer = document.getElementById('blocksContainer');
  blocksContainer.innerHTML = state.blocks.map(b => {
    const drawerItems = computeDrawerItems(b);
    const cabText = (b.cabinets || []).join(', ') || '—';
    return `
      <section class="card">
        <div class="card-header">Fronty / korpusy dla szafek: ${escapeHtml(cabText)}</div>
        <table class="spec-table">
          <tbody>
            <tr>
              <th>Fronty</th>
              <td>${renderKv([
                { label: 'Rodzaj frontów:', value: b.frontType },
                { label: 'Frez:', value: b.frontMill },
                { label: 'Usłojenie:', value: b.frontGrain },
                { label: 'Kolor:', value: b.frontColor },
                { label: 'Grubość:', value: b.frontThickness }
              ])}</td>
            </tr>
            <tr>
              <th>Korpusy</th>
              <td>${renderKv([
                { label: 'Korpusy:', value: b.corpusType },
                { label: 'Kolor:', value: b.corpusColor },
                { label: 'Okleina:', value: b.edgeColor },
                { label: 'Grubość okleiny:', value: b.edgeThickness }
              ])}</td>
            </tr>
            ${drawerItems ? `
              <tr>
                <th>Szuflady i HDF</th>
                <td>${renderKv(drawerItems)}</td>
              </tr>
            ` : ''}
          </tbody>
        </table>
      </section>
    `;
  }).join('');

  // Blaty / Cokoły / Ściany
  const ct = state.countertop;
  const ctItems = [{ label: 'Rodzaj:', value: ct.type }];
  if (ct.type === 'Laminowany') {
    ctItems.push({ label: 'Grubość:', value: ct.thickness });
    ctItems.push({ label: 'Wzór:', value: (ct.pattern || '').trim() || '............' });
  } else if (ct.type === 'HPL') {
    ctItems.push({ label: 'Grubość:', value: '12 mm' });
    ctItems.push({ label: 'Wzór:', value: (ct.pattern || '').trim() || '............' });
  } else {
    ctItems.push({ label: 'Grubość:', value: ct.thickness });
    ctItems.push({ label: 'Wzór i montaż:', value: 'Po stronie inwestora' });
  }

  const plinthRows = computePlinthRows(state.blocks);
  const wallRow = computeWallRow(state.wall, ct);

  const finishesBody = document.getElementById('finishesTableBody');
  finishesBody.innerHTML = `
    <tr>
      <th>Blaty</th>
      <td>${renderKv(ctItems)}</td>
    </tr>
    ${plinthRows.map(p => `
      <tr>
        <th>Cokoły</th>
        <td>${renderKv([
          { label: p.scope, value: '' },
          { label: 'Rodzaj:', value: p.type },
          { label: 'Kolor:', value: p.color }
        ].filter(x => x.value !== '' || x.label === p.scope))}</td>
      </tr>
    `).join('')}
    <tr>
      <th>${escapeHtml(wallRow.label)}</th>
      <td>${renderKv(wallRow.items)}</td>
    </tr>
  `;

  const plinthEditor = document.getElementById('plinthPreviewEditor');
  plinthEditor.innerHTML = plinthRows.length
    ? plinthRows.map(p => `<div><strong>${escapeHtml(p.scope)}</strong> — Rodzaj: ${escapeHtml(p.type)}, Kolor: ${escapeHtml(p.color)}</div>`).join('')
    : '<div>Brak cokołów do wyświetlenia</div>';
}

function bindEvents() {
  document.getElementById('cityInput').addEventListener('input', e => { state.city = e.target.value; renderPreview(); });
  document.getElementById('dateInput').addEventListener('input', e => { state.date = e.target.value; renderPreview(); });
  document.getElementById('contractNoInput').addEventListener('input', e => { state.contractNo = e.target.value; renderPreview(); });
  document.getElementById('contractDateInput').addEventListener('input', e => { state.contractDate = e.target.value; renderPreview(); });

  document.getElementById('countertopType').addEventListener('change', e => {
    state.countertop.type = e.target.value;
    syncCountertopControls();
    renderPreview();
  });
  document.getElementById('countertopThickness').addEventListener('change', e => {
    state.countertop.thickness = e.target.value;
    renderPreview();
  });
  document.getElementById('countertopPattern').addEventListener('input', e => {
    state.countertop.pattern = e.target.value;
    renderPreview();
  });

  document.getElementById('wallType').addEventListener('change', e => {
    state.wall.type = e.target.value;
    syncWallControls();
    renderPreview();
  });
  document.getElementById('wallMounting').addEventListener('change', e => {
    state.wall.mounting = e.target.value;
    renderPreview();
  });
  document.getElementById('wallPattern').addEventListener('input', e => {
    state.wall.pattern = e.target.value;
    renderPreview();
  });

  document.getElementById('addBlockBtn').addEventListener('click', () => {
    const nextId = Math.max(0, ...state.blocks.map(b => b.id)) + 1;
    state.blocks.push({
      id: nextId,
      cabinets: ['Wiszących'],
      frontType: 'Laminat',
      frontMill: 'brak',
      frontGrain: 'Pionowe',
      frontColor: 'Biały połysk',
      frontThickness: '18mm',
      corpusType: 'płyta laminowana',
      corpusColor: 'Biały alpejski',
      edgeColor: 'Biały alpejski',
      edgeThickness: '0,8mm',
      drawerColor: 'Nie dotyczy',
      hdfOption: 'Szare',
      hdfCustom: '',
      innerDrawerColor: 'Nie dotyczy',
      drawerFrontMode: 'corpus',
      drawerFrontCustom: ''
    });
    renderBlocksEditor();
    renderPreview();
  });

  document.getElementById('blocksEditor').addEventListener('change', e => {
    const id = Number(e.target.dataset.id);
    const block = state.blocks.find(b => b.id === id);
    if (!block) return;

    if (e.target.classList.contains('cab-check')) {
      const val = e.target.value;
      if (e.target.checked && !block.cabinets.includes(val)) block.cabinets.push(val);
      if (!e.target.checked) block.cabinets = block.cabinets.filter(c => c !== val);
      renderPreview();
    } else if (e.target.classList.contains('b-field')) {
      const key = e.target.dataset.key;
      block[key] = e.target.value;
      renderBlocksEditor();
      renderPreview();
    }
  });

  document.getElementById('blocksEditor').addEventListener('input', e => {
    if (!e.target.classList.contains('b-field')) return;
    const id = Number(e.target.dataset.id);
    const block = state.blocks.find(b => b.id === id);
    if (!block) return;
    block[e.target.dataset.key] = e.target.value;
    renderPreview();
  });

  document.getElementById('blocksEditor').addEventListener('click', e => {
    if (!e.target.classList.contains('del-block-btn')) return;
    const id = Number(e.target.dataset.id);
    state.blocks = state.blocks.filter(b => b.id !== id);
    renderBlocksEditor();
    renderPreview();
  });

  document.getElementById('printBtn').addEventListener('click', () => window.print());
  document.getElementById('exportJsonBtn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'specyfikacja-kuchnia.json';
    a.click();
    URL.revokeObjectURL(url);
  });
  document.getElementById('resetBtn').addEventListener('click', () => {
    state = structuredClone(DEFAULT_STATE);
    syncCountertopControls();
    syncWallControls();
    renderBlocksEditor();
    renderPreview();
  });
}

syncCountertopControls();
syncWallControls();
bindEvents();
renderBlocksEditor();
renderPreview();

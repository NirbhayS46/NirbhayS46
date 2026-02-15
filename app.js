const dom = {
  avatarUpload: document.getElementById('avatarUpload'),
  avatarPreview: document.getElementById('avatarPreview'),
  tryOnAvatar: document.getElementById('tryOnAvatar'),
  emptyState: document.getElementById('emptyState'),
  stageFallback: document.getElementById('stageFallback'),
  stylePersona: document.getElementById('stylePersona'),
  bodyFrame: document.getElementById('bodyFrame'),
  occasion: document.getElementById('occasion'),
  generateTwin: document.getElementById('generateTwin'),
  statusMessage: document.getElementById('statusMessage'),
  twinResult: document.getElementById('twinResult'),
  twinTraits: document.getElementById('twinTraits'),
  twinId: document.getElementById('twinId'),
  modelCard: document.getElementById('modelCard'),
  outfitList: document.getElementById('outfitList'),
  outfitOverlay: document.getElementById('outfitOverlay'),
  fitNotes: document.getElementById('fitNotes')
};

const outfits = [
  {
    name: 'Urban Layered Set',
    colors: ['#58a6ff', '#2ea043'],
    insight: 'Great for street-ready layering. Balanced shoulder structure with waist definition.'
  },
  {
    name: 'Monochrome Evening',
    colors: ['#f1f5f9', '#6b7280'],
    insight: 'Clean formal silhouette with visual lengthening and elegant evening presence.'
  },
  {
    name: 'Summer Pastel Drop',
    colors: ['#f9a8d4', '#fde68a'],
    insight: 'Breathable and soft aesthetic. Ideal for daytime outings and relaxed events.'
  },
  {
    name: 'Sport Luxe Active',
    colors: ['#fb7185', '#f59e0b'],
    insight: 'Performance-forward fit with flexibility and high-motion comfort.'
  }
];

const state = {
  imageUrl: localStorage.getItem('styletwin:image') || '',
  selectedOutfitIndex: null
};

function setStatus(text, type = '') {
  dom.statusMessage.textContent = text;
  dom.statusMessage.classList.remove('ok', 'warn');
  if (type) dom.statusMessage.classList.add(type);
}

function generateTwinId() {
  return `ST-${Math.floor(100000 + Math.random() * 900000)}`;
}

function renderImageTargets(imageUrl) {
  if (!imageUrl) return;

  dom.avatarPreview.src = imageUrl;
  dom.tryOnAvatar.src = imageUrl;
  dom.avatarPreview.style.display = 'block';
  dom.tryOnAvatar.style.display = 'block';
  dom.emptyState.style.display = 'none';
}

function updateTwinCard(style) {
  const glowColors = {
    minimal: ['#7dd3fc', '#99f6e4'],
    streetwear: ['#58a6ff', '#2ea043'],
    luxury: ['#fde68a', '#f5d0fe'],
    sporty: ['#fb7185', '#f59e0b']
  };

  const [a, b] = glowColors[style];
  dom.modelCard.style.background = `linear-gradient(120deg, ${a}22, #111a33 40%, ${b}22)`;
}

function renderOutfits() {
  dom.outfitList.innerHTML = '';

  outfits.forEach((outfit, index) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'outfit';
    btn.innerHTML = `
      <p class="outfit-title">${outfit.name}</p>
      <div class="swatches">
        <span class="swatch" style="background:${outfit.colors[0]}"></span>
        <span class="swatch" style="background:${outfit.colors[1]}"></span>
      </div>
    `;

    btn.addEventListener('click', () => selectOutfit(index));
    dom.outfitList.appendChild(btn);
  });
}

function selectOutfit(index) {
  if (!state.imageUrl) {
    setStatus('Upload an image and generate your AI twin first.', 'warn');
    return;
  }

  state.selectedOutfitIndex = index;

  document.querySelectorAll('.outfit').forEach((el, idx) => {
    el.classList.toggle('active', idx === index);
  });

  const current = outfits[index];
  const [primary, secondary] = current.colors;

  dom.outfitOverlay.innerHTML = `
    <defs>
      <linearGradient id="fitGradient" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${primary}" stop-opacity="0.72"></stop>
        <stop offset="100%" stop-color="${secondary}" stop-opacity="0.56"></stop>
      </linearGradient>
    </defs>
    <path d="M85 120 L215 120 L240 230 L200 355 L100 355 L60 230 Z" fill="url(#fitGradient)"></path>
    <rect x="112" y="88" width="76" height="58" rx="24" fill="${secondary}" opacity="0.55"></rect>
  `;

  dom.fitNotes.innerHTML = `<h3>Fit Insights</h3><p>${current.insight}</p>`;
  setStatus(`Applied: ${current.name}`, 'ok');
}

function handleUpload(event) {
  const file = event.target.files?.[0];
  if (!file) return;

  if (file.size > 10 * 1024 * 1024) {
    setStatus('Image is too large. Please choose a file under 10MB.', 'warn');
    return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    state.imageUrl = e.target?.result;
    localStorage.setItem('styletwin:image', state.imageUrl);
    renderImageTargets(state.imageUrl);
    dom.stageFallback.style.display = 'none';
    setStatus('Image uploaded successfully. Configure options and generate your twin.', 'ok');
  };
  reader.readAsDataURL(file);
}

function generateTwin() {
  if (!state.imageUrl) {
    setStatus('Please upload an image first.', 'warn');
    return;
  }

  dom.generateTwin.disabled = true;
  dom.generateTwin.textContent = 'Generating...';
  setStatus('Running AI twin creation pipeline...', '');

  const style = dom.stylePersona.value;
  const frame = dom.bodyFrame.value;
  const occasion = dom.occasion.value;

  setTimeout(() => {
    dom.twinTraits.textContent = `${style} persona • ${frame} frame • optimized for ${occasion}`;
    dom.twinId.textContent = `Twin ID: ${generateTwinId()}`;
    dom.twinResult.classList.remove('hidden');
    dom.stageFallback.style.display = 'none';
    updateTwinCard(style);

    setStatus('AI Twin generated. Start trying outfits now.', 'ok');
    dom.generateTwin.disabled = false;
    dom.generateTwin.textContent = 'Generate AI Twin';
  }, 700);
}

function boot() {
  renderOutfits();

  dom.avatarUpload.addEventListener('change', handleUpload);
  dom.generateTwin.addEventListener('click', generateTwin);

  if (state.imageUrl) {
    renderImageTargets(state.imageUrl);
    dom.stageFallback.style.display = 'none';
    setStatus('Restored your last uploaded image.', 'ok');
  }
}

boot();

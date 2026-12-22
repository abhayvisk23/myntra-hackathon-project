// Bespoke garment flat-lay SVG renderer so every SKU renders crisply offline and online

export function renderGarmentSvg(product) {
  if (!product) return '';
  if (product.image) {
    return `<img class="garment-photo" src="${product.image}" alt="${product.brand} ${product.name}" loading="lazy" />`;
  }
  const c = product.colorHex || '#7D9681';
  const a = product.accentHex || '#282C3F';
  const type = product.silhouette || 'shirt';

  if (type === 'kurta') {
    return `
      <svg viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M62 24 L90 36 L118 24 L152 52 L138 78 L124 68 L124 156 L56 156 L56 68 L42 78 L28 52 Z" fill="${c}" stroke="${a}" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M90 36 V82" stroke="${a}" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M74 28 Q90 48 106 28" stroke="${a}" stroke-width="2.5" fill="none"/>
        <circle cx="90" cy="49" r="2.3" fill="${a}"/>
        <circle cx="90" cy="60" r="2.3" fill="${a}"/>
        <circle cx="90" cy="71" r="2.3" fill="${a}"/>
        <path d="M56 144 H124" stroke="${a}" stroke-width="1.8" stroke-dasharray="4 3" opacity="0.65"/>
      </svg>`;
  }

  if (type === 'polo') {
    return `
      <svg viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M62 28 L90 40 L118 28 L154 56 L138 84 L124 72 L124 150 L56 150 L56 72 L42 84 L26 56 Z" fill="${c}" stroke="${a}" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M68 28 L90 50 L112 28" fill="${a}" opacity="0.22"/>
        <path d="M90 40 V74" stroke="${a}" stroke-width="2.5"/>
        <rect x="100" y="66" width="14" height="14" rx="2" stroke="${a}" stroke-width="1.6" opacity="0.5"/>
      </svg>`;
  }

  if (type === 'shirt') {
    return `
      <svg viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M64 24 L90 38 L116 24 L152 50 L138 82 L124 70 L124 152 L56 152 L56 70 L42 82 L28 50 Z" fill="${c}" stroke="${a}" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M64 24 L90 48 L116 24" stroke="${a}" stroke-width="2.5" fill="none"/>
        <path d="M90 48 V152" stroke="${a}" stroke-width="1.8" opacity="0.55"/>
        <circle cx="90" cy="66" r="2.2" fill="${a}"/>
        <circle cx="90" cy="88" r="2.2" fill="${a}"/>
        <circle cx="90" cy="110" r="2.2" fill="${a}"/>
        <circle cx="90" cy="132" r="2.2" fill="${a}"/>
        <path d="M101 66 H115 V80 H101 Z" stroke="${a}" stroke-width="1.6" opacity="0.5"/>
      </svg>`;
  }

  if (type === 'trouser' || type === 'denim') {
    return `
      <svg viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M52 24 H128 L136 156 H102 L90 78 L78 156 H44 Z" fill="${c}" stroke="${a}" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M52 38 H128" stroke="${a}" stroke-width="2" opacity="0.6"/>
        <path d="M90 38 V72" stroke="${a}" stroke-width="2" opacity="0.5"/>
        <path d="M56 42 Q66 56 54 64" stroke="${a}" stroke-width="1.8" opacity="0.6"/>
        <path d="M124 42 Q114 56 126 64" stroke="${a}" stroke-width="1.8" opacity="0.6"/>
      </svg>`;
  }

  if (type === 'sneaker') {
    return `
      <svg viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M26 116 C26 94 46 82 64 70 L84 86 C106 86 130 96 150 106 C158 110 158 126 148 128 H32 C26 128 26 122 26 116 Z" fill="${c}" stroke="${a}" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M28 124 H152" stroke="${a}" stroke-width="5" stroke-linecap="round"/>
        <path d="M74 78 L88 90 M84 74 L98 86" stroke="${a}" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M52 106 Q92 98 134 112" stroke="${a}" stroke-width="2" opacity="0.4"/>
      </svg>`;
  }

  if (type === 'watch') {
    return `
      <svg viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="74" y="20" width="32" height="140" rx="8" fill="${c}" stroke="${a}" stroke-width="2.5"/>
        <circle cx="90" cy="90" r="36" fill="#FFFFFF" stroke="${a}" stroke-width="4"/>
        <circle cx="90" cy="90" r="30" stroke="${c}" stroke-width="1.5" opacity="0.6"/>
        <path d="M90 90 V68 M90 90 L106 98" stroke="${a}" stroke-width="3" stroke-linecap="round"/>
        <circle cx="90" cy="90" r="3.5" fill="${a}"/>
      </svg>`;
  }

  if (type === 'bag') {
    return `
      <svg viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M62 66 C62 36 118 36 118 66" stroke="${a}" stroke-width="3.5" fill="none"/>
        <rect x="34" y="66" width="112" height="82" rx="14" fill="${c}" stroke="${a}" stroke-width="2.5"/>
        <path d="M34 94 Q90 116 146 94" stroke="${a}" stroke-width="2.5" fill="none"/>
        <rect x="82" y="96" width="16" height="12" rx="3" fill="${a}"/>
      </svg>`;
  }

  // Default leather loafer / mojari shoe
  return `
    <svg viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M28 114 C28 96 42 84 62 78 L86 92 C110 92 136 98 152 110 C158 115 156 126 146 128 H34 C28 128 28 122 28 114 Z" fill="${c}" stroke="${a}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M28 128 H150" stroke="${a}" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M66 90 Q90 100 114 96" stroke="${a}" stroke-width="2.5" opacity="0.65"/>
    </svg>`;
}

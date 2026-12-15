// Modern Minimalist Speech-Bubble Mascot ("Luma") — sleek coral-red app style

export function renderMascot(mood = 'idle', size = 64) {
  let eyes = `
    <circle cx="50" cy="58" r="5.6" fill="#0F172A"/>
    <circle cx="78" cy="58" r="5.6" fill="#0F172A"/>
    <circle cx="52" cy="56" r="2" fill="#FFFFFF"/>
    <circle cx="80" cy="56" r="2" fill="#FFFFFF"/>
  `;
  let mouth = `<path d="M55 70 Q64 78 73 70" fill="none" stroke="#0F172A" stroke-width="4.2" stroke-linecap="round"/>`;
  let extra = '';

  if (mood === 'happy' || mood === 'excited') {
    eyes = `
      <path d="M43 58 Q50 50 57 58" fill="none" stroke="#0F172A" stroke-width="4.4" stroke-linecap="round"/>
      <path d="M71 58 Q78 50 85 58" fill="none" stroke="#0F172A" stroke-width="4.4" stroke-linecap="round"/>
    `;
    mouth = `<path d="M52 69 Q64 82 76 69 Z" fill="#0F172A"/>`;
    if (mood === 'excited') {
      extra = `<circle cx="104" cy="26" r="6" fill="#FDE047"/><circle cx="22" cy="30" r="4.5" fill="#FDA4AF"/>`;
    }
  } else if (mood === 'sad') {
    eyes = `
      <circle cx="50" cy="60" r="5.2" fill="#0F172A"/>
      <circle cx="78" cy="60" r="5.2" fill="#0F172A"/>
      <path d="M42 50 L55 54" stroke="#0F172A" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M86 50 L73 54" stroke="#0F172A" stroke-width="3.4" stroke-linecap="round"/>
    `;
    mouth = `<path d="M55 77 Q64 69 73 77" fill="none" stroke="#0F172A" stroke-width="4" stroke-linecap="round"/>`;
  } else if (mood === 'thinking') {
    mouth = `<circle cx="67" cy="73" r="4" fill="#0F172A"/>`;
    extra = `<circle cx="102" cy="28" r="5" fill="#CBD5E1"/><circle cx="110" cy="18" r="3" fill="#CBD5E1"/>`;
  }

  return `
    <svg class="mascot-svg mascot-${mood}" width="${size}" height="${size}" viewBox="0 0 128 128" aria-hidden="true">
      <defs>
        <linearGradient id="lumaBubble" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FB7185"/>
          <stop offset="100%" stop-color="#E11D48"/>
        </linearGradient>
      </defs>
      <!-- Outer soft coral badge -->
      <path d="M22 60 C22 33, 40 18, 64 18 C88 18, 106 33, 106 60 C106 87, 88 102, 64 102 L44 102 L24 114 L30 93 C25 84, 22 73, 22 60 Z" fill="url(#lumaBubble)"/>
      <!-- Inner clean white face -->
      <ellipse cx="64" cy="61" rx="34" ry="30" fill="#FFFFFF"/>
      <!-- Soft blush -->
      <ellipse cx="42" cy="67" rx="5.2" ry="3" fill="#FDA4AF" opacity="0.8"/>
      <ellipse cx="86" cy="67" rx="5.2" ry="3" fill="#FDA4AF" opacity="0.8"/>
      ${eyes}
      ${mouth}
      ${extra}
    </svg>
  `;
}

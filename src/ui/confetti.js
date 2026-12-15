// Lightweight Flagship Confetti Burst (zero dependencies)

export function launchConfetti(count = 46) {
  const colors = ['#E11D48', '#FB7185', '#10B981', '#F59E0B', '#3B82F6', '#8B5CF6'];
  const container = document.createElement('div');
  container.className = 'confetti-layer';
  document.body.appendChild(container);

  for (let i = 0; i < count; i++) {
    const piece = document.createElement('span');
    piece.className = 'confetti-piece';
    const left = 10 + Math.random() * 80;
    const delay = Math.random() * 0.25;
    const dur = 1.4 + Math.random() * 1.1;
    const size = 6 + Math.random() * 6;
    const drift = (Math.random() - 0.5) * 160;
    piece.style.cssText = `
      left: ${left}%;
      width: ${size}px;
      height: ${size * 1.4}px;
      background: ${colors[i % colors.length]};
      animation-duration: ${dur}s;
      animation-delay: ${delay}s;
      --drift: ${drift}px;
    `;
    container.appendChild(piece);
  }

  setTimeout(() => container.remove(), 2800);
}

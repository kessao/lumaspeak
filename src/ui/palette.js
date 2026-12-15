// Flagship Cmd+K Command Palette & Universal Search
import { DUO_LESSONS } from '../data/duo_lessons.js';
import { pick } from '../i18n/translations.js';
import { icon } from './icons.js';

export function openCommandPalette(overlay, { lessons, lang, onSelectLesson, onNavigate, onStartBlitz, onOpenGate }) {
  overlay.classList.remove('hidden');
  let q = '';

  const actions = [
    { kind: 'nav', id: 'home', ico: 'home', label: lang === 'vi' ? 'Trang chủ' : 'Главная', sub: 'Dashboard' },
    { kind: 'nav', id: 'map', ico: 'map', label: lang === 'vi' ? 'Lộ trình học' : 'Карта курса', sub: 'A0–A2' },
    { kind: 'nav', id: 'duo', ico: 'users', label: lang === 'vi' ? 'Bài học đôi' : 'Совместные уроки', sub: `${DUO_LESSONS.length} dialogues` },
    { kind: 'nav', id: 'chat', ico: 'chat', label: lang === 'vi' ? 'Chat dịch tự động' : 'Чат с автопереводчиком', sub: 'RU ↔ VI + EN' },
    { kind: 'nav', id: 'review', ico: 'brain', label: lang === 'vi' ? 'Ôn tập SRS & Shadowing' : 'Повторение SRS и Shadowing', sub: 'SM-2' },
    { kind: 'nav', id: 'dictionary', ico: 'book', label: lang === 'vi' ? 'Sổ tay, Bảng thì & Động từ BQT' : 'Шпаргалки, Времена и Глаголы', sub: 'Reference' },
    { kind: 'blitz', id: 'blitz60', ico: 'timer', label: lang === 'vi' ? 'Đua tốc độ 60 giây' : 'Спринт 60 секунд', sub: 'Arcade' },
    { kind: 'gate', id: 'gate', ico: 'switchUser', label: lang === 'vi' ? 'Đổi hồ sơ (Alex / Miu)' : 'Сменить профиль (Alex / Miu)', sub: 'Profile' },
    ...lessons.map((l) => ({
      kind: 'lesson',
      lesson: l,
      ico: l.isBoss ? 'crown' : 'play',
      label: `${lang === 'vi' ? 'Bài' : 'Урок'} ${l.number}: ${pick(l.title, lang)}`,
      sub: pick(l.subtitle, lang)
    }))
  ];

  function close() {
    window.removeEventListener('keydown', onKey);
    overlay.classList.add('hidden');
    overlay.innerHTML = '';
  }

  function onKey(e) {
    if (e.key === 'Escape') close();
  }
  window.addEventListener('keydown', onKey);

  function draw() {
    const low = q.trim().toLowerCase();
    const filtered = actions.filter((a) =>
      !low || a.label.toLowerCase().includes(low) || a.sub.toLowerCase().includes(low)
    ).slice(0, 12);

    overlay.innerHTML = `
      <div class="palette-backdrop" id="palette-bg">
        <div class="palette-modal">
          <div class="palette-input-row">
            ${icon('search', 18)}
            <input type="text" id="palette-input" class="palette-input" placeholder="${lang === 'vi' ? 'Tìm bài học, tính năng, ngữ pháp...' : 'Поиск урока, функции или раздела...'}" value="${q.replace(/"/g, '&quot;')}" autocomplete="off" />
            <kbd class="kbd-hint">ESC</kbd>
          </div>
          <div class="palette-list">
            ${filtered.map((item, i) => `
              <button class="palette-item" data-pal-idx="${i}">
                <span class="icon-badge">${icon(item.ico, 16)}</span>
                <div class="pal-text">
                  <div class="pal-label">${item.label}</div>
                  <div class="pal-sub">${item.sub}</div>
                </div>
                ${icon('chevronRight', 15)}
              </button>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    overlay.querySelector('#palette-bg').addEventListener('click', (e) => {
      if (e.target.id === 'palette-bg') close();
    });

    const inp = overlay.querySelector('#palette-input');
    inp.focus();
    inp.setSelectionRange(inp.value.length, inp.value.length);
    inp.addEventListener('input', (e) => { q = e.target.value; draw(); });

    overlay.querySelectorAll('[data-pal-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = filtered[Number(btn.dataset.palIdx)];
        close();
        if (!item) return;
        if (item.kind === 'nav') onNavigate(item.id);
        else if (item.kind === 'lesson') onSelectLesson(item.lesson);
        else if (item.kind === 'blitz') onStartBlitz();
        else if (item.kind === 'gate') onOpenGate();
      });
    });
  }

  draw();
}

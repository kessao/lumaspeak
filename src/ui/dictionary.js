import { IRREGULAR_VERBS, TENSE_MATRIX } from '../data/extras.js';
import { speakEnglish, playClick } from '../engine/audio.js';
import { t, pick } from '../i18n/translations.js';
import { icon, lessonIcon } from './icons.js';

export function renderDictionaryView(container, { profile, lessons, lang, onSaveVocab, onRemoveVocab, onPracticeSaved }) {
  let query = '';
  let mode = 'grammar'; // 'grammar' | 'phrases' | 'verbs' | 'tenses' | 'saved'
  let tenseWhen = 'usually';
  let tenseForm = 'pos';

  function draw() {
    const q = query.trim().toLowerCase();
    const saved = profile.savedVocab || [];

    const filteredLessons = lessons.filter((l) => {
      if (!q) return true;
      return (
        pick(l.title, lang).toLowerCase().includes(q) ||
        pick(l.subtitle, lang).toLowerCase().includes(q) ||
        (l.theory?.formula || '').toLowerCase().includes(q) ||
        pick(l.theory?.summary, lang).toLowerCase().includes(q)
      );
    });

    const allPhrases = [];
    for (const l of lessons) {
      for (const ex of l.exercises) {
        const prompt = pick(ex, lang);
        if (!q || ex.en.toLowerCase().includes(q) || prompt.toLowerCase().includes(q)) {
          allPhrases.push({ ...ex, prompt, lessonNum: l.number });
        }
      }
    }

    const filteredVerbs = IRREGULAR_VERBS.filter((v) =>
      !q || v.v1.includes(q) || v.v2.includes(q) || v.v3.includes(q) || v.ru.toLowerCase().includes(q) || v.vi.toLowerCase().includes(q)
    );

    const tenseData = TENSE_MATRIX[tenseWhen];
    const tenseCell = tenseData[tenseForm];

    container.innerHTML = `
      <div class="page-narrow">
        <div class="page-header">
          <div>
            <h1><span class="icon-badge icon-badge-blue">${icon('book', 20)}</span> ${t(lang, 'dictTitle')}</h1>
            <p class="muted">${t(lang, 'dictSub')}</p>
          </div>
        </div>

        <div class="toolbar-row">
          <div class="segmented segmented-scroll">
            <button class="seg-btn ${mode === 'grammar' ? 'active' : ''}" data-mode="grammar">${icon('book', 14)} ${t(lang, 'tabFormulas')}</button>
            <button class="seg-btn ${mode === 'tenses' ? 'active' : ''}" data-mode="tenses">${icon('sliders', 14)} ${lang === 'vi' ? 'Bảng thì' : 'Калькулятор времён'}</button>
            <button class="seg-btn ${mode === 'verbs' ? 'active' : ''}" data-mode="verbs">${icon('bolt', 14)} ${lang === 'vi' ? 'Động từ BQT' : 'Глаголы (24)'}</button>
            <button class="seg-btn ${mode === 'phrases' ? 'active' : ''}" data-mode="phrases">${icon('volume', 14)} ${t(lang, 'tabPhrases')}</button>
            <button class="seg-btn ${mode === 'saved' ? 'active' : ''}" data-mode="saved">${icon('bookmark', 14)} ${lang === 'vi' ? `Đã lưu (${saved.length})` : `Мой словарь (${saved.length})`}</button>
          </div>
          ${mode !== 'tenses' ? `
            <input type="search" id="dict-search" class="search-input" placeholder="${t(lang, 'searchPlaceholder')}" value="${escapeHtml(query)}" />
          ` : ''}
        </div>

        ${mode === 'tenses' ? `
          <div class="card tense-calc">
            <h3>${lang === 'vi' ? 'Chọn thời điểm và dạng câu:' : 'Выбери время и тип предложения:'}</h3>
            <div class="tense-pills">
              ${Object.entries(TENSE_MATRIX).map(([k, val]) => `
                <button class="mode-chip ${tenseWhen === k ? 'active' : ''}" data-tense-when="${k}">${pick(val.label, lang)}</button>
              `).join('')}
            </div>
            <div class="tense-pills">
              <button class="mode-chip ${tenseForm === 'pos' ? 'active' : ''}" data-tense-form="pos">${lang === 'vi' ? '+ Khẳng định' : '+ Утверждение'}</button>
              <button class="mode-chip ${tenseForm === 'neg' ? 'active' : ''}" data-tense-form="neg">${lang === 'vi' ? '− Phủ định' : '− Отрицание'}</button>
              <button class="mode-chip ${tenseForm === 'q' ? 'active' : ''}" data-tense-form="q">${lang === 'vi' ? '? Câu hỏi' : '? Вопрос'}</button>
            </div>
            <div class="formula-card" style="margin-top:8px">
              <div class="formula-label">${tenseData.name}</div>
              <div class="formula-text">${tenseCell.formula}</div>
            </div>
            <div class="wod-example wod-example-flex">
              <div class="wod-example-text">
                <div class="ex-en">${tenseCell.ex}</div>
                <div class="muted-sm">${lang === 'vi' ? tenseCell.vi : tenseCell.ru}</div>
              </div>
              <button class="icon-btn speak-inline" data-text="${encodeURIComponent(tenseCell.ex)}">${icon('volume', 16)}</button>
            </div>
          </div>
        ` : mode === 'verbs' ? `
          <div class="verbs-grid">
            ${filteredVerbs.map((v) => `
              <div class="card verb-card">
                <div class="verb-top">
                  <div class="verb-forms"><b>${v.v1}</b> → <span>${v.v2}</span> → <span>${v.v3}</span></div>
                  <button class="icon-btn speak-inline" data-text="${encodeURIComponent(`${v.v1}, ${v.v2.split('/')[0].trim()}, ${v.v3.split('/')[0].trim()}`)}">${icon('volume', 15)}</button>
                </div>
                <div class="verb-meaning">${lang === 'vi' ? v.vi : v.ru}</div>
                <div class="verb-ex-row">
                  <span class="muted-sm">${v.ex}</span>
                  <button class="speak-inline" data-text="${encodeURIComponent(v.ex)}">${icon('volume', 13)}</button>
                </div>
              </div>
            `).join('')}
          </div>
        ` : mode === 'saved' ? `
          <div class="card saved-deck-bar">
            <div>
              <h3>${lang === 'vi' ? 'Sổ tay từ vựng cá nhân' : 'Твой личный словарь'}</h3>
              <p class="muted-sm">${lang === 'vi' ? 'Lưu bất kỳ câu nào từ Từ hôm nay, Chat hoặc Danh sách câu để ôn riêng.' : 'Сохраняй любимые фразы из Слова дня, Чата или Базы и тренируй их отдельно.'}</p>
            </div>
            ${saved.length > 0 ? `
              <button class="btn btn-primary" id="btn-drill-saved">${icon('play', 15)} ${lang === 'vi' ? `Luyện ngay (${saved.length})` : `Тренировать (${saved.length})`}</button>
            ` : ''}
          </div>
          <div class="phrase-list">
            ${saved.length === 0 ? `<p class="muted-sm" style="text-align:center;padding:24px">${lang === 'vi' ? 'Chưa có câu nào được lưu.' : 'Пока нет сохранённых фраз.'}</p>` : saved.map((s) => `
              <div class="phrase-row">
                <div>
                  <div class="phrase-en">${s.en}</div>
                  <div class="phrase-ru"><span>${pick(s, lang)}</span></div>
                </div>
                <div class="phrase-actions">
                  <button class="icon-btn speak-inline" data-text="${encodeURIComponent(s.en)}">${icon('volume', 15)}</button>
                  <button class="icon-btn" data-remove-saved="${encodeURIComponent(s.en)}">${icon('trash', 15)}</button>
                </div>
              </div>
            `).join('')}
          </div>
        ` : mode === 'grammar' ? `
          <div class="grammar-grid">
            ${filteredLessons.map((l) => {
              const rules = pick(l.theory?.rules, lang) || [];
              const nativeTip = pick(l.theory?.nativeTip, lang);
              return `
                <article class="card grammar-card">
                  <div class="grammar-head">
                    <span class="icon-badge">${lessonIcon(l.number, l.isBoss)}</span>
                    <div>
                      <div class="tag-sm">${t(lang, 'lessonWord')} ${l.number} • ${pick(l.playlistHint, lang)}</div>
                      <h3>${pick(l.title, lang)}</h3>
                    </div>
                  </div>
                  ${l.theory?.formula ? `<div class="formula-box">${l.theory.formula}</div>` : ''}
                  <p class="muted-sm">${pick(l.theory?.summary, lang)}</p>
                  ${Array.isArray(rules) && rules.length ? `<ul class="rules-list">${rules.map((r) => `<li>${r}</li>`).join('')}</ul>` : ''}
                  ${nativeTip ? `<div class="native-tip-box">${nativeTip}</div>` : ''}
                  ${l.theory?.examples?.length ? `
                    <div class="examples-mini">
                      ${l.theory.examples.map((ex) => `
                        <div class="ex-mini-row">
                          <button class="speak-inline" data-text="${encodeURIComponent(ex.en)}">${icon('volume', 14)}</button>
                          <div><b>${ex.en}</b> — <span class="muted-sm">${pick(ex, lang)}</span></div>
                        </div>
                      `).join('')}
                    </div>
                  ` : ''}
                </article>
              `;
            }).join('')}
          </div>
        ` : `
          <div class="phrase-list">
            ${allPhrases.slice(0, 180).map((p) => `
              <div class="phrase-row">
                <div>
                  <div class="phrase-en">${p.en}</div>
                  <div class="phrase-ru"><span>${p.prompt}</span> <span class="tag-sm">${t(lang, 'lessonWord')} ${p.lessonNum}</span></div>
                </div>
                <div class="phrase-actions">
                  <button class="icon-btn" data-save-phrase="${encodeURIComponent(JSON.stringify({ en: p.en, ru: p.ru, vi: p.vi }))}" title="Save">${icon('bookmark', 15)}</button>
                  <button class="icon-btn speak-inline" data-text="${encodeURIComponent(p.en)}" data-audio="${p.audioUrl || p.id}">${icon('volume', 15)}</button>
                  <button class="icon-btn speak-slow" data-text="${encodeURIComponent(p.en)}" data-audio="${p.audioUrl || p.id}">${icon('slow', 15)}</button>
                </div>
              </div>
            `).join('')}
          </div>
        `}
      </div>
    `;

    const input = container.querySelector('#dict-search');
    input?.addEventListener('input', (e) => {
      query = e.target.value;
      const pos = e.target.selectionStart;
      draw();
      const nextInput = container.querySelector('#dict-search');
      if (nextInput) { nextInput.focus(); nextInput.setSelectionRange(pos, pos); }
    });

    container.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => { playClick(); mode = btn.dataset.mode; draw(); });
    });

    container.querySelectorAll('[data-tense-when]').forEach((btn) => {
      btn.addEventListener('click', () => { playClick(); tenseWhen = btn.dataset.tenseWhen; draw(); });
    });
    container.querySelectorAll('[data-tense-form]').forEach((btn) => {
      btn.addEventListener('click', () => { playClick(); tenseForm = btn.dataset.tenseForm; draw(); });
    });

    container.querySelectorAll('[data-save-phrase]').forEach((btn) => {
      btn.addEventListener('click', () => {
        try { onSaveVocab?.(JSON.parse(decodeURIComponent(btn.dataset.savePhrase))); draw(); } catch {}
      });
    });

    container.querySelectorAll('[data-remove-saved]').forEach((btn) => {
      btn.addEventListener('click', () => {
        onRemoveVocab?.(decodeURIComponent(btn.dataset.removeSaved));
        draw();
      });
    });

    container.querySelector('#btn-drill-saved')?.addEventListener('click', () => onPracticeSaved?.());

    container.querySelectorAll('.speak-inline').forEach((btn) => {
      btn.addEventListener('click', () => speakEnglish(decodeURIComponent(btn.dataset.text), profile.ttsRate || 0.95, btn.dataset.audio || null));
    });
    container.querySelectorAll('.speak-slow').forEach((btn) => {
      btn.addEventListener('click', () => speakEnglish(decodeURIComponent(btn.dataset.text), 0.72, btn.dataset.audio || null));
    });
  }

  draw();
}

function escapeHtml(s) {
  return (s || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Smart English Answer Checker with Bilingual Russian (ru) & Vietnamese (vi) Grammar Diagnostics

const CONTRACTIONS = [
  [/\bi'm\b/g, 'i am'],
  [/\byou're\b/g, 'you are'],
  [/\bwe're\b/g, 'we are'],
  [/\bthey're\b/g, 'they are'],
  [/\bhe's\b/g, 'he is'],
  [/\bshe's\b/g, 'she is'],
  [/\bit's\b/g, 'it is'],
  [/\bthat's\b/g, 'that is'],
  [/\bthere's\b/g, 'there is'],
  [/\bwhat's\b/g, 'what is'],
  [/\bwhere's\b/g, 'where is'],
  [/\bwho's\b/g, 'who is'],
  [/\bdon't\b/g, 'do not'],
  [/\bdoesn't\b/g, 'does not'],
  [/\bisn't\b/g, 'is not'],
  [/\baren't\b/g, 'are not'],
  [/\bcan't\b/g, 'cannot'],
  [/\bcan not\b/g, 'cannot'],
  [/\bwon't\b/g, 'will not'],
  [/\bdidn't\b/g, 'did not'],
  [/\bi'll\b/g, 'i will'],
  [/\bwe'll\b/g, 'we will'],
  [/\byou'll\b/g, 'you will'],
  [/\bi'd\b/g, 'i would']
];

const MSG = {
  ru: {
    empty: 'Введи или собери ответ.',
    typo: (ans) => `Засчитано! Есть небольшая опечатка — правильно: «${ans}».`,
    fallback: (ans) => `Правильный вариант: «${ans}»`,
    wordOrder: 'Слова выбраны верно, но проверь порядок слов в предложении (в вопросах вспомогательный глагол идёт вперёд).',
    beActionTrap: 'Главная ловушка! В Present Simple с обычным глаголом действия глагол to be (am/is/are) НЕ нужен.',
    doesVerbS: "После does / doesn't окончание -s у основного глагола убирается!",
    doDoesMix: "Обрати внимание на выбор do / does: с he, she, it всегда используется does (doesn't).",
    missingS: (w) => `После he / she / it к глаголу в утверждении нужно добавить -s/-es (или has): «${w}».`,
    missingBe: 'В английском предложении обязан быть глагол! Если нет действия, используй am, is или are.',
    wrongBe: (w) => `Проверь форму глагола to be: I → am, he/she/it → is, we/you/they → are (здесь нужно «${w}»).`,
    missingTo: 'Между двумя глаголами (want to, need to, going to...) не забывай частицу «to»!',
    missingArticle: 'Не забывай артикль (a / an перед единственным числом или the для конкретного предмета).',
    missingIng: 'Для действия прямо сейчас (Present Continuous) нужна связка am/is/are + глагол с окончанием -ing.',
    didPastTrap: "После did / didn't основной глагол всегда возвращается в 1-ю (начальную) форму!"
  },
  vi: {
    empty: 'Hãy nhập hoặc ghép câu trả lời.',
    typo: (ans) => `Được tính đúng! Có một lỗi chính tả nhỏ — chuẩn là: «${ans}».`,
    fallback: (ans) => `Đáp án đúng là: «${ans}»`,
    wordOrder: 'Bạn chọn đúng từ rồi, nhưng hãy kiểm tra lại trật tự từ trong câu (trong câu hỏi, trợ động từ đứng trước chủ ngữ).',
    beActionTrap: 'Cẩn thận bẫy! Trong thì Hiện tại đơn với động từ thường (work, live, know...), KHÔNG dùng am/is/are.',
    doesVerbS: "Sau does / doesn't, động từ chính phải bỏ đuôi -s (trở về nguyên mẫu)!",
    doDoesMix: "Chú ý chọn do / does: với he, she, it luôn dùng does (doesn't), còn I, you, we, they dùng do (don't).",
    missingS: (w) => `Sau he / she / it ở câu khẳng định, động từ cần thêm -s/-es (hoặc has): «${w}».`,
    missingBe: 'Câu tiếng Anh bắt buộc có động từ! Trước tính từ/nơi chốn, hãy thêm am, is hoặc are.',
    wrongBe: (w) => `Kiểm tra lại dạng to be: I → am, he/she/it → is, we/you/they → are (ở đây cần «${w}»).`,
    missingTo: 'Đừng quên «to» giữa hai động từ (want to, need to, going to...)!',
    missingArticle: 'Đừng quên mạo từ (a / an trước danh từ số ít đếm được, hoặc the).',
    missingIng: 'Với hành động đang diễn ra (Present Continuous), cần đủ am/is/are + động từ thêm -ing.',
    didPastTrap: "Sau did / didn't, động từ chính luôn trở về dạng nguyên mẫu (V1)!"
  }
};

export function normalize(str) {
  let s = (str || '')
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/[.,!?;:"()—–-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  for (const [pattern, replacement] of CONTRACTIONS) {
    s = s.replace(pattern, replacement);
  }
  return s.replace(/\s+/g, ' ').trim();
}

function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

function diagnoseMistake(userNorm, targetNorm, lang = 'ru') {
  const m = MSG[lang] || MSG.ru;
  const uWords = userNorm.split(' ').filter(Boolean);
  const tWords = targetNorm.split(' ').filter(Boolean);

  if (uWords.length === tWords.length && [...uWords].sort().join(' ') === [...tWords].sort().join(' ')) {
    return m.wordOrder;
  }

  if (/\b(i am|he is|she is|it is|we are|you are|they are)\s+(work|live|know|want|like|love|speak|understand|see|go|have|do|study|need)\b/.test(userNorm) &&
      !/\b(am|is|are)\b/.test(targetNorm)) {
    return m.beActionTrap;
  }

  if (/\bdid(\s+not|\s+\w+)?\s+(went|saw|bought|had|worked|understood|did)\b/.test(userNorm) && /\bdid\b/.test(targetNorm)) {
    return m.didPastTrap;
  }

  if (/\bdoes(\s+not|\s+\w+)?\s+\w+s\b/.test(userNorm) && /\bdoes\b/.test(targetNorm)) {
    return m.doesVerbS;
  }

  if ((/\bdo\b/.test(userNorm) && /\bdoes\b/.test(targetNorm)) ||
      (/\bdoes\b/.test(userNorm) && /\bdo\b/.test(targetNorm))) {
    return m.doDoesMix;
  }

  if (/\b(he|she|it)\b/.test(targetNorm)) {
    for (let i = 0; i < Math.min(uWords.length, tWords.length); i++) {
      if (tWords[i] === uWords[i] + 's' || tWords[i] === uWords[i] + 'es' ||
          (uWords[i].endsWith('y') && tWords[i] === uWords[i].slice(0, -1) + 'ies') ||
          (uWords[i] === 'have' && tWords[i] === 'has')) {
        return m.missingS(tWords[i]);
      }
    }
  }

  if (/\b(am|is|are)\b/.test(targetNorm) && !/\b(am|is|are)\b/.test(userNorm)) {
    return m.missingBe;
  }

  if (/\b(am|is|are)\b/.test(targetNorm) && /\b(am|is|are)\b/.test(userNorm)) {
    const tBe = targetNorm.match(/\b(am|is|are)\b/)?.[1];
    const uBe = userNorm.match(/\b(am|is|are)\b/)?.[1];
    if (tBe && uBe && tBe !== uBe) {
      return m.wrongBe(tBe);
    }
  }

  if (/\b(want|wants|need|needs|like|likes|try|tries|going)\s+to\b/.test(targetNorm) && !/\bto\b/.test(userNorm)) {
    return m.missingTo;
  }

  const tArticles = tWords.filter((w) => w === 'a' || w === 'an' || w === 'the');
  const uArticles = uWords.filter((w) => w === 'a' || w === 'an' || w === 'the');
  if (tArticles.length > uArticles.length) {
    return m.missingArticle;
  }

  if (tWords.some((w) => w.endsWith('ing')) && !uWords.some((w) => w.endsWith('ing'))) {
    return m.missingIng;
  }

  return null;
}

export function checkAnswer(userInput, targetEn, alternatives = [], lang = 'ru') {
  const m = MSG[lang] || MSG.ru;
  const userNorm = normalize(userInput);
  if (!userNorm) {
    return { correct: false, almost: false, feedback: m.empty };
  }

  const allTargets = [targetEn, ...alternatives];
  const normTargets = allTargets.map(normalize);

  if (normTargets.includes(userNorm)) {
    return { correct: true, almost: false, feedback: null };
  }

  for (const tNorm of normTargets) {
    const uWords = userNorm.split(' ');
    const tWords = tNorm.split(' ');
    if (uWords.length === tWords.length) {
      let diffCount = 0;
      let minorTypo = true;
      for (let i = 0; i < uWords.length; i++) {
        if (uWords[i] !== tWords[i]) {
          diffCount++;
          const dist = levenshtein(uWords[i], tWords[i]);
          const isPluralDiff = tWords[i] === uWords[i] + 's' || uWords[i] === tWords[i] + 's';
          if (dist > 1 || uWords[i].length < 4 || tWords[i].length < 4 || isPluralDiff) {
            minorTypo = false;
          }
        }
      }
      if (diffCount === 1 && minorTypo) {
        return {
          correct: true,
          almost: true,
          feedback: m.typo(targetEn)
        };
      }
    }
  }

  const diagnosis = diagnoseMistake(userNorm, normTargets[0], lang);
  return {
    correct: false,
    almost: false,
    feedback: diagnosis || m.fallback(targetEn)
  };
}

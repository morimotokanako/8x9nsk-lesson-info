'use strict';
const cards = [
  ['初級', 'Beginner Course', '#92C868'],
  ['中級', 'Intermediate Course', '#5CC2F0'],
  ['上級', 'Advanced Course', '#F5B33C'],
  ['特級', 'Proficiency Course', '#F56206'],
  ['ジュニア', 'Junior Course', '#D09E72'],
  ['体験レッスン', 'ハック西宮北口校へようこそ！\n楽しんでいってね！', '#F568B8'],
  ['マインクラフトデイ', 'Minecraft Day', '#459633'],
];
const labels = [
  ['beginner'],
  ['middle'],
  ['advanced'],
  ['proficiency'],
  ['junior'],
  ['experience', 'lesson'],
  ['minecraft', 'day'],
];
const stage = document.querySelector('main'),
  plate = document.querySelector('article'),
  menu = document.querySelector('nav');
let index = 0,
  start;
// Course artwork and copy
function show(n) {
  document.querySelector('#time').textContent = '';
  index = (n + cards.length) % cards.length;
  const [name, en, color] = cards[index];
  stage.style.setProperty('--color', color);
  stage.classList.toggle('pixels', index === 6);
  const trial = index === 5;
  plate.className = ['grade beginner', 'grade middle', 'grade', 'grade', 'long', 'trial', 'craft'][
    index
  ];
  document
    .querySelector('#hakkun')
    .setAttribute('aria-label', index === 6 ? 'クリーパー' : 'パソコンで勉強するはっくん');
  const title = document.querySelector('h1');
  title.setAttribute('aria-label', name);
  const text = index === 6 ? 'マインクラフト\nデイ' : name;
  title.replaceChildren(
    ...labels[index].map((key) => {
      const image = new Image();
      image.alt = '';
      image.onerror = () => {
        if (title.contains(image)) title.textContent = text;
      };
      image.src = 'plates/' + key + '.svg?v=17';
      return image;
    }),
  );
  document.querySelector('#en').textContent = en;
  document.querySelector('p').innerHTML = trial
    ? 'どうぞ<span class="reading" data-kana="くつ">靴</span>を<span class="reading" data-kana="ぬ">脱</span>いでお<span class="reading" data-kana="はい">入</span>りください。'
    : [2, 3].includes(index)
      ? '<span class="reading" data-kana="はい">入</span>る<span class="reading" data-kana="とき">時</span>は<span class="reading" data-kana="あいさつ">挨拶</span>を忘れずに！'
      : '<span class="reading" data-kana="きょうしつ">教室</span>に<span class="reading" data-kana="はい">入</span>る<span class="reading" data-kana="とき">時</span>は<span class="reading" data-kana="あいさつ">挨拶</span>をしよう' +
        (index === 1 ? '' : 'ね') +
        '！';
  document.title = name + ' | 8×9 コースプレート';
  manualButtons.forEach((b, i) =>
    b.setAttribute('aria-pressed', String(!automatic && i === index)),
  );
  menu.hidden = true;
}
// Staff controls
function select(n) {
  automatic = false;
  show(n);
  info();
}
const controls = menu.querySelector('.controls'),
  manual = menu.querySelector('#manual'),
  roomPanel = menu.querySelector('#rooms');
function add(label, action, parent = controls) {
  const b = document.createElement('button');
  b.textContent = label;
  b.onclick = action;
  parent.append(b);
  return b;
}
const autoButton = add('自動切替', () => setAuto(room));
const manualButton = add('手動切替', () => {
  if (automatic) select(index);
  menu.hidden = false;
});
const manualButtons = cards.map(([name], i) => add(name, () => select(i), manual));
installBoardFullscreen({
  host: document.getElementById('display'),
  surface: document.getElementById('surface'),
  menu,
  button: add('全画面表示', null),
});
function toggle() {
  menu.hidden = !menu.hidden;
}
stage.onpointerdown = (e) => {
  start = e.clientX;
  stage.setPointerCapture(e.pointerId);
};
stage.onpointerup = (e) => {
  const dx = e.clientX - start;
  if (Math.abs(dx) > 45) select(index + (dx < 0 ? 1 : -1));
  else toggle();
};
document.onkeydown = (e) => {
  if (e.key === 'ArrowRight') select(index + 1);
  if (e.key === 'ArrowLeft') select(index - 1);
  if (e.key === 'Escape') menu.hidden = true;
  if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') toggle();
};
// Automatic mode and public schedule data
const roomNames = { 西本教: '本教室', 西左G: 'G教室', 西B教: '本教室', 西B姜: '本教室' };
const rooms = ['西本教', '西左G', '西B教'];
let room = rooms[0],
  snapshot = null,
  automatic = true,
  previous = '',
  busy = false,
  failed = false;
try {
  const saved = localStorage.getItem('boardRoom');
  if (rooms.includes(saved)) room = saved;
} catch {}
const statusLine = menu.querySelector('.status');
const roomButtons = rooms.map((r) =>
  add(roomNames[r] + '（' + r + '）', () => setAuto(r), roomPanel),
);
function setAuto(r) {
  room = r;
  try {
    localStorage.setItem('boardRoom', room);
  } catch {}
  automatic = true;
  menu.hidden = true;
  renderSchedule(true);
  refreshSchedule();
}
function info() {
  autoButton.setAttribute('aria-pressed', String(automatic));
  manualButton.setAttribute('aria-pressed', String(!automatic));
  manual.hidden = automatic;
  roomPanel.hidden = !automatic;
  statusLine.textContent =
    '西宮北口校　' +
    (automatic ? roomNames[room] + '　自動表示' : '手動表示') +
    (failed ? '　通信を確認してください' : '');
  roomButtons.forEach((b, i) =>
    b.setAttribute('aria-pressed', String(automatic && rooms[i] === room)),
  );
}
function message(text, note = '', kind) {
  stage.classList.remove('pixels');
  plate.className = 'notice';
  if (kind) plate.classList.add(kind);
  document.querySelector('#hakkun').setAttribute('aria-label', 'パソコンで勉強するはっくん');
  stage.style.setProperty('--color', '#F5B33C');
  document.querySelector('#en').textContent = '西宮北口校　' + roomNames[room];
  const h = document.querySelector('h1');
  h.textContent = text;
  h.setAttribute('aria-label', text);
  document.querySelector('#time').textContent = note;
  document.querySelector('p').textContent = 'こんにちは！';
  document.title = text + ' | 8×9';
}
function renderSchedule(force = false) {
  if (!automatic) return;
  let view = { message: failed ? '予定を確認できません' : '予定を読み込んでいます' };
  if (snapshot) view = boardSchedule(snapshot, room);
  const key = JSON.stringify([room, view]);
  if (!force && key === previous) return;
  previous = key;
  manualButtons.forEach((b) => b.setAttribute('aria-pressed', 'false'));
  const open = !menu.hidden;
  const rows = view.rows;
  const range = (l) => l.startTime + '〜' + l.endTime;
  const display = (l) => {
    const name = l.courseName.trim();
    if (name === '8x9Jr') return 'ジュニア';
    if (/^(MinecraftDay|マインクラフトデイ|マイクラデイ)$/i.test(name.replace(/\s/g, '')))
      return 'マインクラフトデイ';
    return name;
  };
  if (!rows) message(view.message, view.note, view.kind);
  else if (rows.length > 1) {
    message(rows.map((l) => display(l) + '　' + range(l)).join('\n'));
    plate.classList.add('multiple');
  } else {
    const l = rows[0],
      i = cards.findIndex((c) => c[0] === display(l));
    if (i < 0) message(display(l), range(l));
    else {
      show(i);
      plate.classList.add('scheduled');
      document.querySelector('#time').textContent = range(l);
    }
  }
  menu.hidden = !open;
  info();
}
async function refreshSchedule() {
  if (busy) return;
  busy = true;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(
      'https://morimotokanako.github.io/8x9nsk-lesson-info/data/lessons.json',
      { cache: 'no-store', signal: controller.signal },
    );
    if (!response.ok) throw Error('network');
    const data = await response.json();
    selectLessons(data);
    snapshot = data;
    failed = false;
  } catch {
    failed = true;
  } finally {
    clearTimeout(timeout);
    busy = false;
  }
  info();
  renderSchedule();
}
renderSchedule();
refreshSchedule();
setInterval(refreshSchedule, 300000);
setInterval(() => renderSchedule(), 1000);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    renderSchedule();
    refreshSchedule();
  }
});
window.addEventListener('online', refreshSchedule);

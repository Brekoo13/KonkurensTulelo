// Interaktív Önellőrző Kvíz modul + Alkalmazás vezérlő (navigáció, keresés, sötét mód, haladás mentése)

const QUIZ_QUESTIONS = [
  {
    q: '1. Mi történik, ha egy Thread objektumon a .start() helyett a .run() metódust hívod meg?',
    options: [
      'Fordítási hibát kapunk, mert a run() privát metódus.',
      'Nem jön létre új szál: a run() szimpla metódusként, szinkron módon lefut az aktuális (pl. main) szálon.',
      'Elindul az új szál, de alacsonyabb prioritással.',
      'IllegalThreadStateException kivétel dobódik.'
    ],
    answer: 1,
    explain: 'A .run() csak egy sima Java metódus! Új operációs rendszeri szálat KIZÁRÓLAG a .start() hívása indít el (és egy Thread példányra a .start() csak egyszer hívható meg).'
  },
  {
    q: '2. Elengedi-e a szál a birtokolt synchronized zárat (monitort) a Thread.sleep(100) hívás idejére?',
    options: [
      'Igen, mindig elengedi, és ébredéskor visszaszerzi.',
      'Csak akkor engedi el, ha 50 ms-nál tovább alszik.',
      'NEM! A Thread.sleep() megtartja az összes zárat; csak a lock.wait() engedi el a zárat!',
      'Igen, kivéve statikus metódusokban.'
    ],
    answer: 2,
    explain: 'Klasszikus beugratós kérdés! A Thread.sleep() NEM engedi el a zárakat (mindenki más várni kényszerül a zár előtt). A lock.wait() viszont elengedi a zárat a várakozás idejére.'
  },
  {
    q: '3. Miért dobhat ConcurrentModificationException-t egy Collections.synchronizedList(new ArrayList<>()), ha két szál használja?',
    options: [
      'Mert az add() művelet nincs szinkronizálva benne.',
      'Mert az iterálást (for-each / Iterator) a synchronizedList NEM védi automatikusan: kézzel kell synchronized (list) { ... } blokkba tenni a ciklust!',
      'Mert csak LinkedList-tel működik helyesen.',
      'Mert maximum 2 szál olvashatja egyszerre.'
    ],
    answer: 1,
    explain: 'A Collections.synchronizedList/Map egyes metódusai szinkronizáltak ugyan, de a több lépésből álló bejárás (Iterator.hasNext() + next()) teljes idejére kézzel kell zárolni magát a kollekciót!'
  },
  {
    q: '4. Mit ad vissza a blockingQueue.poll(1, TimeUnit.MILLISECONDS) metódus, ha 1 ms alatt nem érkezik új elem a sorba?',
    options: [
      'TimeoutException kivételt dob.',
      'null értéket ad vissza.',
      'Végtelenségig blokkol tovább.',
      'Üres Optional-t ad vissza.'
    ],
    answer: 1,
    explain: 'A poll(timeout, unit) legfeljebb a megadott ideig vár, és ha nem érkezett elem, kivétel dobása nélkül null-lal tér vissza (pontosan ezt használjuk az Aukciós ház árverésvezetőjében!).'
  },
  {
    q: '5. Miért KÖTELEZŐ a lock.wait() hívást if helyett while (feltétel) ciklusba tenni?',
    options: [
      'Mert a Java fordító szintaktikai hibát dob, ha if-ben van a wait().',
      'Spurious wakeup (spontán ébredés) miatt, illetve mert ébredés után egy másik szál elvihette az elemet, mielőtt visszaszereztük a zárat.',
      'Hogy a wait() ne dobhasson InterruptedException-t.',
      'Csak többmagos processzorokon kell while ciklus.'
    ],
    answer: 1,
    explain: 'Ébredéskor a szálnak vissza kell szereznie a monitor zárat. Mire megkapja, a feltétel újra hamissá válhat (vagy spontán is felébredhetett), ezért while ciklusban mindig újra kell ellenőrizni!'
  },
  {
    q: '6. Hogyan előzzük meg a holtpontot (Deadlock), ha két tömbelemet (locks[from] és locks[to]) kell egyszerre zárolnunk?',
    options: [
      'Mindkét zárat volatile-nak jelöljük.',
      'Thread.sleep(1)-et teszünk a két synchronized blokk közé.',
      'Globális sorrendben zárolunk: mindig a kisebb indexűt (Math.min(from, to)) zároljuk először, és a nagyobbat másodszor (ha from != to).',
      'Sima int[] helyett Integer[] tömböt használunk.'
    ],
    answer: 2,
    explain: 'Ha minden szál ugyanabban a globális sorrendben (kisebb index -> nagyobb index) kéri el a zárakat, matematikailag lehetetlen körkörös várakozás (holtpont) kialakulása!'
  },
  {
    q: '7. Mire elég önmagában a volatile kulcsszó (pl. private volatile int counter = 0;)?',
    options: [
      'A counter++ műveletet is teljesen atomivá és szálbiztossá teszi.',
      'Garantálja a memóriabeli láthatóságot (visibility) írás/olvasás között (pl. boolean leállító flag vagy referencia cseréje), de a counter++ műveletet NEM teszi atomivá!',
      'Megakadályozza a holtpontot.',
      'Ugyanaz, mint a final kulcsszó.'
    ],
    answer: 1,
    explain: 'A volatile csak azt garantálja, hogy minden szál a legfrissebb értéket látja a főmemóriából. Összetett műveletekhez (mint a counter++) AtomicInteger vagy synchronized szükséges!'
  },
  {
    q: '8. Hogyan kell szabályosan használni egy explicit zárat (pl. ReentrantLock vagy ReadWriteLock)?',
    options: [
      'Csak meghívjuk a lock.lock()-ot, a Garbage Collector majd feloldja.',
      'lock.lock(); majd közvetlenül utána try { ... } finally { lock.unlock(); } blokkban oldjuk fel.',
      'synchronized (lock) { lock.lock(); } formában.',
      'Csak catch ágban kell meghívni az unlock()-ot.'
    ],
    answer: 1,
    explain: 'Az explicit zárak kivétel esetén NEM oldódnak fel maguktól! Az unlock() hívást mindig finally blokkba kell tenni, hogy kivétel vagy korai return esetén is garantáltan elengedje a zárat.'
  }
];

function buildQuizHtml() {
  return QUIZ_QUESTIONS.map((item, qIdx) => {
    const opts = item.options.map((opt, oIdx) => `
      <button class="quiz-opt" data-q="${qIdx}" data-opt="${oIdx}" onclick="answerQuiz(${qIdx}, ${oIdx})">
        ${escapeHtml(opt)}
      </button>
    `).join('');

    return `
      <div class="quiz-card" id="quiz-card-${qIdx}">
        <div class="quiz-q">${escapeHtml(item.q)}</div>
        <div class="quiz-options">${opts}</div>
        <div class="quiz-explain" id="quiz-exp-${qIdx}">
          <strong>Magyarázat:</strong> ${escapeHtml(item.explain)}
        </div>
      </div>
    `;
  }).join('');
}

window.TOPICS.push({
  id: 'quiz',
  num: '✓',
  group: 'ZH Felkészülés',
  badge: 'Önellenőrzés • 8 klasszikus ZH kérdés',
  title: 'Interaktív ZH Tudáspróba',
  lead: 'Teszteld le gyorsan, hogy a legfontosabb beugratós részletek megmaradtak-e! Kattints egy válaszra az azonnali magyarázathoz.',
  sections: [
    {
      id: 'kviz-kerdesek',
      title: '🧠 Válaszd ki a helyes megoldást!',
      html: buildQuizHtml()
    }
  ]
});

// ================= STATE & PERSISTENCE =================
const STORAGE_DONE_KEY = 'konkurens_zh_done_topics_v1';
const STORAGE_THEME_KEY = 'konkurens_zh_theme_v1';

let doneTopics = new Set(JSON.parse(localStorage.getItem(STORAGE_DONE_KEY) || '[]'));
let currentTopicId = window.TOPICS[0].id;

function saveDoneState() {
  localStorage.setItem(STORAGE_DONE_KEY, JSON.stringify([...doneTopics]));
}

// ================= COPY CODE BUTTON =================
window.copyCode = function (codeId, btnEl) {
  const code = window.CODE_STORE[codeId] || '';
  const finishCopy = () => {
    btnEl.textContent = '✓ Másolva!';
    btnEl.classList.add('copied');
    setTimeout(() => {
      btnEl.textContent = 'Másolás';
      btnEl.classList.remove('copied');
    }, 1800);
  };

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(code).then(finishCopy).catch(() => fallbackCopy(code, finishCopy));
  } else {
    fallbackCopy(code, finishCopy);
  }
};

function fallbackCopy(text, cb) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); } catch (_) {}
  document.body.removeChild(ta);
  cb();
}

// ================= QUIZ HANDLER =================
window.answerQuiz = function (qIdx, chosenIdx) {
  const item = QUIZ_QUESTIONS[qIdx];
  const card = document.getElementById(`quiz-card-${qIdx}`);
  if (!card) return;

  const buttons = card.querySelectorAll('.quiz-opt');
  buttons.forEach((btn, idx) => {
    btn.disabled = true;
    if (idx === item.answer) {
      btn.classList.add('correct');
    } else if (idx === chosenIdx && chosenIdx !== item.answer) {
      btn.classList.add('wrong');
    }
  });

  const exp = document.getElementById(`quiz-exp-${qIdx}`);
  if (exp) exp.classList.add('visible');
};

// ================= SIDEBAR & PROGRESS RENDER =================
function renderSidebar() {
  const navList = document.getElementById('nav-list');
  let html = '';
  let lastGroup = '';

  window.TOPICS.forEach((topic) => {
    if (topic.group !== lastGroup) {
      html += `<li class="nav-section-label">${escapeHtml(topic.group)}</li>`;
      lastGroup = topic.group;
    }
    const isDone = doneTopics.has(topic.id);
    const isActive = topic.id === currentTopicId;
    html += `
      <li class="nav-item ${isDone ? 'done' : ''}">
        <button class="nav-btn ${isActive ? 'active' : ''} ${isDone ? 'done-btn' : ''}" onclick="selectTopic('${topic.id}')">
          <span class="nav-num">${isDone ? '✓' : escapeHtml(topic.num)}</span>
          <span class="nav-title">${escapeHtml(topic.title)}</span>
        </button>
      </li>
    `;
  });

  navList.innerHTML = html;
  updateProgressUI();
}

function updateProgressUI() {
  const total = window.TOPICS.length;
  const count = window.TOPICS.filter((t) => doneTopics.has(t.id)).length;
  const pct = Math.round((count / total) * 100);

  const labelEl = document.getElementById('progress-label');
  const pctEl = document.getElementById('progress-pct');
  const fillEl = document.getElementById('progress-fill');

  if (labelEl) labelEl.textContent = `Haladás: ${count} / ${total} kész`;
  if (pctEl) pctEl.textContent = `${pct}%`;
  if (fillEl) fillEl.style.width = `${pct}%`;
}

// ================= TOPIC RENDERING =================
window.selectTopic = function (topicId, scrollToSectionId = null) {
  const topicIdx = window.TOPICS.findIndex((t) => t.id === topicId);
  if (topicIdx === -1) return;

  currentTopicId = topicId;
  const topic = window.TOPICS[topicIdx];
  const isDone = doneTopics.has(topic.id);

  // Clear search input if active
  const searchInput = document.getElementById('search-input');
  if (searchInput && searchInput.value.trim() !== '') {
    searchInput.value = '';
  }

  // Update URL hash cleanly without jump
  if (history.replaceState) {
    history.replaceState(null, '', `#${topic.id}`);
  }

  // Close mobile sidebar if open
  closeMobileSidebar();

  const jumpsHtml = topic.sections.length > 1
    ? `<div class="quick-jumps">
        ${topic.sections.map((s) => `<a class="jump-pill" href="#sec-${s.id}" onclick="scrollToSec(event, 'sec-${s.id}')">${escapeHtml(s.title)}</a>`).join('')}
       </div>`
    : '';

  const sectionsHtml = topic.sections.map((sec) => `
    <section class="section-card">
      <h2 id="sec-${sec.id}">${escapeHtml(sec.title)}</h2>
      ${sec.html}
    </section>
  `).join('');

  const prevTopic = topicIdx > 0 ? window.TOPICS[topicIdx - 1] : null;
  const nextTopic = topicIdx < window.TOPICS.length - 1 ? window.TOPICS[topicIdx + 1] : null;

  const paginationHtml = `
    <div class="topic-pagination">
      ${prevTopic ? `
        <button class="page-nav-btn prev" onclick="selectTopic('${prevTopic.id}')">
          <span class="page-nav-dir">← Előző témakör</span>
          <span class="page-nav-title">${escapeHtml(prevTopic.title)}</span>
        </button>
      ` : '<div></div>'}
      ${nextTopic ? `
        <button class="page-nav-btn next" onclick="selectTopic('${nextTopic.id}')">
          <span class="page-nav-dir">Következő témakör →</span>
          <span class="page-nav-title">${escapeHtml(nextTopic.title)}</span>
        </button>
      ` : '<div></div>'}
    </div>
  `;

  const container = document.getElementById('content-container');
  container.innerHTML = `
    <header class="topic-header">
      <div class="topic-meta">
        <span class="topic-badge">${escapeHtml(topic.badge)}</span>
        <button class="done-toggle-btn ${isDone ? 'is-done' : ''}" onclick="toggleTopicDone('${topic.id}')">
          <span>${isDone ? '✓ Megtanultam!' : '○ Megjelölés megtanultként'}</span>
        </button>
      </div>
      <h1 class="topic-title">${escapeHtml(topic.title)}</h1>
      <p class="topic-lead">${escapeHtml(topic.lead)}</p>
      ${jumpsHtml}
    </header>
    ${sectionsHtml}
    ${paginationHtml}
  `;

  renderSidebar();

  // Interaktív témakörök (pl. vizsga kérdésbank) állapotának visszatöltése
  if (typeof topic.onRender === 'function') topic.onRender();

  if (scrollToSectionId) {
    const target = document.getElementById(`sec-${scrollToSectionId}`);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

window.scrollToSec = function (e, elemId) {
  e.preventDefault();
  const el = document.getElementById(elemId);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

window.toggleTopicDone = function (topicId) {
  if (doneTopics.has(topicId)) {
    doneTopics.delete(topicId);
  } else {
    doneTopics.add(topicId);
  }
  saveDoneState();
  selectTopic(topicId);
};

// ================= INSTANT SEARCH =================
function stripHtml(html) {
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || '';
}

function highlightMatch(text, query) {
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return escapeHtml(text.slice(0, 180));
  const start = Math.max(0, idx - 60);
  const end = Math.min(text.length, idx + query.length + 100);
  const prefix = (start > 0 ? '…' : '') + escapeHtml(text.slice(start, idx));
  const match = `<mark>${escapeHtml(text.slice(idx, idx + query.length))}</mark>`;
  const suffix = escapeHtml(text.slice(idx + query.length, end)) + (end < text.length ? '…' : '');
  return prefix + match + suffix;
}

function performSearch(query) {
  const q = query.trim();
  if (!q) {
    selectTopic(currentTopicId);
    return;
  }

  const hits = [];
  window.TOPICS.forEach((topic) => {
    topic.sections.forEach((sec) => {
      const plain = `${topic.title} ${sec.title} ${stripHtml(sec.html)}`;
      if (plain.toLowerCase().includes(q.toLowerCase())) {
        hits.push({
          topicId: topic.id,
          topicTitle: topic.title,
          secId: sec.id,
          secTitle: sec.title,
          snippet: highlightMatch(stripHtml(sec.html).replace(/\s+/g, ' ').trim(), q)
        });
      }
    });
  });

  const container = document.getElementById('content-container');
  container.innerHTML = `
    <div class="search-results-header">
      <span class="topic-badge">Keresés</span>
      <h1 class="topic-title" style="margin-top:8px;">Találatok erre: „${escapeHtml(q)}” (${hits.length})</h1>
    </div>
    ${hits.length === 0
      ? `<div class="section-card"><p>Nincs találat erre a kifejezésre. Próbálj Java osztálynevet (pl. <code>BlockingQueue</code>, <code>Future</code>, <code>wait</code>, <code>ReadWriteLock</code>) beírni!</p></div>`
      : hits.map((h) => `
          <div class="search-hit-card" onclick="selectTopic('${h.topicId}', '${h.secId}')">
            <div class="search-hit-topic">${escapeHtml(h.topicTitle)}</div>
            <div class="search-hit-title">${escapeHtml(h.secTitle)}</div>
            <div class="search-hit-snippet">${h.snippet}</div>
          </div>
        `).join('')
    }
  `;
}

// ================= THEME & MOBILE SIDEBAR =================
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem(STORAGE_THEME_KEY, theme);
  const btn = document.getElementById('theme-toggle-btn');
  if (btn) {
    btn.textContent = theme === 'dark' ? '☀️ Világos mód' : '🌙 Sötét olvasómód';
  }
}

window.toggleTheme = function () {
  const curr = document.documentElement.getAttribute('data-theme') || 'light';
  applyTheme(curr === 'dark' ? 'light' : 'dark');
};

window.openMobileSidebar = function () {
  document.getElementById('sidebar')?.classList.add('open');
  document.getElementById('sidebar-backdrop')?.classList.add('open');
};

function closeMobileSidebar() {
  document.getElementById('sidebar')?.classList.remove('open');
  document.getElementById('sidebar-backdrop')?.classList.remove('open');
}
window.closeMobileSidebar = closeMobileSidebar;

// ================= INIT =================
document.addEventListener('DOMContentLoaded', () => {
  const savedTheme = localStorage.getItem(STORAGE_THEME_KEY) ||
    (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  applyTheme(savedTheme);

  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => performSearch(e.target.value));
  }

  // Keyboard shortcut '/' or Cmd/Ctrl+K for search
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      searchInput?.focus();
    } else if (e.key === '/' && document.activeElement !== searchInput) {
      e.preventDefault();
      searchInput?.focus();
    } else if (e.key === 'Escape' && document.activeElement === searchInput) {
      searchInput.value = '';
      searchInput.blur();
      selectTopic(currentTopicId);
    }
  });

  // Load initial topic from URL hash if valid
  const initialHash = window.location.hash.replace('#', '');
  const exists = window.TOPICS.some((t) => t.id === initialHash);
  selectTopic(exists ? initialHash : window.TOPICS[0].id);
});

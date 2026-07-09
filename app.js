// Quiz Sedi Farmaceutiche — App statica
let ALL_DOMANDE = [];
let questions = [];
let answers = {};
let currentIdx = 0;
let timerSeconds = 90 * 60;
let timerInterval = null;
let paused = false;
let pauseAccumulated = 0;
let pauseStart = null;
let lastResultMD = '';

// ─── Caricamento domande ───
fetch('domande.json')
  .then(r => r.json())
  .then(data => {
    ALL_DOMANDE = data;
    document.getElementById('total-count').textContent = data.length;
    
    // Carica storico
    const saved = JSON.parse(localStorage.getItem('quiz_history') || '[]');
    if (saved.length > 0) {
      document.getElementById('history-panel').classList.remove('hidden');
      const list = document.getElementById('history-list');
      saved.slice(0, 10).forEach((t, i) => {
        const div = document.createElement('div');
        div.className = 'history-item';
        div.textContent = `${t.data} — ${t.voto}/100 in ${t.tempo}`;
        div.onclick = () => downloadText(`test_${t.data.replace(/\//g,'-')}_${t.voto}.md`, t.md);
        list.appendChild(div);
      });
    }
  })
  .catch(err => {
    document.getElementById('total-count').textContent = 'errore: ' + err.message;
  });

// ─── Shuffle ───
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// ─── Start ───
function startQuiz() {
  if (ALL_DOMANDE.length === 0) {
    alert('Domande non ancora caricate. Riprova tra un attimo.');
    return;
  }
  questions = shuffle([...ALL_DOMANDE]).slice(0, 100);
  answers = {};
  currentIdx = 0;
  timerSeconds = 90 * 60;
  pauseAccumulated = 0;
  paused = false;
  document.getElementById('home').classList.add('hidden');
  document.getElementById('quiz').classList.remove('hidden');
  document.getElementById('results').classList.add('hidden');
  document.getElementById('timer').style.color = '#fff';
  document.getElementById('btn-pause').textContent = '⏸ Pausa';
  showQuestion();
  startTimer();
}

// ─── Timer ───
function startTimer() {
  if (timerInterval) clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    if (!paused) {
      timerSeconds--;
      updateTimer();
      if (timerSeconds <= 0) finishQuiz();
    }
  }, 1000);
}

function updateTimer() {
  const m = Math.floor(timerSeconds / 60);
  const s = timerSeconds % 60;
  document.getElementById('timer').textContent =
    String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  if (timerSeconds < 300) document.getElementById('timer').style.color = '#dc2626';
}

function togglePause() {
  paused = !paused;
  if (paused) {
    pauseStart = new Date();
    document.getElementById('btn-pause').textContent = '▶ Riprendi';
    document.getElementById('timer').classList.add('paused');
  } else {
    pauseAccumulated += (new Date() - pauseStart) / 1000;
    document.getElementById('btn-pause').textContent = '⏸ Pausa';
    document.getElementById('timer').classList.remove('paused');
  }
}

// ─── Domanda ───
function showQuestion() {
  if (currentIdx >= questions.length) currentIdx = questions.length - 1;
  if (currentIdx < 0) currentIdx = 0;

  const q = questions[currentIdx];
  const container = document.getElementById('question-card');

  let html = `<div class="question-num">Domanda ${currentIdx + 1} di ${questions.length}</div>`;
  html += `<div class="question-text">${q.testo}</div>`;

  if (q.immagine) {
    html += `<div class="question-img"><img src="img/${q.immagine}" alt="struttura"></div>`;
  }

  html += `<div class="options">`;
  for (const l of ['a', 'b', 'c', 'd', 'e']) {
    if (q.opzioni[l]) {
      const selected = answers[currentIdx] === l ? ' selected' : '';
      html += `<div class="option${selected}" onclick="selectAnswer('${l}')">
        <span class="option-letter">${l.toUpperCase()}.</span>
        <span class="option-text">${q.opzioni[l]}</span>
      </div>`;
    }
  }
  html += `</div>`;

  container.innerHTML = html;

  document.getElementById('q-current').textContent = currentIdx + 1;
  document.getElementById('btn-prev').disabled = currentIdx === 0;
  document.getElementById('btn-next').disabled = currentIdx >= questions.length - 1;
  document.getElementById('btn-next2').disabled = currentIdx >= questions.length - 1;
  updateGrid();
}

function selectAnswer(letter) {
  answers[currentIdx] = letter;
  showQuestion();
}

function nextQuestion() {
  if (currentIdx < questions.length - 1) { currentIdx++; showQuestion(); }
}

function prevQuestion() {
  if (currentIdx > 0) { currentIdx--; showQuestion(); }
}

// ─── Griglia ───
function updateGrid() {
  const grid = document.getElementById('grid');
  const total = questions.length;
  let html = '';
  for (let i = 0; i < total; i++) {
    let cls = 'grid-item';
    if (answers[i] !== undefined) cls += ' done';
    if (i === currentIdx) cls += ' current';
    html += `<div class="${cls}" onclick="currentIdx=${i};showQuestion()">${i + 1}</div>`;
  }
  grid.innerHTML = html;
}

// ─── Conferma ───
function showConfirm() {
  document.getElementById('quiz').classList.add('hidden');
  document.getElementById('confirm').classList.remove('hidden');
  const total = questions.length;
  const answered = Object.keys(answers).length;
  document.getElementById('answered-count').textContent = `${answered} / ${total}`;
  document.getElementById('unanswered-warn').textContent =
    answered < total ? `⚠️ ${total - answered} domande senza risposta` : '';
}

function hideConfirm() {
  document.getElementById('confirm').classList.add('hidden');
  document.getElementById('quiz').classList.remove('hidden');
}

// ─── Consegna ───
function finishQuiz() {
  if (timerInterval) clearInterval(timerInterval);
  if (paused) { pauseAccumulated += (new Date() - pauseStart) / 1000; paused = false; }

  const timeUsed = Math.round((90 * 60 - timerSeconds) - pauseAccumulated);
  const h = Math.floor(timeUsed / 3600);
  const m = Math.floor((timeUsed % 3600) / 60);
  const timeStr = `${h}h ${String(m).padStart(2, '0')}m`;

  let correct = 0;
  const details = [];
  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    const given = answers[i] || null;
    const isCorrect = given === q.risposta_corretta;
    if (isCorrect) correct++;
    details.push({
      id: q.id, testo: q.testo, opzioni: q.opzioni,
      risposta_data: given, risposta_corretta: q.risposta_corretta,
      corretta: isCorrect, immagine: q.immagine
    });
  }

  document.getElementById('confirm').classList.add('hidden');
  document.getElementById('results').classList.remove('hidden');

  const score = document.getElementById('score');
  score.textContent = `${correct}/100`;
  score.className = 'score ' + (correct >= 70 ? 'good' : correct >= 50 ? 'ok' : 'bad');
  document.getElementById('time-used').textContent = timeStr;

  let detailHtml = '';
  for (let i = 0; i < details.length; i++) {
    const d = details[i];
    const cls = d.corretta ? 'correct' : 'wrong';
    const badge = d.corretta ? '✅ CORRETTA' : '❌ SBAGLIATA';
    detailHtml += `<div class="result-item ${cls}">`;
    detailHtml += `<span class="result-badge">Domanda ${i + 1} — ${badge}</span><br>`;
    detailHtml += `<strong>${d.testo}</strong><br>`;
    if (d.immagine) {
      detailHtml += `<img src="img/${d.immagine}" style="max-width:200px;margin:8px 0"><br>`;
    }
    for (const l of ['a', 'b', 'c', 'd', 'e']) {
      if (d.opzioni[l]) {
        let marker = '';
        if (l === d.risposta_corretta) marker = ' ← corretta';
        if (l === d.risposta_data && !d.corretta) marker = ' ← tua risposta';
        if (l === d.risposta_data && d.corretta) marker = ' ← tua risposta ✅';
        detailHtml += `${l.toUpperCase()}. ${d.opzioni[l]}${marker}<br>`;
      }
    }
    detailHtml += `</div>`;
  }
  document.getElementById('details').innerHTML = detailHtml;

  // Genera Markdown
  const now = new Date();
  const dataStr = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`;
  const oraStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  
  let md = `# Test Quiz Sedi Farmaceutiche — ${dataStr}\n\n`;
  md += `**Voto:** ${correct}/100 | **Tempo:** ${timeStr} | **Ora:** ${oraStr}\n\n---\n\n`;

  for (let i = 0; i < details.length; i++) {
    const d = details[i];
    md += `## ${d.corretta ? '✅ CORRETTA' : '❌ SBAGLIATA'} — Domanda ${i + 1}\n\n`;
    md += `${d.testo}\n\n`;
    if (d.immagine) md += `![struttura](img/${d.immagine})\n\n`;
    for (const l of ['a', 'b', 'c', 'd', 'e']) {
      if (d.opzioni[l]) {
        let marker = '';
        if (l === d.risposta_corretta) marker = ' ← **corretta**';
        if (l === d.risposta_data && !d.corretta) marker = ' ← **tua risposta**';
        if (l === d.risposta_data && d.corretta) marker = ' ← **tua risposta** ✅';
        md += `${l.toUpperCase()}. ${d.opzioni[l]}${marker}\n`;
      }
    }
    md += `\n---\n\n`;
  }
  md += `*Quiz generato da JorioHub 🌞*\n`;

  lastResultMD = md;

  // localStorage
  const history = JSON.parse(localStorage.getItem('quiz_history') || '[]');
  history.unshift({ data: dataStr, voto: correct, tempo: timeStr, md: md });
  if (history.length > 10) history.length = 10;
  localStorage.setItem('quiz_history', JSON.stringify(history));
}

// ─── Download ───
function downloadMD() {
  if (!lastResultMD) return;
  const now = new Date();
  const nome = `${String(now.getDate()).padStart(2,'0')}-${String(now.getMonth()+1).padStart(2,'0')}-${now.getFullYear()}-${document.getElementById('score').textContent.replace('/100','')}-${String(now.getHours()).padStart(2,'0')}-${String(now.getMinutes()).padStart(2,'0')}.md`;
  downloadText(nome, lastResultMD);
}

function downloadText(filename, text) {
  const blob = new Blob([text], { type: 'text/markdown' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// Mostra Condividi solo se supportato
if (navigator.share) { const bs = document.getElementById('btn-share'); if (bs) bs.style.display = ''; }

// ─── Condividi ───
function shareResult() {
  if (!lastResultMD) return;
  const now = new Date();
  const nome = `${String(now.getDate()).padStart(2,'0')}-${String(now.getMonth()+1).padStart(2,'0')}-${now.getFullYear()}-${document.getElementById('score').textContent.replace('/100','')}.md`;

  if (navigator.share && navigator.canShare) {
    const file = new File([lastResultMD], nome, { type: 'text/markdown' });
    const data = { files: [file], title: 'Risultato Quiz Sedi Farmaceutiche' };
    if (navigator.canShare(data)) {
      navigator.share(data).catch(() => downloadMD());
    } else {
      navigator.share({ title: 'Quiz Sedi Farmaceutiche', text: lastResultMD.substring(0, 200) + '...' })
        .catch(() => downloadMD());
    }
  } else {
    downloadMD();
  }
}

// ─── Keyboard ───
document.addEventListener('keydown', e => {
  if (document.getElementById('quiz').classList.contains('hidden')) return;
  if (['a', 'b', 'c', 'd', 'e'].includes(e.key.toLowerCase())) {
    selectAnswer(e.key.toLowerCase());
  } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
    e.preventDefault(); nextQuestion();
  } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
    e.preventDefault(); prevQuestion();
  }
});

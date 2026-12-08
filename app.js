const tracks = [
  { id: 'night', title: 'Night Time Breathwork', detail: '15 min · wind down', file: '15 Minute Night Time Breathwork Routine (528Hz)  .mp3' },
  { id: 'dmt', title: 'DMT Breathwork', detail: '20 min · energise', file: '20 Minute DMT Breathwork.mp3' },
  { id: '478', title: '4–7–8 Calm Breathing', detail: '5 min · unwind', file: '4-7-8 Calm Breathing Exercise I 5 Minute Guided Breathwork to Relax or Fall Asleep Fast.mp3' },
  { id: 'relax', title: 'Instant Relaxation', detail: '5 min · find calm', file: 'Instant Relaxation 5-Minute Guided Breathwork for Nervous System Regulation.mp3' }
];
const $ = selector => document.querySelector(selector);
const audio = $('#audio');
const storageKey = 'here-and-now-history-v1';
let records = [];
let current = 0;
let repeat = false;
let deadline = 0;
let timerHandle;
try { records = JSON.parse(localStorage.getItem(storageKey) || '[]'); if (!Array.isArray(records)) records = []; }
catch { $('#message').textContent = 'Your saved history could not be read.'; }
function save() {
  try { localStorage.setItem(storageKey, JSON.stringify(records)); return true; }
  catch { $('#message').textContent = 'History could not be saved. Please check your browser storage.'; $('#history-message').textContent = 'Your changes could not be saved. Please check your browser storage.'; return false; }
}
function time(value) {
  if (!Number.isFinite(value)) return '0:00';
  return `${Math.floor(value / 60)}:${String(Math.floor(value % 60)).padStart(2, '0')}`;
}
function renderTracks() {
  $('#tracks').replaceChildren(...tracks.map((track, index) => {
    const button = document.createElement('button');
    button.className = `track${current === index ? ' active' : ''}`;
    button.setAttribute('aria-label', `Play ${track.title}`);
    button.innerHTML = '<span class="track-symbol" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 2v20M2 12h20M5 5l14 14M19 5 5 19"/></svg></span><span><strong></strong><small></small></span><svg class="track-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';
    button.querySelector('strong').textContent = track.title;
    button.querySelector('small').textContent = track.detail;
    button.addEventListener('click', () => { selectTrack(index); $('.track-picker').open = false; play(); });
    return button;
  }));
}
function selectTrack(index) {
  current = index;
  audio.src = `Audio/${encodeURIComponent(tracks[index].file)}`;
  $('#track-name').textContent = tracks[index].title;
  $('#track-subtitle').textContent = tracks[index].detail;
  $('#seek').value = 0;
  $('#elapsed').textContent = '0:00';
  $('#duration').textContent = '0:00';
  renderTracks();
}
async function play() {
  try { await audio.play(); $('#message').textContent = ''; }
  catch { $('#message').textContent = 'Unable to play this audio. Please try again.'; }
}
function renderHistory() {
  $('#total').textContent = records.length;
  const list = $('#records');
  list.replaceChildren();
  if (!records.length) { const empty = document.createElement('p'); empty.className = 'empty'; empty.textContent = 'Your completed practices will appear here.'; list.append(empty); return; }
  for (const record of records) {
    const row = document.createElement('div'); row.className = 'record';
    const date = document.createElement('time'); date.dateTime = record.completedAt;
    date.textContent = new Date(record.completedAt).toLocaleString(undefined, { month:'short', day:'numeric', year:'numeric', hour:'numeric', minute:'2-digit' });
    const name = document.createElement('span'); name.textContent = tracks.find(track => track.id === record.trackId)?.title || record.trackId;
    const mood = document.createElement('select'); mood.setAttribute('aria-label', `Mood for ${name.textContent} on ${date.textContent}`);
    for (const label of ['Add a feeling', 'Calm', 'Rested', 'Grounded', 'Energised', 'Anxious', 'Tired', 'Other']) {
      const option = document.createElement('option'); option.value = label === 'Add a feeling' ? '' : label; option.textContent = label; mood.append(option);
    }
    mood.value = record.mood || '';
    mood.addEventListener('change', () => { records = updateMood(records, record.id, mood.value); save(); });
    const noteDetails = document.createElement('details');
    noteDetails.className = 'note-details';
    noteDetails.open = Boolean(record.note);
    const summary = document.createElement('summary');
    summary.textContent = 'Write about this moment';
    const note = document.createElement('textarea');
    note.rows = 3;
    note.placeholder = 'How are you feeling?';
    note.setAttribute('aria-label', `Written reflection for ${name.textContent} on ${date.textContent}`);
    note.value = record.note || '';
    note.addEventListener('input', () => { records = updateNote(records, record.id, note.value); save(); });
    noteDetails.append(summary, note);
    row.append(date, name, mood, noteDetails); list.append(row);
  }
}
function checkTimer() {
  if (!deadline) return false;
  const remaining = deadline - Date.now();
  if (remaining <= 0) { audio.pause(); deadline = 0; clearInterval(timerHandle); $('#timer').value = '0'; $('#timer-status').textContent = 'Timer ended'; return true; }
  $('#timer-status').textContent = `Stopping in ${Math.ceil(remaining / 60000)} min`;
}
$('#play').addEventListener('click', () => audio.paused ? play() : audio.pause());
$('#restart').addEventListener('click', () => { audio.currentTime = 0; });
$('#loop').addEventListener('click', event => { repeat = !repeat; event.currentTarget.setAttribute('aria-pressed', String(repeat)); });
$('#seek').addEventListener('input', event => { if (Number.isFinite(audio.duration)) audio.currentTime = audio.duration * Number(event.target.value) / 1000; });
$('#timer').addEventListener('change', event => { clearInterval(timerHandle); const minutes = Number(event.target.value); deadline = minutes ? Date.now() + minutes * 60000 : 0; $('#timer-status').textContent = ''; if (deadline) { checkTimer(); timerHandle = setInterval(checkTimer, 1000); } });
document.addEventListener('visibilitychange', checkTimer);
audio.addEventListener('play', () => { $('#play').classList.add('is-playing'); $('#play').setAttribute('aria-label', 'Pause'); });
audio.addEventListener('pause', () => { $('#play').classList.remove('is-playing'); $('#play').setAttribute('aria-label', 'Play'); });
audio.addEventListener('loadedmetadata', () => { $('#duration').textContent = time(audio.duration); });
audio.addEventListener('timeupdate', () => { $('#elapsed').textContent = time(audio.currentTime); if (Number.isFinite(audio.duration) && audio.duration) $('#seek').value = Math.round(audio.currentTime / audio.duration * 1000); checkTimer(); });
audio.addEventListener('ended', () => { records = addCompletion(records, tracks[current].id, new Date().toISOString()); save(); renderHistory(); const timerEnded = checkTimer(); if (repeat && !timerEnded) { audio.currentTime = 0; play(); } });
audio.addEventListener('error', () => { $('#message').textContent = 'Audio could not be loaded. Please check the audio files.'; });
$('#export').addEventListener('click', () => { const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), records }, null, 2)], { type: 'application/json' }); const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = `here-and-now-backup-${new Date().toISOString().slice(0,10)}.json`; link.click(); setTimeout(() => URL.revokeObjectURL(link.href), 1000); });
document.querySelectorAll('[data-screen]').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.screen').forEach(screen => { screen.hidden = screen.id !== button.dataset.screen; });
    document.querySelectorAll('[data-screen]').forEach(item => { if (item === button) item.setAttribute('aria-current', 'page'); else item.removeAttribute('aria-current'); });
    $('.track-picker').open = false;
    window.scrollTo(0, 0);
  });
});
selectTrack(0); renderHistory();


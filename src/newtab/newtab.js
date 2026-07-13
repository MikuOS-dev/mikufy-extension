/* ============================================================
   Mikufy New Tab - Main JavaScript
   ============================================================ */

(function () {
  'use strict';

  let currentSettings = null;
  let currentThemeId = 'classic';
  let phraseIndex = 0;
  let phraseTimer = null;
  let clockTimer = null;
  let particles = [];
  let animFrameId = null;

  /* --------------------------------------------------------
     Utility: send message to background
     -------------------------------------------------------- */
  function msg(action, data = {}) {
    return browser.runtime.sendMessage({ action, ...data });
  }

  /* --------------------------------------------------------
     Theme Application
     -------------------------------------------------------- */
  async function loadAndApplyTheme() {
    const themeId = await getActiveTheme();
    currentThemeId = themeId;
    const theme = getTheme(themeId);
    applyThemeToElement(document.documentElement, theme);
    updateThemeSwitcherUI(themeId);
  }

  function updateThemeSwitcherUI(activeThemeId) {
    const pills = document.querySelectorAll('.theme-pill');
    pills.forEach(pill => {
      pill.classList.toggle('active', pill.dataset.theme === activeThemeId);
    });
  }

  /* --------------------------------------------------------
     Clock
     -------------------------------------------------------- */
  function updateClock() {
    const now = new Date();
    const settings = currentSettings || {};
    const is24h = settings.clockFormat !== '12h';
    const showSecs = settings.showSeconds === true;

    let hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    let period = '';

    if (!is24h) {
      period = hours >= 12 ? ' PM' : ' AM';
      hours = hours % 12 || 12;
    }

    const timeStr = `${String(hours).padStart(2, '0')}:${minutes}${showSecs ? ':' + seconds : ''}${period}`;
    document.getElementById('clock-time').textContent = timeStr;

    const days = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
    const months = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
    const dateStr = `${days[now.getDay()]}, ${now.getDate()} de ${months[now.getMonth()]} ${now.getFullYear()}`;
    document.getElementById('clock-date').textContent = dateStr;
  }

  /* --------------------------------------------------------
     Greeting
     -------------------------------------------------------- */
  function updateGreeting() {
    const hour = new Date().getHours();
    let greeting, subtitle;

    if (hour >= 6 && hour < 12) {
      greeting = 'Bom dia ♪';
      subtitle = 'Que a melodia do dia comece!';
    } else if (hour >= 12 && hour < 18) {
      greeting = 'Boa tarde ♫';
      subtitle = 'Aproveite a ritmo da tarde!';
    } else {
      greeting = 'Boa noite ♬';
      subtitle = 'Uma noite tranquila e musical.';
    }

    document.getElementById('greeting-text').textContent = greeting;
    document.getElementById('greeting-subtitle').textContent = subtitle;
  }

  /* --------------------------------------------------------
     Search
     -------------------------------------------------------- */
  function initSearch() {
    const form = document.getElementById('search-form');
    const input = document.getElementById('search-input');

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const query = input.value.trim();
      if (query) {
        window.location.href = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
      }
    });
  }

  /* --------------------------------------------------------
     Quick Links
     -------------------------------------------------------- */
  async function loadQuickLinks() {
    const links = await getQuickLinks();
    renderQuickLinks(links);
  }

  function renderQuickLinks(links) {
    const grid = document.getElementById('quick-links-grid');
    grid.innerHTML = '';

    links.forEach(link => {
      const a = document.createElement('a');
      a.className = 'quick-link';
      a.href = link.url;
      a.target = '_self';

      const iconDiv = document.createElement('div');
      iconDiv.className = 'quick-link-icon';

      const pngPath = `../icons/png/${link.icon}-48.png`;
      const img = new Image();
      img.src = pngPath;
      img.alt = link.name;
      img.onerror = () => {
        img.remove();
        const letter = document.createElement('span');
        letter.className = 'icon-letter';
        letter.textContent = link.name.charAt(0);
        iconDiv.appendChild(letter);
      };
      img.width = 24;
      img.height = 24;
      iconDiv.appendChild(img);

      const nameSpan = document.createElement('span');
      nameSpan.className = 'quick-link-name';
      nameSpan.textContent = link.name;

      a.appendChild(iconDiv);
      a.appendChild(nameSpan);
      grid.appendChild(a);
    });
  }

  /* --------------------------------------------------------
     Miku Phrases / Quotes
     -------------------------------------------------------- */
  function loadPhrase(index) {
    const phrase = getPhraseByIndex(index);
    document.getElementById('quote-text').textContent = phrase.text;
    document.getElementById('quote-translation').textContent = phrase.translation;
    document.getElementById('quote-song').textContent = `— ${phrase.song} (${phrase.artist})`;
  }

  function nextPhrase() {
    phraseIndex = (phraseIndex + 1) % MIKU_PHRASES.length;
    loadPhrase(phraseIndex);
  }

  function initPhrases() {
    phraseIndex = Math.floor(Math.random() * MIKU_PHRASES.length);
    loadPhrase(phraseIndex);

    document.getElementById('quote-refresh').addEventListener('click', () => {
      nextPhrase();
    });

    phraseTimer = setInterval(nextPhrase, 30000);
  }

  /* --------------------------------------------------------
     Music Player
     -------------------------------------------------------- */
  let audioEl = null;
  let musicPlaylist = [];
  let musicState = { playing: false, currentTrack: 0, volume: 0.5 };

  function initMusicPlayer() {
    audioEl = document.getElementById('music-audio');
    audioEl.volume = musicState.volume;

    document.getElementById('music-play').addEventListener('click', togglePlay);
    document.getElementById('music-prev').addEventListener('click', prevTrack);
    document.getElementById('music-next').addEventListener('click', nextTrack);
    document.getElementById('music-volume').addEventListener('input', onVolumeChange);
    document.getElementById('music-progress').addEventListener('input', onSeek);

    audioEl.addEventListener('timeupdate', updateProgress);
    audioEl.addEventListener('ended', nextTrack);
    audioEl.addEventListener('loadedmetadata', onMetadataLoaded);
  }

  async function loadMusicState() {
    musicState = await getMusicState();
    audioEl.volume = musicState.volume;
    document.getElementById('music-volume').value = musicState.volume * 100;
  }

  async function loadMusicPlaylist() {
    musicPlaylist = await getMusicPlaylist();
    updateTrackDisplay();
    if (musicPlaylist.length > 0 && musicState.currentTrack < musicPlaylist.length) {
      loadTrack(musicState.currentTrack);
    }
  }

  function loadTrack(index) {
    if (index < 0 || index >= musicPlaylist.length) return;
    musicState.currentTrack = index;
    const track = musicPlaylist[index];
    audioEl.src = track.url;
    updateTrackDisplay();
    setMusicState(musicState);
  }

  function updateTrackDisplay() {
    const nameEl = document.getElementById('music-track-name');
    const artistEl = document.getElementById('music-track-artist');

    if (musicPlaylist.length === 0) {
      nameEl.textContent = 'Nenhuma faixa';
      artistEl.textContent = 'Adicione músicas nas configurações';
      return;
    }

    const track = musicPlaylist[musicState.currentTrack];
    if (track) {
      nameEl.textContent = track.name || 'Sem nome';
      artistEl.textContent = track.artist || 'Desconhecido';
    }
  }

  function togglePlay() {
    if (musicPlaylist.length === 0) return;

    if (audioEl.paused) {
      audioEl.play().catch(() => {});
      musicState.playing = true;
    } else {
      audioEl.pause();
      musicState.playing = false;
    }

    updatePlayButton();
    setMusicState(musicState);
  }

  function prevTrack() {
    if (musicPlaylist.length === 0) return;
    const idx = (musicState.currentTrack - 1 + musicPlaylist.length) % musicPlaylist.length;
    loadTrack(idx);
    if (musicState.playing) audioEl.play().catch(() => {});
  }

  function nextTrack() {
    if (musicPlaylist.length === 0) return;
    const idx = (musicState.currentTrack + 1) % musicPlaylist.length;
    loadTrack(idx);
    if (musicState.playing) audioEl.play().catch(() => {});
  }

  function onVolumeChange(e) {
    const vol = e.target.value / 100;
    audioEl.volume = vol;
    musicState.volume = vol;
    setMusicState(musicState);
  }

  function onSeek(e) {
    if (!audioEl.duration) return;
    const pct = e.target.value / 100;
    audioEl.currentTime = pct * audioEl.duration;
  }

  function updateProgress() {
    if (!audioEl.duration) return;
    const pct = (audioEl.currentTime / audioEl.duration) * 100;
    document.getElementById('music-progress-fill').style.width = pct + '%';
    document.getElementById('music-progress').value = pct;
    document.getElementById('music-time-current').textContent = formatTime(audioEl.currentTime);
    document.getElementById('music-time-total').textContent = formatTime(audioEl.duration);
  }

  function onMetadataLoaded() {
    document.getElementById('music-time-total').textContent = formatTime(audioEl.duration);
  }

  function updatePlayButton() {
    const playIcon = document.getElementById('music-play-icon');
    const pauseIcon = document.getElementById('music-pause-icon');
    if (musicState.playing) {
      playIcon.style.display = 'none';
      pauseIcon.style.display = 'block';
    } else {
      playIcon.style.display = 'block';
      pauseIcon.style.display = 'none';
    }
  }

  function formatTime(sec) {
    if (!sec || isNaN(sec)) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  /* --------------------------------------------------------
     Todo List
     -------------------------------------------------------- */
  let todos = [];

  async function loadTodos() {
    todos = await getTodos();
    renderTodos();
  }

  function renderTodos() {
    const list = document.getElementById('todo-list');
    list.innerHTML = '';

    todos.forEach((todo, idx) => {
      const li = document.createElement('li');
      li.className = 'todo-item' + (todo.done ? ' completed' : '');
      li.draggable = true;
      li.dataset.index = idx;

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.className = 'todo-checkbox';
      checkbox.checked = todo.done;
      checkbox.addEventListener('change', () => toggleTodo(idx));

      const text = document.createElement('span');
      text.className = 'todo-text';
      text.textContent = todo.text;

      const del = document.createElement('button');
      del.className = 'todo-delete';
      del.title = 'Remover';
      del.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
      del.addEventListener('click', () => removeTodo(idx));

      li.appendChild(checkbox);
      li.appendChild(text);
      li.appendChild(del);

      li.addEventListener('dragstart', onTodoDragStart);
      li.addEventListener('dragover', onTodoDragOver);
      li.addEventListener('drop', onTodoDrop);
      li.addEventListener('dragend', onTodoDragEnd);

      list.appendChild(li);
    });
  }

  function initTodoForm() {
    const form = document.getElementById('todo-form');
    const input = document.getElementById('todo-input');

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text) return;
      todos.push({ text, done: false, id: Date.now() });
      input.value = '';
      renderTodos();
      setTodos(todos);
    });
  }

  function toggleTodo(idx) {
    todos[idx].done = !todos[idx].done;
    renderTodos();
    setTodos(todos);
  }

  function removeTodo(idx) {
    todos.splice(idx, 1);
    renderTodos();
    setTodos(todos);
  }

  let dragSrcIdx = null;

  function onTodoDragStart(e) {
    dragSrcIdx = parseInt(e.currentTarget.dataset.index);
    e.currentTarget.style.opacity = '0.4';
    e.dataTransfer.effectAllowed = 'move';
  }

  function onTodoDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }

  function onTodoDrop(e) {
    e.preventDefault();
    const targetIdx = parseInt(e.currentTarget.dataset.index);
    if (dragSrcIdx === null || dragSrcIdx === targetIdx) return;

    const item = todos.splice(dragSrcIdx, 1)[0];
    todos.splice(targetIdx, 0, item);
    renderTodos();
    setTodos(todos);
  }

  function onTodoDragEnd(e) {
    e.currentTarget.style.opacity = '1';
    dragSrcIdx = null;
  }

  /* --------------------------------------------------------
     Notes
     -------------------------------------------------------- */
  let notes = [];

  async function loadNotes() {
    notes = await getNotes();
    renderNotes();
  }

  function renderNotes() {
    const container = document.getElementById('notes-container');
    container.innerHTML = '';

    notes.forEach((note, idx) => {
      const card = document.createElement('div');
      card.className = 'note-card';
      card.dataset.index = idx;

      const textDiv = document.createElement('div');
      textDiv.className = 'note-text';
      textDiv.textContent = note.text || 'Nota vazia...';
      textDiv.addEventListener('dblclick', () => startEditNote(card, idx));

      const actions = document.createElement('div');
      actions.className = 'note-actions';

      const editBtn = document.createElement('button');
      editBtn.className = 'note-action-btn';
      editBtn.title = 'Editar';
      editBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>';
      editBtn.addEventListener('click', () => startEditNote(card, idx));

      const delBtn = document.createElement('button');
      delBtn.className = 'note-action-btn note-delete';
      delBtn.title = 'Remover';
      delBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>';
      delBtn.addEventListener('click', () => removeNote(idx));

      actions.appendChild(editBtn);
      actions.appendChild(delBtn);

      card.appendChild(textDiv);
      card.appendChild(actions);
      container.appendChild(card);
    });
  }

  function startEditNote(card, idx) {
    const note = notes[idx];
    const existingText = card.querySelector('.note-text');
    if (existingText) existingText.style.display = 'none';

    const existingActions = card.querySelector('.note-actions');
    if (existingActions) existingActions.style.display = 'none';

    const textarea = document.createElement('textarea');
    textarea.className = 'note-textarea';
    textarea.value = note.text || '';
    textarea.rows = 3;

    const saveActions = document.createElement('div');
    saveActions.className = 'note-actions';

    const saveBtn = document.createElement('button');
    saveBtn.className = 'note-action-btn';
    saveBtn.title = 'Salvar';
    saveBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>';
    saveBtn.addEventListener('click', () => {
      notes[idx].text = textarea.value;
      renderNotes();
      setNotes(notes);
    });

    const cancelBtn = document.createElement('button');
    cancelBtn.className = 'note-action-btn note-delete';
    cancelBtn.title = 'Cancelar';
    cancelBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
    cancelBtn.addEventListener('click', () => renderNotes());

    saveActions.appendChild(saveBtn);
    saveActions.appendChild(cancelBtn);

    card.appendChild(textarea);
    card.appendChild(saveActions);
    textarea.focus();

    textarea.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        saveBtn.click();
      }
      if (e.key === 'Escape') {
        cancelBtn.click();
      }
    });
  }

  function addNote() {
    notes.push({ text: '', id: Date.now() });
    renderNotes();
    setNotes(notes);
    const container = document.getElementById('notes-container');
    const lastCard = container.lastElementChild;
    if (lastCard) {
      const idx = notes.length - 1;
      startEditNote(lastCard, idx);
    }
  }

  function removeNote(idx) {
    notes.splice(idx, 1);
    renderNotes();
    setNotes(notes);
  }

  function initNotes() {
    document.getElementById('note-add-btn').addEventListener('click', addNote);
  }

  /* --------------------------------------------------------
     Theme Switcher
     -------------------------------------------------------- */
  const AVAILABLE_THEMES = ['classic'];

  function initThemeSwitcher() {
    const pills = document.querySelectorAll('.theme-pill');
    pills.forEach(pill => {
      pill.addEventListener('click', async () => {
        const themeId = pill.dataset.theme;
        if (!AVAILABLE_THEMES.includes(themeId)) return;
        if (themeId === currentThemeId) return;

        const theme = getTheme(themeId);
        applyThemeToElement(document.documentElement, theme);
        currentThemeId = themeId;
        updateThemeSwitcherUI(themeId);

        await setActiveTheme(themeId);
      });
    });
  }

  /* --------------------------------------------------------
     Particle Canvas Animation
     -------------------------------------------------------- */
  const SHAPES = ['♪', '♫', '♬', '♡', '✦'];
  const MAX_PARTICLES = 50;
  let canvas, ctx;

  function initCanvas() {
    canvas = document.getElementById('particle-canvas');
    ctx = canvas.getContext('2d');
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
  }

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function spawnParticle() {
    if (particles.length >= MAX_PARTICLES) return;

    const theme = getTheme(currentThemeId);
    const color = theme.particleColor || '#39C5BB';

    particles.push({
      x: Math.random() * canvas.width,
      y: canvas.height + 20,
      vx: (Math.random() - 0.5) * 0.6,
      vy: -(0.3 + Math.random() * 0.7),
      shape: SHAPES[Math.floor(Math.random() * SHAPES.length)],
      size: 10 + Math.random() * 10,
      alpha: 0.15 + Math.random() * 0.35,
      wobbleSpeed: 0.01 + Math.random() * 0.02,
      wobbleAmp: 15 + Math.random() * 25,
      wobbleOffset: Math.random() * Math.PI * 2,
      life: 0,
      color: color
    });
  }

  function updateParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life += 1;
      p.x += p.vx + Math.sin(p.life * p.wobbleSpeed + p.wobbleOffset) * 0.4;
      p.y += p.vy;

      const progress = p.y / canvas.height;
      p.currentAlpha = p.alpha * Math.min(1, progress * 2) * Math.min(1, (1 - progress) * 2);

      if (p.y < -30 || p.currentAlpha <= 0) {
        particles.splice(i, 1);
      }
    }
  }

  function drawParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles.forEach(p => {
      ctx.globalAlpha = Math.max(0, p.currentAlpha || 0);
      ctx.fillStyle = p.color;
      ctx.font = `${p.size}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.shape, p.x, p.y);
    });

    ctx.globalAlpha = 1;
  }

  function particleLoop() {
    if (Math.random() < 0.15) {
      spawnParticle();
    }

    updateParticles();
    drawParticles();
    animFrameId = requestAnimationFrame(particleLoop);
  }

  function startParticles() {
    if (animFrameId) cancelAnimationFrame(animFrameId);
    particleLoop();
  }

  /* --------------------------------------------------------
     Storage Change Listener
     -------------------------------------------------------- */
  function listenStorageChanges() {
    browser.storage.onChanged.addListener((changes, area) => {
      if (area !== 'local') return;

      if (changes[STORAGE_KEYS.ACTIVE_THEME]) {
        const newTheme = changes[STORAGE_KEYS.ACTIVE_THEME].newValue;
        if (newTheme && newTheme !== currentThemeId) {
          const theme = getTheme(newTheme);
          applyThemeToElement(document.documentElement, theme);
          currentThemeId = newTheme;
          updateThemeSwitcherUI(newTheme);
        }
      }

      if (changes[STORAGE_KEYS.TODOS]) {
        todos = changes[STORAGE_KEYS.TODOS].newValue || [];
        renderTodos();
      }

      if (changes[STORAGE_KEYS.NOTES]) {
        notes = changes[STORAGE_KEYS.NOTES].newValue || [];
        renderNotes();
      }

      if (changes[STORAGE_KEYS.MUSIC_PLAYLIST]) {
        musicPlaylist = changes[STORAGE_KEYS.MUSIC_PLAYLIST].newValue || [];
        updateTrackDisplay();
      }

      if (changes[STORAGE_KEYS.MUSIC_STATE]) {
        const newState = changes[STORAGE_KEYS.MUSIC_STATE].newValue;
        if (newState) {
          musicState = newState;
          updatePlayButton();
        }
      }

      if (changes[STORAGE_KEYS.QUICK_LINKS]) {
        const newLinks = changes[STORAGE_KEYS.QUICK_LINKS].newValue;
        if (newLinks) renderQuickLinks(newLinks);
      }
    });
  }

  /* --------------------------------------------------------
     Initialization
     -------------------------------------------------------- */
  async function init() {
    currentSettings = await getSettings();

    initCanvas();
    startParticles();

    await loadAndApplyTheme();

    updateClock();
    clockTimer = setInterval(updateClock, 1000);
    updateGreeting();

    initSearch();
    initPhrases();
    initTodoForm();
    initNotes();
    initMusicPlayer();
    initThemeSwitcher();

    await Promise.all([
      loadQuickLinks(),
      loadTodos(),
      loadNotes(),
      loadMusicState(),
      loadMusicPlaylist()
    ]);

    updatePlayButton();
    listenStorageChanges();
  }

  document.addEventListener('DOMContentLoaded', init);
})();

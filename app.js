(() => {
  'use strict';
  const app = document.querySelector('#app');
  const announcer = document.querySelector('#announcer');
  const source = window.SWIPE_PROFILES;
  const profiles = Array.isArray(source) ? source.filter(p => p && ['displayName', 'realName', 'job', 'redFlag', 'photo'].every(k => typeof p[k] === 'string') && Array.isArray(p.hobbies) && p.hobbies.every(h => typeof h === 'string')) : [];
  const demoPhotos = new Set();
  let deck = [], results = [], index = 0, phase = 'intro', revealed = false, gesture = null;
  let cardMotion = null;
  let bioObserver = null;
  let closeBio = null;
  let suppressCardTapUntil = 0;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const heart = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20S3 14.7 3 8.5a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1C21 14.7 12 20 12 20Z" fill="currentColor"/></svg>';
  const cross = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  function announce(message) { announcer.textContent = message; }
  function photo(profile, number, className = '') {
    const fallback = `./assets/demo/portrait-${String((number % 8) + 1).padStart(2, '0')}.svg`;
    const demo = demoPhotos.has(profile.photo);
    return `<div class="photo-wrap ${className}"><img src="${esc(demo ? fallback : profile.photo)}" data-fallback="${fallback}" data-original="${esc(profile.photo)}" alt="${esc(profile.displayName)}${demo ? ' — illustrated demo portrait' : ' profile portrait'}" draggable="false"><span class="demo-badge" ${demo ? '' : 'hidden'}>ILLUSTRATED DEMO</span></div>`;
  }
  function bindPhotos() {
    app.querySelectorAll('img[data-fallback]').forEach(img => {
      img.addEventListener('error', () => {
        if (!img.dataset.fallback) return;
        demoPhotos.add(img.dataset.original);
        const fallback = img.dataset.fallback;
        delete img.dataset.fallback;
        img.src = fallback;
        img.alt += ' — illustrated demo portrait';
        img.parentElement.querySelector('.demo-badge').hidden = false;
      });
    });
  }
  function intro() {
    phase = 'intro';
    app.innerHTML = `<section class="intro"><div class="intro-copy"><p class="eyebrow">THE BACHELOR PARTY EDITION</p><h1>Mickael’s<br>last <em>swipe.</em></h1><p class="intro-lede">You know the guys.<br>But do you know your type?</p><div class="intro-rules"><p><span>1</span> Swipe left to pass. Right to match.</p><p><span>2</span> Defend your taste. Guess the guy.</p><p><span>3</span> Reveal. Laugh. Repeat.</p></div><button id="deal" class="primary deal">Deal the profiles ${heart}</button><p class="table-note">${profiles.length} profiles · no timer · pizza encouraged</p></div><div class="intro-art" aria-hidden="true"><div class="intro-glow"></div><div class="preview-card preview-back mystery-card"><span class="mystery-mark">?</span><div class="preview-caption">A familiar face?<small>Only one way to find out.</small></div></div><div class="preview-card preview-front mystery-card"><span class="mystery-mark">?</span><div class="preview-caption">Your next mystery<small>Deal the profiles to meet her.</small></div></div><div class="match-bubble">${heart}<div>It’s a match!<small>YOU’VE GOT SOME EXPLAINING TO DO.</small></div></div></div></section><footer class="intro-footer"><span>ONE GROOM. ${profiles.length} FAMILIAR FACES.</span><span>Pass. Match. Guess.</span></footer>`;
    document.querySelector('#deal').addEventListener('click', start);
  }
  function start() {
    deck = profiles.map((p, number) => ({...p, number}));
    // Fisher–Yates: every profile appears exactly once in each fresh round.
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    results = []; index = 0;
    showProfile();
    announce('The deck is shuffled. Swipe left to pass or right to match.');
  }
  function showProfile() {
    phase = 'choosing'; revealed = false; gesture = null;
    const p = deck[index];
    app.innerHTML = `<section class="game" aria-label="Swipe game"><div class="round-heading"><span>For Mickael <span class="for-you-heart" aria-hidden="true">♥</span></span><span>PROFILE <b>${index + 1}</b> / ${deck.length}</span></div><div class="progress" role="progressbar" aria-label="Profiles decided" aria-valuemin="0" aria-valuemax="${deck.length}" aria-valuenow="${results.length}"><span style="width:${results.length / deck.length * 100}%"></span></div><div class="card-stage"><div class="deck-feedback" aria-hidden="true"></div><article class="profile-card" id="card" tabindex="-1" aria-label="${esc(p.displayName)} profile">${photo(p, p.number)}<div class="portrait-shade"></div><div class="swipe-stamp" aria-hidden="true"></div><div class="profile-summary"><h2>${esc(p.displayName)}</h2><button id="view-bio" class="view-bio" aria-expanded="false" aria-controls="bio-sheet">View bio <span aria-hidden="true">ⓘ</span></button></div><section id="bio-sheet" class="bio-sheet" aria-label="Profile details" hidden inert><header class="bio-sheet-header"><span>About her</span><button id="close-bio" class="close-bio" aria-label="Close bio">${cross}</button></header><div class="profile-details" tabindex="0" role="region" aria-label="Profile bio and red flag"><div class="profile-copy"><span class="profile-kicker">Here for the plot</span><h2>${esc(p.displayName)}</h2><p class="job">${esc(p.job)}</p><div class="hobbies">${p.hobbies.map(h => `<span>${esc(h)}</span>`).join('')}</div>${p.bio ? `<p class="bio">${esc(p.bio)}</p>` : ''}</div><div class="red-flag"><span>THE RED FLAG <span aria-hidden="true">⚑</span></span><p>${esc(p.redFlag)}</p></div></div><span class="bio-scroll-hint" aria-hidden="true">Scroll to read more</span></section></article></div><div class="decision-area" id="decision-area"><p class="play-prompt">Trust your gut. We’ll judge your taste.</p><div class="choice-buttons"><button class="pass-button" id="pass"><span class="action-orb">${cross}</span><span class="action-label">Pass</span></button><button class="match-button" id="match"><span class="action-orb">${heart}</span><span class="action-label">Match</span></button></div><p class="control-hint">Swipe the photo or tap your verdict.</p></div></section>`;
    bindPhotos();
    document.querySelector('#pass').addEventListener('click', () => decide('pass'));
    document.querySelector('#match').addEventListener('click', () => decide('match'));
    const card = document.querySelector('#card');
    const details = card.querySelector('.profile-details');
    const updateBioHint = () => card.classList.toggle('bio-overflow', card.classList.contains('bio-open') && details.scrollHeight > details.clientHeight + 2 && details.scrollTop < details.scrollHeight - details.clientHeight - 8);
    details.addEventListener('scroll', updateBioHint, {passive: true});
    const sheet = card.querySelector('#bio-sheet');
    const viewBio = card.querySelector('#view-bio');
    const closeButton = card.querySelector('#close-bio');
    let bioMotion = null;
    function setBioOpen(open, animate = true) {
      if (open && phase === 'animating') return;
      bioMotion?.cancel();
      viewBio.setAttribute('aria-expanded', String(open));
      card.classList.toggle('bio-open', open);
      sheet.inert = !open;
      if (open) {
        sheet.hidden = false;
        details.scrollTop = 0;
        updateBioHint();
        closeButton.focus({preventScroll: true});
        if (animate && !reducedMotion.matches) {
          bioMotion = sheet.animate([
            {transform: 'translateY(100%)', opacity: .4},
            {transform: 'translateY(0)', opacity: 1}
          ], {duration: 360, easing: 'cubic-bezier(.16, 1, .3, 1)'});
        }
      } else {
        if (sheet.contains(document.activeElement)) viewBio.focus({preventScroll: true});
        card.classList.remove('bio-overflow');
        if (animate && !reducedMotion.matches && !sheet.hidden) {
          const closing = sheet.animate([
            {transform: 'translateY(0)', opacity: 1},
            {transform: 'translateY(100%)', opacity: .4}
          ], {duration: 220, easing: 'cubic-bezier(.4, 0, 1, 1)'});
          bioMotion = closing;
          closing.finished.then(() => {
            if (viewBio.getAttribute('aria-expanded') === 'false') sheet.hidden = true;
          }).catch(() => {});
        } else sheet.hidden = true;
      }
    }
    closeBio = () => setBioOpen(false, false);
    viewBio.addEventListener('click', () => setBioOpen(viewBio.getAttribute('aria-expanded') !== 'true'));
    closeButton.addEventListener('click', () => setBioOpen(false));
    card.addEventListener('click', event => {
      if (event.target.closest('button, .bio-sheet') || performance.now() < suppressCardTapUntil || phase === 'animating') return;
      setBioOpen(viewBio.getAttribute('aria-expanded') !== 'true');
    });
    card.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !sheet.hidden) {
        event.preventDefault();
        setBioOpen(false);
      }
    });
    // Observe the connected card only; disconnect when moving to the next profile.
    bioObserver?.disconnect();
    bioObserver = new ResizeObserver(updateBioHint);
    bioObserver.observe(details);
    card.addEventListener('pointerdown', pointerDown);
    card.addEventListener('pointermove', pointerMove);
    card.addEventListener('pointerup', pointerUp);
    card.addEventListener('pointercancel', cancelGesture);
    card.addEventListener('lostpointercapture', cancelGesture);
    if (!reducedMotion.matches) {
      cardMotion = card.animate([
        {transform: 'translate3d(0, 24px, 0) scale(.96)', opacity: 0},
        {transform: 'translate3d(0, 0, 0) scale(1)', opacity: 1}
      ], {duration: 400, easing: 'cubic-bezier(.16, 1, .3, 1)'});
    }
    if (index > 0) card.focus({preventScroll: true});
  }
  async function decide(choice) {
    if (phase !== 'choosing') return;
    // Lock before touching the DOM: duplicate taps, keys, or pointer events cannot score twice.
    phase = 'animating'; gesture = null;
    closeBio?.();
    results.push({profile: deck[index], choice, revealed: false});
    const card = document.querySelector('#card');
    const fromTransform = card.style.transform || 'translate3d(0, 0, 0) rotate(0deg)';
    cardMotion?.cancel();
    card.style.transform = ''; card.classList.remove('dragging');
    card.querySelector('.swipe-stamp').style.opacity = '';
    card.closest('.game').classList.remove('lean-pass', 'lean-match');
    const stamp = card.querySelector('.swipe-stamp');
    stamp.textContent = choice === 'match' ? 'LIKE' : 'NOPE';
    stamp.className = `swipe-stamp fixed ${choice}`;
    const progress = document.querySelector('.progress');
    progress.setAttribute('aria-valuenow', results.length);
    progress.firstElementChild.style.width = `${results.length / deck.length * 100}%`;
    document.querySelector('#decision-area').innerHTML = `<p class="play-prompt verdict">${choice === 'match' ? 'A match! Explain yourself, Mickael.' : 'A pass. Their loss… probably.'}</p><p class="guess-prompt" id="identity">Who’s behind the glow-up? Take a guess.</p><div class="reveal-actions"><button class="reveal-button" id="reveal" disabled>Reveal who it is</button><button class="next-button" id="next" disabled>Next profile</button></div>`;
    document.querySelector('#reveal').addEventListener('click', reveal);
    document.querySelector('#next').addEventListener('click', next);
    const feedback = document.querySelector('.deck-feedback');
    feedback.className = `deck-feedback active ${choice}`;
    feedback.innerHTML = `${choice === 'match' ? heart : cross}<span>${choice === 'match' ? 'It’s a match!' : 'Not your type.'}</span><small>Now, who’s behind the profile?</small>`;
    // Commit once, animate the verdict, then return this same profile for the party reveal.
    if (!reducedMotion.matches) {
      const direction = choice === 'match' ? 1 : -1;
      const distance = Math.max(window.innerWidth, 650);
      cardMotion = card.animate([
        {transform: fromTransform, opacity: 1},
        {transform: `translate3d(${direction * distance}px, -45px, 0) rotate(${direction * 26}deg)`, opacity: 0}
      ], {duration: 290, easing: 'cubic-bezier(.32, .05, .68, .35)', fill: 'forwards'});
      await cardMotion.finished.catch(() => {});
      if (!card.isConnected) return;
      cardMotion.cancel();
      cardMotion = card.animate([
        {transform: 'translate3d(0, 20px, 0) scale(.94)', opacity: 0},
        {transform: 'translate3d(0, 0, 0) scale(1)', opacity: 1}
      ], {duration: 340, easing: 'cubic-bezier(.16, 1, .3, 1)'});
      await cardMotion.finished.catch(() => {});
    }
    if (!card.isConnected) return;
    feedback.classList.remove('active');
    phase = 'decided';
    document.querySelector('#reveal').disabled = false;
    document.querySelector('#next').disabled = false;
    document.querySelector('#reveal').focus({preventScroll: true});
    announce(`${choice === 'match' ? 'Match' : 'Pass'} recorded. Guess who it is, then reveal or move to the next profile.`);
  }
  function reveal() {
    if (phase !== 'decided' || revealed) return;
    revealed = true;
    results[results.length - 1].revealed = true;
    document.querySelector('#identity').innerHTML = `Behind the glow-up: <strong>${esc(deck[index].realName)}</strong>`;
    closeBio?.();
    document.querySelector('.profile-summary h2').textContent = deck[index].realName;
    showOriginalPhoto(deck[index]);
    const button = document.querySelector('#reveal');
    button.textContent = 'Identity revealed'; button.disabled = true;
    document.querySelector('#next').focus({preventScroll: true});
    announce(`It’s ${deck[index].realName}. Tap Next profile when you’re ready.`);
  }
  function showOriginalPhoto(profile) {
    if (typeof profile.originalPhoto !== 'string' || !profile.originalPhoto.trim()) return;
    const card = document.querySelector('#card');
    const portrait = card.querySelector('.photo-wrap img');
    // Fetch originals only after Reveal; the home screen and guessing card stay spoiler-free.
    const original = new Image();
    original.onload = () => {
      if (!card.isConnected) return;
      const label = document.createElement('span');
      label.className = 'original-badge';
      label.textContent = 'Original photo';
      const toggle = document.createElement('button');
      toggle.className = 'photo-toggle';
      let showingOriginal = true;
      function updatePortrait() {
        card.classList.toggle('showing-original', showingOriginal);
        portrait.src = showingOriginal ? profile.originalPhoto : profile.photo;
        portrait.alt = showingOriginal ? `${profile.realName} — original photo` : `${profile.displayName} — edited portrait`;
        label.hidden = !showingOriginal;
        toggle.textContent = showingOriginal ? 'Show edited photo' : 'Show original photo';
        card.querySelector('.demo-badge').hidden = true;
        card.querySelector('.swipe-stamp').className = 'swipe-stamp';
        if (!reducedMotion.matches) portrait.animate([{opacity: .2}, {opacity: 1}], {duration: 260, easing: 'ease-out'});
      }
      toggle.addEventListener('click', () => {
        showingOriginal = !showingOriginal;
        updatePortrait();
      });
      card.append(label, toggle);
      updatePortrait();
    };
    original.onerror = () => {
      if (card.isConnected) announce(`It’s ${profile.realName}. The original photo couldn’t load.`);
    };
    original.src = profile.originalPhoto;
  }
  function next() {
    if (phase !== 'decided') return;
    index++;
    if (index >= deck.length) recap(); else showProfile();
  }
  function recap() {
    phase = 'recap'; gesture = null;
    bioObserver?.disconnect();
    const matches = results.filter(r => r.choice === 'match');
    const passes = results.filter(r => r.choice === 'pass');
    const group = (items, label, symbol) => `<section class="recap-group"><h3>${symbol} ${label} <span>${items.length}</span></h3>${items.length ? `<div class="recap-list">${items.map(r => `<article class="recap-item">${photo(r.profile, r.profile.number)}<div><h4>${esc(r.profile.displayName)}</h4><p>${r.revealed ? esc(r.profile.realName) : 'Identity not revealed'}</p></div><span class="recap-suit" aria-hidden="true">${symbol}</span></article>`).join('')}</div>` : `<p class="empty-group">${label === 'Matches' ? 'A tough crowd tonight.' : 'Everyone made the cut. Bold.'}</p>`}</section>`;
    app.innerHTML = `<section class="recap"><p class="eyebrow">THE RESULTS ARE IN</p><h1>A night of<br><em>bold choices.</em></h1><p class="recap-lede">${matches.length} ${matches.length === 1 ? 'match' : 'matches'}. ${passes.length} ${passes.length === 1 ? 'pass' : 'passes'}. Plenty to explain.</p><div class="recap-groups">${group(matches, 'Matches', '♥')}${group(passes, 'Passes', '×')}</div><div class="recap-bottom"><p>“Kim told us not to have too much fun.”</p><button class="primary" id="replay">Play again ${heart}</button><span class="table-note">New shuffle. Same questionable taste.</span></div></section>`;
    bindPhotos();
    document.querySelector('#replay').addEventListener('click', start);
    document.querySelector('#replay').focus({preventScroll: true});
    window.scrollTo(0, 0);
    announce(`Round complete. ${matches.length} matches and ${passes.length} passes.`);
  }
  function pointerDown(event) {
    if (phase !== 'choosing' || !event.isPrimary || event.button !== 0 || gesture || event.target.closest('button, .bio-sheet') || event.currentTarget.classList.contains('bio-open')) return;
    cardMotion?.cancel();
    gesture = {id: event.pointerId, x: event.clientX, y: event.clientY};
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function pointerMove(event) {
    if (!gesture || gesture.id !== event.pointerId || phase !== 'choosing') return;
    const dx = event.clientX - gesture.x, dy = event.clientY - gesture.y;
    const card = event.currentTarget;
    if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
      card.classList.add('dragging');
      const rotation = Math.max(-20, Math.min(20, dx * .065));
      // Follow the finger directly instead of clamping the card to a tiny wobble.
      card.style.transform = `translate3d(${dx}px, ${dy * .2}px, 0) rotate(${rotation}deg)`;
      const stamp = card.querySelector('.swipe-stamp');
      stamp.textContent = dx > 0 ? 'LIKE' : 'NOPE';
      stamp.className = `swipe-stamp ${dx > 0 ? 'match' : 'pass'}`;
      stamp.style.opacity = Math.min(1, Math.abs(dx) / 90);
      const game = card.closest('.game');
      game.classList.toggle('lean-match', dx > 25);
      game.classList.toggle('lean-pass', dx < -25);
    }
  }
  function pointerUp(event) {
    if (!gesture || gesture.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x, dy = event.clientY - gesture.y;
    gesture = null;
    if (Math.abs(dx) > 8 || Math.abs(dy) > 8) suppressCardTapUntil = performance.now() + 350;
    if (Math.abs(dx) >= 65 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      decide(dx > 0 ? 'match' : 'pass');
    } else cancelGesture();
  }
  function cancelGesture() {
    if (gesture) suppressCardTapUntil = performance.now() + 350;
    gesture = null;
    const card = document.querySelector('#card');
    if (!card || phase !== 'choosing') return;
    const fromTransform = card.style.transform;
    card.classList.remove('dragging'); card.style.transform = '';
    card.querySelector('.swipe-stamp').style.opacity = '';
    card.querySelector('.swipe-stamp').className = 'swipe-stamp';
    card.closest('.game').classList.remove('lean-pass', 'lean-match');
    if (fromTransform && !reducedMotion.matches) {
      cardMotion?.cancel();
      cardMotion = card.animate([
        {transform: fromTransform},
        {transform: 'translate3d(0, 0, 0) rotate(0deg)'}
      ], {duration: 440, easing: 'cubic-bezier(.2, 1.5, .4, 1)'});
    }
  }
  document.addEventListener('keydown', event => {
    if (event.repeat || event.altKey || event.ctrlKey || event.metaKey || /INPUT|TEXTAREA|SELECT/.test(event.target.tagName)) return;
    if (document.querySelector('#card.bio-open')) return;
    if (phase === 'choosing' && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      event.preventDefault(); decide(event.key === 'ArrowRight' ? 'match' : 'pass');
    }
  });
  if (!profiles.length) {
    app.innerHTML = '<section class="recap"><h1>The deck is empty.</h1><p>Add valid profiles to profiles.js, then refresh to play.</p></section>';
  } else intro();
})();

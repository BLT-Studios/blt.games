'use strict';

const still = matchMedia('(prefers-reduced-motion: reduce)');
const hero = document.querySelector('.hero');
const supportsDialog = typeof HTMLDialogElement === 'function' && 'showModal' in HTMLDialogElement.prototype;

if (hero) {
  const views = [...hero.querySelectorAll('.backdrop')];
  const swap = hero.querySelector('.swap');
  function playView() {
    for (const view of views) view.pause();
    if (still.matches || navigator.connection?.saveData || document.hidden) return;
    const active = views[hero.classList.contains('above') ? 1 : 0];
    active.muted = true;
    active.play().catch(() => {}); // Keep the poster if motion is blocked.
  }
  swap.hidden = false;
  swap.addEventListener('click', () => {
    const above = hero.classList.toggle('above');
    swap.querySelector('span').textContent = above ? 'Dive below' : 'Surface';
    playView();
  });
  still.addEventListener?.('change', playView);
  playView();
}

const intro = document.querySelector('.ocean video');
if (intro && !still.matches && !navigator.connection?.saveData) {
  intro.muted = true;
  intro.play().catch(() => {});
  still.addEventListener?.('change', () => intro.pause());
}

if (!still.matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('arrive');
      observer.unobserve(entry.target);
    }
  });
  document.querySelectorAll('.wrap').forEach(section => observer.observe(section));
}

function modal(label, title) {
  const dialog = document.createElement('dialog');
  dialog.setAttribute('aria-labelledby', label);
  dialog.innerHTML = '<div class="dialog-head"><h2></h2><button class="close" type="button" aria-label="Close" autofocus>' +
    '<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.7"><path d="M4 4l16 16m0-16L4 20"/></svg></button></div>';
  dialog.querySelector('h2').id = label;
  dialog.querySelector('h2').textContent = title;
  dialog.querySelector('button').onclick = () => dialog.close();
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const {top, bottom, left, right} = dialog.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dialog.close();
  });
  document.body.append(dialog);
  return dialog;
}

// Text cues live beside the player so a local file preview never needs a cross-origin VTT request.
const cues = [
  [0.23, 2.15, "[Soft, wet splats]"],
  [2.33, 4.32, "[A high metallic sting]\nBLT STUDIOS"],
  [4.52, 8.95, "[Low rumble, then piano and strings]"],
  [9.6, 13.41, "“I logged it and they deleted it.”\nDr. Isa Tennyson’s recovered dive log"],
  [14.0, 17.85, "When Isa vanished, they sent me.", 12],
  [18.08, 20.35, "[Short strokes on the strings]"],
  [20.6, 24.36, "[Dr. Isa Tennyson’s name is crossed out.\nA new label reads Dr. Lisa Rey.]"],
  [24.62, 28.75, "[A low pulse under the strings]"],
  [31.86, 34.43, "[A faint high note rings out]"],
  [35.08, 38.98, "[The bass descends. The hull resonates.]"],
  [39.93, 42.95, "[A metallic chime]\nISA TENNYSON • DIVER 07"],
  [43.08, 45.9, "[Live camera feed]\nSUBJECT • DR. LISA REY"],
  [46.13, 49.27, "[The strings quicken]"],
  [49.63, 54.85, "[Horns and violins swell]"],
  [55.55, 58.42, "[Handwritten warning]\nYOU’RE DONE. NO MORE DIVING."],
  [58.69, 63.9, "TIDEBOUND: CASPIAN SOUND\n[The opening piano phrase returns]"]
];

const scenes = [
  [0, 'With a wet splat and a metallic ping, an eye-topped sandwich lands above the words BLT Studios.'],
  [4.5, 'Music begins. Two drums marked Horizon Maritech sink beneath a boat.'],
  [9.5, '“I logged it and they deleted it.” Dr. Isa Tennyson, recovered dive log.'],
  [13.5, 'A boat crosses the Sound at sunrise. “When Isa vanished, they sent me.”'],
  [18, 'The windows of a station glow at the end of a pier.'],
  [20.5, 'On a locker, someone has crossed out Dr. Isa Tennyson’s name and added Dr. Lisa Rey’s.'],
  [24.5, 'A chain descends through sunlit water. Fronds of kelp sway.'],
  [31, 'A band of color runs down a fish’s flank.'],
  [35, 'A beam of light cuts across the bridge of a wreck.'],
  [39.5, 'A diver’s tag reads Horizon Maritech, Isa Tennyson, Diver 07, Caspian Sound.'],
  [43, 'A live feed tracks a boat. The monitor identifies Dr. Lisa Rey as the subject.'],
  [46.5, 'A security camera watches. A slick shimmers on the surface.'],
  [49.5, 'The music builds. A light glows in the depths.'],
  [55.5, 'A handwritten warning reads “You’re done. No more diving.”'],
  [58.5, 'Tidebound: Caspian Sound. The music fades.']
];

const gameplayCues = [
  [0, 4, '[Instrumental music begins]'],
  [8, 11, '[The strings rise]'],
  [16, 20, '[A steady pulse under the melody]'],
  [27, 30, 'Tidebound: Caspian Sound\n[Music fades]']
];
const gameplayScenes = [
  [0, 'An instrumental score plays over clips recorded in two development builds. From the helm, the player checks a chart and turns away from the dock.'],
  [7.5, 'Underwater, the player swims toward a ladder and surfaces by the station.'],
  [14.27, 'Inside the field lab, the player scans a sealed sample, picks it up and inserts it into the analyzer.'],
  [24, 'An in-engine view shows the marina at sundown.'],
  [27, 'Tidebound: Caspian Sound. The music fades.']
];

function enableFilm(selector, label, title, captionLines, descriptions, isGameplay = false) {
  const links = [...document.querySelectorAll(selector)];
  if (!links.length) return;
  const dialog = modal(label, title);
  dialog.insertAdjacentHTML('beforeend',
    '<video controls playsinline preload="none"></video>' +
    '<div class="dialog-foot"><details><summary>Read the transcript</summary></details>' +
    '<a class="link" download target="_blank" rel="noopener">MP4 file <span aria-hidden="true">↗</span></a></div>');
  const film = dialog.querySelector('video');
  film.poster = isGameplay ? 'media/field-lab.webp' : 'media/cover.jpg';
  film.width = isGameplay ? 1280 : 1600;
  film.height = isGameplay ? 720 : 670;
  film.setAttribute('aria-label', title);
  dialog.querySelector('a').href = links[0].href;
  const transcript = dialog.querySelector('details');
  if (window.VTTCue) {
    const track = film.addTextTrack('captions', 'English', 'en');
    for (const [start, end, line, position] of captionLines) {
      const cue = new VTTCue(start, end, line);
      if (position) {
        cue.snapToLines = false;
        cue.line = position;
      }
      track.addCue(cue);
    }
  }
  for (const [, line] of descriptions) {
    const p = document.createElement('p');
    p.textContent = line;
    transcript.append(p);
  }
  dialog.addEventListener('close', () => {
    film.pause();
    transcript.open = false;
  });
  for (const link of links) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.shiftKey || event.metaKey || event.altKey) return;
      event.preventDefault();
      document.querySelectorAll('.backdrop,.ocean video').forEach(view => view.pause());
      if (!film.src) film.src = link.href;
      dialog.showModal();
      dialog.scrollTop = 0;
      film.play().catch(() => {}); // Native controls remain available.
    });
  }
}

function enableFrames(frames) {
  const gallery = [...frames.querySelectorAll('figure')].map(figure => ({
    figure,
    a: figure.querySelector('a'),
    image: figure.querySelector('img'),
    name: figure.querySelector('figcaption').textContent
  }));
  const dialog = modal('still-title', 'Tidebound: Caspian Sound · Cinematic stills');
  const full = document.createElement('img');
  full.className = 'large-frame';
  full.width = 1920;
  full.height = 804;
  dialog.append(full);
  const thumbs = document.createElement('div');
  thumbs.className = 'thumbstrip';
  const labels = [];
  let active = 0;

  function select(index) {
    active = (index + gallery.length) % gallery.length;
    gallery.forEach(({figure, thumb}, i) => {
      figure.hidden = i !== active;
      if (i === active) thumb.setAttribute('aria-current', 'true');
      else thumb.removeAttribute('aria-current');
    });
    const current = gallery[active];
    for (const label of labels) {
      const count = document.createElement('span');
      count.className = 'count';
      count.textContent = (active + 1) + ' of ' + gallery.length;
      label.replaceChildren(current.name + ' ', count);
    }
    full.src = current.a.href;
    full.alt = current.image.alt;
  }

  for (const host of [frames, dialog]) {
    const rail = document.createElement('div');
    rail.className = 'rail';
    rail.innerHTML = '<p aria-live="polite" aria-atomic="true"></p><div class="turn"></div>';
    labels.push(rail.querySelector('p'));
    for (const delta of [-1, 1]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', delta < 0 ? 'Previous still' : 'Next still');
      button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65"><path d="M2 12h19m-8-8 8 8-8 8"/></svg>';
      if (delta < 0) button.querySelector('svg').style.transform = 'rotate(180deg)';
      button.onclick = () => select(active + delta);
      rail.querySelector('.turn').append(button);
    }
    host.append(rail);
    host.addEventListener('keydown', event => {
      if (!['ArrowLeft','ArrowRight'].includes(event.key) || event.metaKey || event.altKey) return;
      event.preventDefault();
      const isThumb = thumbs.contains(event.target);
      const isLink = gallery[active].a === event.target;
      select(active + (event.key === 'ArrowLeft' ? -1 : 1));
      if (isThumb) gallery[active].thumb.focus({preventScroll:true});
      if (isLink) gallery[active].a.focus({preventScroll:true});
    });
    let swipe;
    host.addEventListener('touchstart', event => {
      swipe = event.touches.length === 1 && event.target.matches('img') ? event.touches[0] : null;
    }, {passive:true});
    host.addEventListener('touchend', event => {
      if (!swipe || event.touches.length) return;
      const end = event.changedTouches[0];
      const dx = end.clientX - swipe.clientX;
      const dy = end.clientY - swipe.clientY;
      swipe = null;
      if (Math.abs(dx) > Math.max(52, Math.abs(dy) * 1.6)) select(active + (dx > 0 ? -1 : 1));
    }, {passive:true});
  }
  gallery.forEach((item, i) => {
    const {figure, image, a, name} = item;
    figure.querySelector('figcaption').hidden = true;
    const thumb = document.createElement('button');
    thumb.type = 'button';
    thumb.setAttribute('aria-label', 'Show ' + name);
    const preview = image.cloneNode();
    preview.alt = '';
    thumb.append(preview);
    thumb.onclick = () => select(i);
    thumbs.append(thumb);
    item.thumb = thumb;
    a.insertAdjacentHTML('beforeend', '<span class="enlarge" aria-hidden="true"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 3h7v7m0-7-7 7M3 14v7h7m-7 0 7-7"/></svg></span>');
    a.setAttribute('aria-haspopup', 'dialog');
    a.setAttribute('aria-label', 'Enlarge ' + name + '. ' + image.alt);
    a.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      select(i);
      dialog.showModal();
    });
  });
  dialog.addEventListener('close', () => gallery[active].a.focus({preventScroll:true}));
  frames.append(thumbs);
  frames.classList.add('enhanced');
  select(0);
}

if (supportsDialog) {
  enableFilm('[data-film]', 'film-title', 'Tidebound: Caspian Sound · Last Known Position', cues, scenes);
  enableFilm('[data-playtest]', 'playtest-title', 'Tidebound: Caspian Sound · Fieldwork', gameplayCues, gameplayScenes, true);
  const frames = document.querySelector('.frames');
  if (frames) enableFrames(frames);
}

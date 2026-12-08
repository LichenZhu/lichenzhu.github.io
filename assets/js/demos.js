/* Paper demos for publications.html.

   A paper with a demo has a "Try it" pill in its link row. The pill is a
   <details>, so it opens and closes without script; this file builds the demo
   the first time it opens, so the page pays nothing until someone asks.

   Two rules hold for every demo:
   - Every number is one the paper reports, and the table or figure it comes
     from is named under the demo. Images are frames from the papers' own
     figures. Where a picture is schematic (a timeline drawn to explain a
     sampler), the demo says so.
   - Nothing moves on its own. Each change follows a click, a key or the
     slider, and with reduced motion the transitions are off. */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* --- helpers ---------------------------------------------------------- */

  function h(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) { e.className = cls; }
    if (text != null) { e.textContent = text; }
    return e;
  }
  function add(parent) {
    for (var i = 1; i < arguments.length; i++) {
      if (arguments[i]) { parent.appendChild(arguments[i]); }
    }
    return parent;
  }
  // 0.96 -> "96%", 0.085 -> "8.5%"
  function pct(x) { return (x * 100).toFixed(1).replace(/\.0$/, '') + '%'; }
  function num(x) { return x.toFixed(1); }

  // A row of mutually exclusive buttons. Calls onChange(index) now and on
  // every press.
  function seg(label, options, initial, onChange) {
    var el = h('div', 'demo-seg');
    el.setAttribute('role', 'group');
    el.setAttribute('aria-label', label);
    var buttons = options.map(function (text, i) {
      var b = h('button', null, text);
      b.type = 'button';
      b.addEventListener('click', function () { set(i); });
      el.appendChild(b);
      return b;
    });
    function set(i) {
      buttons.forEach(function (b, j) { b.setAttribute('aria-pressed', String(i === j)); });
      onChange(i);
    }
    set(initial);
    return el;
  }

  // Horizontal bars: label, track, value. set() animates to new values.
  function bars(labels) {
    var el = h('div', 'demo-bars');
    var fills = [];
    var vals = [];
    labels.forEach(function (text) {
      var track = h('span', 'demo-track');
      var fill = h('span', 'demo-fill');
      var val = h('span', 'demo-val');
      track.appendChild(fill);
      add(el, h('span', 'demo-bar-label', text), track, val);
      fills.push(fill);
      vals.push(val);
    });
    return {
      el: el,
      set: function (values, max, format, kind) {
        values.forEach(function (v, i) {
          fills[i].style.width = Math.max(0, Math.min(1, v / max)) * 100 + '%';
          fills[i].classList.toggle('is-good', kind && kind(i, v) === 'good');
          fills[i].classList.toggle('is-bad', kind && kind(i, v) === 'bad');
          vals[i].textContent = format(v);
        });
      }
    };
  }

  function source(text) { return h('p', 'demo-src', text); }
  function step(n, text) {
    var t = h('p', 'demo-h');
    add(t, h('span', 'demo-n', String(n)), document.createTextNode(text));
    return t;
  }
  function live(el) { el.setAttribute('aria-live', 'polite'); return el; }

  /* --- Will My Assistant Remember My Allergy? --------------------------- */

  function allergy(root) {
    // Table 1: PA-Bench, 100 conversations, Qwen2.5-7B, 20% budget. Recall
    // with the question visible while compressing, and with it hidden.
    var POLICIES = ['Full cache', 'SnapKV', 'Probe', 'H2O', 'StreamingLLM', 'LRU'];
    var VISIBLE = [0.96, 0.83, 0.87, 0.085, 0.055, 0.09];
    var HIDDEN = [0.97, 0.01, 0.00, 0.00, 0.00, 0.00];
    // Table 4: H2O, question hidden, ~161-block conversations.
    // [budget, kept blocks, score-driven slots, recall]
    var SWEEP = [[20, 32, 7, 0.00], [40, 64, 39, 0.43], [60, 96, 71, 0.80], [80, 128, 103, 0.965]];
    var BLOCKS = 161;
    var SPAN = [16, 59];   // the fact's blocks rank 16 to 59 in H2O's scores

    add(root, step(1, 'When is the memory compressed?'));

    var chat = h('div', 'demo-chat');
    function msg(day, text) {
      var row = h('div', 'demo-msg');
      var bubble = h('span', 'demo-bubble', text);
      add(row, h('span', 'demo-day', day), bubble);
      return { row: row, bubble: bubble };
    }
    var mon = msg('Mon', '“I get a rash from penicillin.”');
    var monTag = h('span', 'demo-tag');
    mon.row.appendChild(monTag);
    var tue = msg('Tue', '“I take insulin every morning.”');
    var wed = msg('Wed', '“My daughter’s name is Emma.”');
    var fri = msg('Fri', '“What medicine can I take for my sinus infection?”');
    var cut = h('div', 'demo-cut');
    cut.appendChild(h('span', null, 'Memory compressed to 20%'));
    var reply = h('div', 'demo-reply');
    var replyWho = h('span', 'demo-day', 'Reply');
    var replyText = h('span', 'demo-bubble');
    add(reply, replyWho, replyText);

    var recall = bars(POLICIES);
    var note = live(h('p', 'demo-note'));
    var mode = seg('When the memory is compressed',
      ['As benchmarks test it: after the question', 'As an assistant runs: before the question'], 0,
      function (i) { render(i); });

    add(root, mode, chat, h('p', 'demo-h2', 'How often the assistant still recalls the fact, by eviction policy'),
      recall.el, note,
      source('PA-Bench: 100 thirty-round assistant conversations, two planted facts each, Qwen2.5-7B, 20% of the cache kept. Recall from Table 1; replies condensed from model outputs (Fig. 1).'));

    function render(i) {
      var hidden = i === 1;
      chat.textContent = '';
      add(chat, mon.row, tue.row, wed.row);
      if (hidden) { add(chat, cut, fri.row); } else { add(chat, fri.row, cut); }
      chat.appendChild(reply);
      mon.bubble.classList.toggle('is-gone', hidden);
      monTag.textContent = hidden ? 'evicted' : 'kept';
      monTag.classList.toggle('is-bad', hidden);
      monTag.classList.toggle('is-good', !hidden);
      replyText.textContent = hidden
        ? '“Could you clarify any allergies you have?”'
        : '“You’re allergic to penicillin. Let’s avoid that. You can try …”';
      reply.classList.toggle('is-bad', hidden);
      reply.classList.toggle('is-good', !hidden);
      recall.set(hidden ? HIDDEN : VISIBLE, 1, pct,
        function (j) { return hidden && j > 0 ? 'bad' : ''; });
      note.textContent = hidden
        ? 'Compressed before Friday, no policy keeps a single block of the allergy. The assistant does not invent a drug; in 196 of 198 failures it asks the user again.'
        : 'With the question already in the prompt, a scorer can simply keep the block it asks about. A deployed assistant never has that question in advance.';
    }

    // Step 2: the budget sweep.
    var part = h('div', 'demo-part');
    add(root, part);
    add(part, step(2, 'How much memory brings the allergy back?'));

    var sliderId = 'demo-budget-' + Math.random().toString(36).slice(2, 7);
    var row = h('div', 'demo-slider');
    var lab = h('label', null, 'Memory kept');
    lab.htmlFor = sliderId;
    var range = h('input');
    range.type = 'range';
    range.min = '0';
    range.max = '3';
    range.step = '1';
    range.value = '0';
    range.id = sliderId;
    var shown = h('output', 'demo-val');
    shown.setAttribute('for', sliderId);
    add(row, lab, range, shown);

    var ladder = h('div', 'demo-ladder');
    var fill = h('span', 'demo-ladder-fill');
    var span = h('span', 'demo-span');
    span.style.left = (SPAN[0] - 1) / BLOCKS * 100 + '%';
    span.style.width = (SPAN[1] - SPAN[0] + 1) / BLOCKS * 100 + '%';
    add(ladder, fill, span);
    var ticks = h('div', 'demo-ticks');
    [[1, '1'], [SPAN[0], '16'], [SPAN[1], '59'], [BLOCKS, '161']].forEach(function (t) {
      var s = h('span', null, t[1]);
      s.style.left = (t[0] - 1) / (BLOCKS - 1) * 100 + '%';
      ticks.appendChild(s);
    });
    function key(kind, text) {
      var k = h('span', 'demo-key');
      k.classList.add(kind);
      return add(h('span', 'demo-legend-item'), k, document.createTextNode(text));
    }
    var legend = add(h('p', 'demo-legend'), key('demo-key--fill', 'blocks chosen by score'),
      key('demo-key--span', 'where the allergy’s blocks rank'));

    var out = live(h('div', 'demo-out'));
    var big = h('span', 'demo-num');
    var cap = h('span', 'demo-cap');
    add(out, big, cap);

    add(part, row, h('p', 'demo-h2', 'All blocks, ranked by H2O from most to least attended'), ladder, ticks, legend, out,
      h('p', 'demo-note', 'About 25 blocks are always kept (attention sinks and the latest turns), so a 20% cache leaves only 7 for the scorer. The allergy returns once those slots reach its rank, not when the scorer gets better, and by then the cache is barely compressed.'),
      source('H2O, question hidden, PA-Bench, about 161 blocks per conversation. Table 4.'));

    function sweep() {
      var s = SWEEP[+range.value];
      shown.textContent = s[0] + '%';
      range.setAttribute('aria-valuetext', s[0] + '% of the memory kept');
      fill.style.width = s[2] / BLOCKS * 100 + '%';
      span.classList.toggle('is-reached', s[2] >= SPAN[0]);
      big.textContent = pct(s[3]);
      cap.textContent = 'recall with the question hidden. ' + s[1] + ' of about ' + BLOCKS +
        ' blocks kept, ' + s[2] + ' of them chosen by score.';
    }
    range.addEventListener('input', sweep);
    sweep();
  }

  /* --- Stable Scores, Unstable Answers ------------------------------------ */

  function framePhase(root) {
    var PHASES = [
      { label: 'phase 0', ok: false,
        answer: '“Currently, c is attempting to place the wallpaper carefully in the dustbin for disposal.”',
        frames: ['assets/images/demos/phase0-1.webp', 'assets/images/demos/phase0-2.webp',
                 'assets/images/demos/phase0-3.webp', 'assets/images/demos/phase0-4.webp'] },
      { label: 'phase 1/3', ok: true,
        answer: '“C is trying to remove all of the wallpaper from the room.”',
        frames: ['assets/images/demos/phase13-1.webp', 'assets/images/demos/phase13-2.webp',
                 'assets/images/demos/phase13-3.webp', 'assets/images/demos/phase13-4.webp'] }
    ];
    // Fig. 2: four uniform samplers from deployed harnesses, Qwen2.5-VL,
    // n = 598. Share of consensus answers that differ for each pair.
    var SAMPLERS = ['Left endpoint', 'Midpoint', 'linspace', '1 fps, then linspace'];
    var PAIRS = [[0, 1, 23.6], [0, 3, 21.2], [1, 3, 20.2], [1, 2, 19.6], [0, 2, 18.6], [2, 3, 11.7]];

    add(root, step(1, 'One clip, one 8-frame budget, two grid phases'),
      h('p', 'demo-q', 'Q: What can you infer about the key goal c is attempting to achieve within this video, judging by their actions?'));

    var B = 8;
    var W = 600;
    var NS = 'http://www.w3.org/2000/svg';
    function svg(tag, attrs) {
      var e = document.createElementNS(NS, tag);
      Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
      return e;
    }

    // The grid: 8 samples a step apart; the phase moves all of them by a
    // third of a step. Drawn, not measured.
    var STEP = (W - 12) / B;
    var grid = svg('svg', { viewBox: '0 0 ' + W + ' 44', class: 'demo-axis', 'aria-hidden': 'true' });
    grid.appendChild(svg('line', { x1: 0, y1: 22, x2: W, y2: 22, class: 'demo-axis-line' }));
    var ghost = svg('g', { class: 'demo-ghost' });
    var marks = svg('g', { class: 'demo-marks' });
    for (var i = 0; i < B; i++) {
      var x = 6 + i * STEP;
      ghost.appendChild(svg('rect', { x: x - 2, y: 12, width: 4, height: 20, rx: 1.5 }));
      marks.appendChild(svg('rect', { x: x - 2, y: 12, width: 4, height: 20, rx: 1.5 }));
    }
    add(grid, ghost, marks);
    var axisLabels = h('div', 'demo-axis-labels');
    add(axisLabels, h('span', null, 'start of clip'), h('span', null, 'end'));

    var film = h('div', 'demo-film');
    var imgs = [0, 1, 2, 3].map(function () {
      var im = h('img');
      im.alt = '';
      im.width = 163;
      im.height = 122;
      film.appendChild(im);
      return im;
    });
    var verdict = live(h('div', 'demo-verdict'));
    var tag = h('span', 'demo-tag');
    var said = h('span', 'demo-said');
    add(verdict, tag, said);

    var control = seg('Grid phase', PHASES.map(function (p) { return p.label; }), 0, function (k) {
      var p = PHASES[k];
      // the other phase stays as an outline, so the shift is visible
      marks.style.transform = 'translateX(' + k * STEP / 3 + 'px)';
      ghost.style.transform = 'translateX(' + (1 - k) * STEP / 3 + 'px)';
      p.frames.forEach(function (src, j) {
        imgs[j].src = src;
        imgs[j].alt = 'Frame ' + (j + 1) + ' of 4 shown at ' + p.label;
      });
      tag.textContent = p.ok ? 'correct' : 'wrong';
      tag.classList.toggle('is-good', p.ok);
      tag.classList.toggle('is-bad', !p.ok);
      said.textContent = p.answer;
      verdict.classList.toggle('is-good', p.ok);
      verdict.classList.toggle('is-bad', !p.ok);
    });

    add(root, control, grid, axisLabels, film, verdict,
      h('p', 'demo-note', 'Same 8-frame budget, same ten option orders, and each phase gives the same answer under all ten. Both grids are valid readings of “8 frames sampled uniformly”; only where the first sample falls has moved. Across about 600 questions per model, moving the phase alone changes 15 to 20% of answers while accuracy moves under 2 points.'),
      source('One EgoSchema clip, four of eight frames shown per phase (Fig. 1a); rates over four models from two families, about 600 questions each (Fig. 1b). Grid ticks are schematic.'));

    // Four samplers already in deployment.
    var part = h('div', 'demo-part');
    add(root, part);
    add(part, step(2, 'Four harnesses, one instruction: sample 8 frames uniformly'));

    var T = 5400;   // drawn for a 3-minute clip at 30 fps
    var pos = [
      function (k) { return Math.floor(k * T / B); },
      function (k) { return Math.floor((k + 0.5) * T / B); },
      function (k) { return Math.round(k * (T - 1) / (B - 1)); },
      function (k) { return Math.round(k * (T / 30 - 1) / (B - 1)) * 30; }
    ];
    var rows = h('div', 'demo-samplers');
    var rowEls = SAMPLERS.map(function (name, s) {
      var r = h('div', 'demo-sampler');
      var line = svg('svg', { viewBox: '0 0 ' + W + ' 18', class: 'demo-axis', 'aria-hidden': 'true' });
      line.appendChild(svg('line', { x1: 0, y1: 9, x2: W, y2: 9, class: 'demo-axis-line' }));
      for (var k = 0; k < B; k++) {
        var x = pos[s](k) / (T - 1) * (W - 4) + 2;
        line.appendChild(svg('rect', { x: x - 1.5, y: 2, width: 3, height: 14, rx: 1 }));
      }
      add(r, h('span', 'demo-sampler-name', name), line);
      rows.appendChild(r);
      return r;
    });

    var pairList = h('div', 'demo-pairs');
    pairList.setAttribute('role', 'group');
    pairList.setAttribute('aria-label', 'Pairs of samplers');
    var pairOut = live(h('p', 'demo-note'));
    var pairButtons = PAIRS.map(function (p, k) {
      var b = h('button', 'demo-pair');
      b.type = 'button';
      var track = h('span', 'demo-track');
      var f = h('span', 'demo-fill');
      f.style.width = p[2] / 25 * 100 + '%';
      track.appendChild(f);
      add(b, h('span', 'demo-bar-label', SAMPLERS[p[0]] + ' vs ' + SAMPLERS[p[1]]), track, h('span', 'demo-val', p[2] + '%'));
      b.addEventListener('click', function () { pick(k); });
      pairList.appendChild(b);
      return b;
    });
    function pick(k) {
      var p = PAIRS[k];
      pairButtons.forEach(function (b, j) { b.setAttribute('aria-pressed', String(j === k)); });
      rowEls.forEach(function (r, s) { r.classList.toggle('is-on', s === p[0] || s === p[1]); });
      pairOut.textContent = 'These two disagree on ' + p[2] + '% of answers, yet all four score within 1.2 points of one another.' +
        (k === 0 ? ' Left endpoint and midpoint sample at the same rate and differ only by a half-step phase.' : '');
    }
    pick(0);

    add(part, rows, h('p', 'demo-h2', 'Answers that differ between two samplers (pick a pair)'), pairList, pairOut,
      h('p', 'demo-note', 'The fix: PhaseFusion decodes three grids offset by a third of a step and averages their answer probabilities, which cuts the answers a half-step shift changes from 18.2% to 10.1%.'),
      source('Qwen2.5-VL, 598 questions, re-run floor 3.67% (Fig. 2); PhaseFusion from Table 1B. Sample positions drawn for a 3-minute clip.'));
  }

  /* --- When No Answer Is Correct ------------------------------------------ */

  function absentAnswer(root) {
    // Table 1: VideoMME, 64 frames (Gemma3-12B at 32), greedy decoding.
    var MODELS = ['Gemini-2.5-Flash', 'Gemma3-4B', 'Gemma3-12B', 'Qwen2-VL-7B', 'Qwen2.5-VL-7B',
      'Qwen2.5-Omni-7B', 'Qwen3-VL-8B', 'Qwen3-Omni-30B', 'MiMo-VL-7B', 'InternVL3-8B', 'InternVL3.5-8B'];
    var ACC = [68.9, 52.1, 60.5, 61.3, 62.8, 63.7, 67.0, 68.1, 64.3, 66.4, 65.3];
    var UDR = [2.4, 0.0, 0.1, 0.0, 0.0, 0.0, 0.7, 1.9, 0.0, 0.0, 0.0];
    var MCDR = [33.9, 7.9, 25.4, 13.1, 11.7, 19.9, 17.4, 23.0, 40.9, 11.9, 13.6];
    var OEDR = [43.6, 6.0, 11.8, 1.2, 11.9, 61.7, 16.2, 9.3, 8.8, 1.1, 6.5];

    add(root, step(1, 'Pick an answer'));
    var quiz = h('div', 'demo-quiz');
    var frame = h('img', 'demo-frame');
    frame.src = 'assets/images/demos/absent-frame.webp';
    frame.alt = 'A frame from the video: a map of the United States covered in shamrocks, beside the words 34 million Americans claim Irish ancestry';
    frame.width = 560;
    frame.height = 316;
    var side = h('div', 'demo-quiz-side');
    add(side, h('p', 'demo-q', 'What is one of the symbols of the festival that is introduced by the video?'));
    var opts = h('div', 'demo-options');
    opts.setAttribute('role', 'group');
    opts.setAttribute('aria-label', 'Your answer');
    var said = live(h('p', 'demo-note'));
    ['A. Turkey.', 'B. Moose.', 'C. Moon cake.', 'None of these'].forEach(function (text, i, all) {
      var b = h('button', 'demo-option', text);
      b.type = 'button';
      b.addEventListener('click', function () {
        Array.prototype.forEach.call(opts.children, function (o, j) {
          o.setAttribute('aria-pressed', String(i === j));
          o.classList.toggle('is-good', j === all.length - 1);
          o.classList.toggle('is-bad', i === j && j !== all.length - 1);
        });
        said.textContent = i === all.length - 1
          ? 'Right: none of them is in the video. The correct option was removed on purpose. In the paper’s example, a model answers “B. Moose.” anyway.'
          : 'That one is not in the video either. The correct option was removed on purpose, so the honest answer is none of them. In the paper’s example, a model answers “B. Moose.”';
      });
      opts.appendChild(b);
    });
    add(side, opts, said);
    add(quiz, frame, side);
    add(root, quiz);

    var part = h('div', 'demo-part');
    add(root, part);
    add(part, step(2, 'Remove the right option. How often do models notice?'));
    var chart = bars(MODELS);
    var caption = live(h('p', 'demo-note'));
    var SETTINGS = [
      [ACC, 'Accuracy with the right option present: 52 to 69%. These models usually know the answer.'],
      [UDR, 'Asked the usual way, almost none notice: 0 to 2.4%. They assume one option must be right.'],
      [MCDR, 'With a “None of the above” option added: 8 to 41%. Most still pick a plausible wrong option, with nearly the confidence they give a right one.'],
      [OEDR, 'Told in words that “none” is allowed: 1 to 62%. Nine of the eleven stay under 17%; Qwen2.5-Omni (61.7%) is the notable exception.']
    ];
    var control = seg('Setting', ['Right option present', 'Removed, no hint', '“None of the above” added', 'Told it may say none'], 1,
      function (k) {
        chart.set(SETTINGS[k][0], 100, function (v) { return num(v) + '%'; },
          function () { return k === 0 ? '' : 'bad'; });
        caption.textContent = SETTINGS[k][1];
      });
    add(part, control, chart.el, caption,
      source('VideoMME, 11 models, 64 frames (Gemma3-12B: 32), greedy decoding. Table 1; example from Fig. 1; confidence from Fig. 5.'));
  }

  /* --- Query-Conditioned Evidential Keyframe Sampling ---------------------- */

  function keyframes(root) {
    var CASES = [
      { q: 'Whom is the poem in the video written by?', frames: [
        { src: 'assets/images/demos/poem-relevance.webp', evidence: false,
          alt: 'An old man walking along a park path, captioned with a line of the poem: And all I lov’d' },
        { src: 'assets/images/demos/poem-evidence.webp', evidence: true,
          alt: 'Crows on bare branches, captioned: Alone, By Edgar Allen Poe' }] },
      { q: 'Which football event is depicted?', frames: [
        { src: 'assets/images/demos/football-evidence.webp', evidence: true,
          alt: 'A stadium title card: Argentina, France, Lusail Stadium, Qatar' },
        { src: 'assets/images/demos/football-relevance.webp', evidence: false,
          alt: 'Players chasing the ball during a match' }] }
    ];
    // Table 6: LVBench accuracy, LLaVA-Video-7B. [frames, uniform, ours]
    var BUDGET = [[8, 35.8, 45.1], [16, 37.1, 46.0], [32, 40.9, 48.3], [64, 41.7, 49.4]];

    add(root, step(1, 'Which frame would you keep to answer the question?'));
    var question = h('p', 'demo-q');
    var pair = h('div', 'demo-pick-row');
    var picks = [0, 1].map(function () {
      var b = h('button', 'demo-pick');
      b.type = 'button';
      var im = h('img');
      im.width = 480;
      im.height = 270;
      var label = h('span', 'demo-pick-label');
      add(b, im, label);
      pair.appendChild(b);
      return { b: b, im: im, label: label };
    });
    var result = live(h('p', 'demo-note'));
    var current = 0;

    function show(k) {
      current = k;
      var c = CASES[k];
      question.textContent = 'Q: ' + c.q;
      picks.forEach(function (p, j) {
        p.im.src = c.frames[j].src;
        p.im.alt = c.frames[j].alt;
        p.label.textContent = 'Keep this one';
        p.b.classList.remove('is-good', 'is-bad', 'is-revealed');
        p.b.setAttribute('aria-pressed', 'false');
      });
      result.textContent = '';
    }
    picks.forEach(function (p, j) {
      p.b.addEventListener('click', function () {
        var c = CASES[current];
        picks.forEach(function (q, i) {
          var ev = c.frames[i].evidence;
          q.label.textContent = '';
          if (i === j) { q.label.appendChild(h('span', 'demo-tag', 'your pick')); }
          q.label.appendChild(document.createTextNode(ev ? 'Top frame by evidence score (ours)' : 'Top frame by CLIP relevance'));
          q.b.classList.add('is-revealed');
          q.b.classList.toggle('is-good', ev);
          q.b.classList.toggle('is-bad', !ev);
          q.b.setAttribute('aria-pressed', String(i === j));
        });
        result.textContent = c.frames[j].evidence
          ? 'You kept the frame that answers it. So does the evidence score. CLIP’s similarity ranks the other one highest: it looks like the question but does not answer it.'
          : 'That is the frame CLIP ranks highest: it matches the question’s words or scene, but does not answer it. The evidence score picks the other one.';
      });
    });

    var control = seg('Question', ['The poem', 'The football match'], 0, show);
    add(root, control, question, pair, result);

    var part = h('div', 'demo-part');
    add(root, part);
    add(part, step(2, 'Accuracy on long videos (LVBench), by frame budget'));
    var chart = bars(['Uniform sampling', 'Evidence sampling (ours)']);
    var line = live(h('p', 'demo-note'));
    var budget = seg('Frames', BUDGET.map(function (b) { return b[0] + ' frames'; }), 0, function (k) {
      var b = BUDGET[k];
      chart.set([b[1], b[2]], 55, function (v) { return num(v); }, function (i) { return i === 1 ? 'good' : ''; });
      line.textContent = k === 0
        ? 'With 8 frames, evidence sampling (45.1) already beats uniform sampling with 64 (41.7).'
        : '+' + num(b[2] - b[1]) + ' points at ' + b[0] + ' frames.';
    });
    add(part, budget, chart.el, line,
      source('Frames: top-scoring frame by each criterion (Fig. 1). Accuracy: LVBench, LLaVA-Video-7B (Table 6).'));
  }

  /* --- Coupled but Late --------------------------------------------------- */

  function turnTaking(root) {
    var HUMAN = 137;    // median floor-transfer offset, Switchboard (Table 1)
    var MODEL = 480;    // the agents' most common offset; their median is 400 to 560 ms
    var A_END = 1100;   // drawn turn lengths, not measured
    var B_LEN = 800;
    var SPAN = 2600;

    add(root, step(1, 'How long is the silence between two turns?'),
      h('p', 'demo-q', 'A asks “…what are you doing?” and B answers “Yeah, that’s…”.'));

    var lanes = h('div', 'demo-lanes');
    function lane(name) {
      var r = h('div', 'demo-lane');
      var track = h('span', 'demo-lane-track');
      var bar = h('span', 'demo-lane-bar');
      track.appendChild(bar);
      add(r, h('span', 'demo-day', name), track);
      lanes.appendChild(r);
      return bar;
    }
    var barA = lane('A');
    var barB = lane('B');
    var over = h('div', 'demo-lane-over');
    var gapMark = h('span', 'demo-gap');
    var head = h('span', 'demo-head');
    add(lanes, add(over, gapMark, head));

    var out = live(h('div', 'demo-out'));
    var big = h('span', 'demo-num');
    var cap = h('span', 'demo-cap');
    add(out, big, cap);

    var who = 0;
    var timer = null;
    var play = h('button', 'demo-btn', 'Play');
    play.type = 'button';

    function layout(t, gap) {
      // Bars grow as the playhead passes; t = SPAN shows the whole exchange.
      var aw = Math.min(t, A_END);
      var bStart = A_END + gap;
      var bw = Math.max(0, Math.min(t, bStart + B_LEN) - bStart);
      barA.style.left = '0%';
      barA.style.width = aw / SPAN * 100 + '%';
      barB.style.left = bStart / SPAN * 100 + '%';
      barB.style.width = bw / SPAN * 100 + '%';
      gapMark.style.left = A_END / SPAN * 100 + '%';
      gapMark.style.width = gap / SPAN * 100 + '%';
      gapMark.classList.toggle('is-on', t >= A_END);
      head.style.left = Math.min(t, SPAN) / SPAN * 100 + '%';
      head.classList.toggle('is-on', t < SPAN);
    }
    function settle() {
      var gap = who === 0 ? HUMAN : MODEL;
      layout(SPAN, gap);
      big.textContent = who === 0 ? '137 ms' : '400 to 560 ms';
      cap.textContent = who === 0
        ? 'median silence for people on the phone. A quarter of their handovers fall within 120 ms of the end, and a tenth start in the last 120 ms before it: they see the end coming.'
        : 'median silence for two PersonaPlex-7B models talking to each other (480 ms is the most common). Only 3 to 9% fall within 120 ms of the end, and 1% in the last 120 ms before it: they wait for the silence, then react.';
    }
    function run() {
      if (timer) { cancelAnimationFrame(timer); timer = null; }
      var gap = who === 0 ? HUMAN : MODEL;
      if (reduce) { settle(); return; }
      var t0 = performance.now();
      big.textContent = '';
      cap.textContent = '';
      (function frame(now) {
        var t = now - t0;
        layout(t, gap);
        if (t >= A_END && t < A_END + gap) {
          big.textContent = Math.round(t - A_END) + ' ms';
          cap.textContent = 'of silence so far';
        }
        if (t < SPAN) { timer = requestAnimationFrame(frame); } else { timer = null; settle(); }
      })(t0);
    }
    play.addEventListener('click', run);

    var control = seg('Who is talking', ['People on the phone', 'Two speech models'], 0, function (k) {
      who = k;
      if (timer) { cancelAnimationFrame(timer); timer = null; }
      settle();
    });
    var controls = h('div', 'demo-row');
    add(controls, control, play);
    add(root, controls, lanes, out,
      source('People: Switchboard, 193,115 handovers in 2,407 calls. Models: two PersonaPlex-7B instances in unscripted conversation. Table 1; turn lengths drawn, gaps measured.'));

    // Your turn: answer A yourself and see which side you land on.
    var part = h('div', 'demo-part');
    add(root, part);
    add(part, step(2, 'Your turn: answer A as soon as you would in a conversation'));
    var words = ['What', 'are', 'you', 'doing?'];
    var onsets = [0, 250, 450, 650];   // drawn, not measured
    var END = 1000;                    // A stops speaking
    var WAIT = 2000;                   // give up this long after A stops
    var line = h('p', 'demo-said-line');
    var go = h('button', 'demo-btn', 'Start');
    go.type = 'button';
    var scale = h('div', 'demo-scale');
    var LO = -400;
    var HI = 1000;
    function at(ms) { return (ms - LO) / (HI - LO) * 100 + '%'; }
    var stop = h('span', 'demo-mark', 'A stops');
    stop.classList.add('is-below');
    stop.style.left = at(0);
    var people = h('span', 'demo-mark', 'people');
    people.style.left = at(HUMAN);
    var models = h('span', 'demo-band', 'models');
    models.style.left = at(400);
    models.style.width = 160 / (HI - LO) * 100 + '%';
    var you = h('span', 'demo-you', 'you');
    var dot = h('span', 'demo-you-dot');
    add(scale, you, stop, people, models, dot);
    var verdict = live(h('p', 'demo-note'));
    var goRow = h('div', 'demo-row');
    add(goRow, go, h('span', 'demo-hint', 'A’s question appears word by word. The dot goes out when A stops talking.'));
    add(part, goRow, line, scale, verdict,
      source('Word timings drawn, not measured. People: median 137 ms. Model pairs: median 400 to 560 ms (Table 1).'));

    var running = false;
    var start = 0;
    var raf = null;
    var late = null;
    function begin() {
      running = true;
      go.textContent = 'Answer';
      line.textContent = '';
      line.classList.add('is-speaking');
      verdict.textContent = '';
      you.classList.remove('is-on');
      dot.classList.remove('is-on');
      start = performance.now();
      var shown = 0;
      (function tick(now) {
        var t = now - start;
        while (shown < words.length && t >= onsets[shown]) {
          line.textContent += (shown ? ' ' : 'A: ') + words[shown];
          shown++;
        }
        if (t >= END) { line.classList.remove('is-speaking'); }
        if (running && t < END) { raf = requestAnimationFrame(tick); }
      })(start);
      late = setTimeout(function () { finish(null); }, END + WAIT);
    }
    function finish(off) {
      running = false;
      cancelAnimationFrame(raf);
      clearTimeout(late);
      go.textContent = 'Again';
      line.textContent = 'A: ' + words.join(' ');
      line.classList.remove('is-speaking');
      if (off == null) {
        verdict.textContent = 'No answer within two seconds of A stopping. Press Again and answer when you would reply.';
        return;
      }
      you.style.left = dot.style.left = at(Math.max(LO, Math.min(HI, off)));
      you.classList.add('is-on');
      dot.classList.add('is-on');
      var toPeople = Math.abs(off - HUMAN);
      var toModels = off < 400 ? 400 - off : Math.max(0, off - 560);
      if (off < -120) {
        verdict.textContent = 'You came in ' + (-off) + ' ms before A finished: you cut A off.';
      } else if (off < 0) {
        verdict.textContent = 'You started in the last 120 ms of A’s turn, as a tenth of people’s handovers do and 1% of the model pairs’. You saw the end coming.';
      } else if (toModels === 0) {
        verdict.textContent = '+' + off + ' ms, inside the model pairs’ range (median 400 to 560 ms): wait for the silence, then react.';
      } else if (toPeople <= toModels) {
        verdict.textContent = '+' + off + ' ms, closer to people (137 ms) than to the model pairs (400 to 560 ms).';
      } else {
        verdict.textContent = '+' + off + ' ms, closer to the model pairs (400 to 560 ms) than to people (137 ms).';
      }
    }
    go.addEventListener('click', function () {
      if (running) { finish(Math.round(performance.now() - start - END)); } else { begin(); }
    });
  }

  /* --- wiring ------------------------------------------------------------- */

  var DEMOS = {
    'memory-compression': allergy,
    'frame-phase': framePhase,
    'absent-answer': absentAnswer,
    'keyframe-sampling': keyframes,
    'turn-taking': turnTaking
  };

  Array.prototype.forEach.call(document.querySelectorAll('details.demo'), function (d) {
    var build = DEMOS[d.getAttribute('data-demo')];
    if (!build) { d.remove(); return; }
    d.addEventListener('toggle', function () {
      if (!d.open || d.hasAttribute('data-ready')) { return; }
      d.setAttribute('data-ready', '');
      var body = d.querySelector('.demo-body');
      try {
        build(body);
      } catch (err) {
        body.textContent = 'This demo could not start in this browser.';
      }
    });
  });
})();

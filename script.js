/*
  EDITING THE QUESTIONNAIRE
  Every item is one line in the PRE (before the video) or POST (after each video) list below.
    Rating item (visual analogue scale):  S('ID', 'Question text', 'Left end label', 'Right end label'),
    Choice item:                          C('ID', 'Question text', ['Option 1', 'Option 2']),
  Edit a line to reword it, copy a line to add an item, delete a line to remove one.
  The item lists and the try-it demo both update from these lists.
  Note: the "21 items" and "17 items" text in index.html and the item codes in the
  "What does it measure?" section (P1-P4, V1-V17) are written by hand, so update them
  if you add or remove items.

  FILES THE PAGE EXPECTS
    videos/example_food_tapes.mp4   the example video in the try-it section
    downloads/FoodTAPES.qsf         the Qualtrics file behind the download button
*/
(function(){
  var S = function(id,q,lo,hi){ return {id:id,type:'scale',q:q,lo:lo,hi:hi}; };
  var C = function(id,q,opts){ return {id:id,type:'choice',q:q,opts:opts}; };

  var PRE = [
    S('P1','How hungry are you at this moment?','Not hungry at all','Very hungry'),
    S('P2','How thirsty are you at this moment?','Not thirsty at all','Very thirsty'),
    S('P3','How sleepy are you at this moment?','Not sleepy at all','Very sleepy'),
    S('P4','How happy are you at this moment?','Not happy at all','Very happy')
  ];
  var POST = [
    C('V1','Are you familiar with the food item in the video?',['Yes','No']),
    C('V2','Have you ever eaten the food item in the video?',['Yes','No']),
    C('V3','Do you consider the food item in the video high or low-calorie?',['High-calorie','Low-calorie']),
    C('V4','Do you consider the food item in the video processed or unprocessed/natural?',['Processed','Natural']),
    C('V5','In terms of colour, do you consider the food item in the video to be …',['Predominantly red','Predominantly green/blue','Very colourful','Very colourless','None of the above']),
    S('V6','How arousing is the food item presented in the video?','Not at all','Extremely'),
    S('V7','How pleasant is the food item presented in the video?','Very unpleasant','Very pleasant'),
    S('V8','How arousing was the sound in the video?','Not at all','Extremely'),
    S('V9','How pleasant was the sound in the video?','Very unpleasant','Very pleasant'),
    S('V10','How much fulfillment/satisfaction did this video cause?','Very unsatisfied','Very satisfied'),
    S('V11','How much fear did this video cause?','Very fearful','Very fearless'),
    S('V12','How much guilt did this video cause?','Very guilty','Very unguilty'),
    S('V13','How much shame did this video cause?','Very ashamed','Very unashamed'),
    S('V14','How much anger did this video cause?','Very angry','Very peaceful'),
    S('V15','How much disgust did this video elicit?','Very disgusted','Very delighted'),
    S('V16','How healthy do you think the item in the video is?','Very unhealthy','Very healthy'),
    S('V17','How much would you like to eat the food item you saw?','Not at all','Extremely')
  ];

  var $ = function(id){ return document.getElementById(id); };

  /* ---------- Markup for the item lists and the demo ---------- */

  function vasHTML(it){
    var id = 'demo-' + it.id, qid = id + '-q';
    var label = it.q + ' Left end: ' + it.lo + '. Right end: ' + it.hi + '.';
    return '<div class="q"><p class="qtext" id="' + qid + '"><span class="qcode">' + it.id + '</span>' + it.q + '</p>' +
      '<div class="sd"><span class="lo">' + it.lo + '</span>' +
      '<div class="vas untouched"><input type="range" id="' + id + '" min="0" max="100" step="1" value="50" aria-label="' + label + '" aria-valuetext="Not answered yet"></div>' +
      '<span class="hi">' + it.hi + '</span></div></div>';
  }

  function choiceHTML(it){
    var name = 'demo-' + it.id, qid = name + '-q', o = '';
    it.opts.forEach(function(t){
      o += '<label class="opt"><input type="radio" name="' + name + '" value="' + t + '"><span>' + t + '</span></label>';
    });
    return '<div class="q"><p class="qtext" id="' + qid + '"><span class="qcode">' + it.id + '</span>' + it.q + '</p>' +
      '<div class="choices" role="radiogroup" aria-labelledby="' + qid + '">' + o + '</div></div>';
  }

  function itemHTML(it){ return it.type === 'scale' ? vasHTML(it) : choiceHTML(it); }

  function rowHTML(it){
    var f = it.type === 'scale'
      ? '<div class="fmt"><span class="end">' + it.lo + '</span><span class="rule" aria-hidden="true"></span><span class="end">' + it.hi + '</span></div>'
      : '<div class="fmt list">' + it.opts.map(function(t){ return '<span class="fmt-opt">' + t + '</span>'; }).join('') + '</div>';
    return '<li class="row"><span class="code">' + it.id + '</span><p class="qt">' + it.q + '</p>' + f + '</li>';
  }

  $('list-pre').innerHTML = PRE.map(rowHTML).join('');
  $('list-post').innerHTML = POST.map(rowHTML).join('');
  $('demo-pre').innerHTML = PRE.map(itemHTML).join('');
  $('demo-post').innerHTML = POST.map(itemHTML).join('');

  /* ---------- Try-it demo: before the video, video, after the video ---------- */

  var ORDER = ['pre', 'video', 'post', 'done'];
  var panels = { pre: $('step-pre'), video: $('step-video'), post: $('step-post'), done: $('step-done') };
  var steps = Array.prototype.slice.call(document.querySelectorAll('#steps li'));
  var video = $('demo-video');
  var step = 'pre';
  var videoDone = false;

  function isAnswered(q){
    return !!(q.querySelector('input[type=range][data-touched]') || q.querySelector('input[type=radio]:checked'));
  }

  function markTouched(input){
    if (!input.dataset.touched) {
      input.dataset.touched = '1';
      input.removeAttribute('aria-valuetext');
      input.parentNode.classList.remove('untouched');
    }
  }

  function update(){
    var qs = panels[step].querySelectorAll('.q');
    var n = 0, total = qs.length;
    Array.prototype.forEach.call(qs, function(q){ if (isAnswered(q)) n++; });

    if (step === 'pre' || step === 'post') {
      var ok = n === total;
      $('count').textContent = n + ' of ' + total + ' answered';
      $('fill').style.width = (n / total * 100) + '%';
      (step === 'pre' ? $('next-pre') : $('finish')).disabled = !ok;
      $('hint-' + step).textContent = ok ? '' : 'Answer all ' + total + ' items to continue.';
    } else if (step === 'video') {
      $('count').textContent = videoDone ? 'Video finished' : 'Watch the video to the end';
      $('fill').style.width = videoDone ? '100%' : '0%';
      $('next-video').disabled = !videoDone;
      $('hint-video').textContent = videoDone ? '' : 'The button unlocks when the video ends.';
    } else {
      $('count').textContent = 'Demo complete';
      $('fill').style.width = '100%';
    }
  }

  function show(next, move){
    step = next;
    ORDER.forEach(function(k){ panels[k].hidden = (k !== step); });
    var idx = ORDER.indexOf(step);
    steps.forEach(function(li){
      var i = ORDER.indexOf(li.getAttribute('data-step'));
      li.classList.toggle('done', i < idx);
      if (i === idx) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    if (step !== 'video') video.pause();
    if (step === 'video') checkVideo();
    update();
    if (move) {
      panels[step].focus({ preventScroll: true });
      var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      $('demo-top').scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' });
    }
  }

  function reset(){
    Array.prototype.forEach.call(document.querySelectorAll('#try input[type=range]'), function(i){
      i.value = 50;
      delete i.dataset.touched;
      i.setAttribute('aria-valuetext', 'Not answered yet');
      i.parentNode.classList.add('untouched');
    });
    Array.prototype.forEach.call(document.querySelectorAll('#try input[type=radio]'), function(i){ i.checked = false; });
    videoDone = false;
    video.pause();
    try { video.currentTime = 0; } catch (e) {}
    show('pre', false);
  }

  var tryEl = $('try');
  tryEl.addEventListener('input', function(e){
    if (e.target.matches && e.target.matches('.vas input')) markTouched(e.target);
    update();
  });
  // A tap or click that leaves the marker where it started still counts as an answer.
  tryEl.addEventListener('pointerup', function(e){
    if (e.target.matches && e.target.matches('.vas input')) { markTouched(e.target); update(); }
  });
  tryEl.addEventListener('change', update);

  $('next-pre').addEventListener('click', function(){ show('video', true); });
  $('next-video').addEventListener('click', function(){ show('post', true); });
  $('skip-video').addEventListener('click', function(){ videoDone = true; show('post', true); });
  $('finish').addEventListener('click', function(){ show('done', true); });
  $('restart').addEventListener('click', reset);
  $('again').addEventListener('click', function(){ reset(); $('demo-top').scrollIntoView({ block: 'start' }); });

  // The browser may report a missing or unplayable file before this script runs, so check the state as well as the event.
  function checkVideo(){
    if (video.error || video.networkState === 3) $('video-msg').hidden = false;
  }
  video.addEventListener('ended', function(){ videoDone = true; update(); });
  video.addEventListener('error', checkVideo);
  checkVideo();

  show('pre', false);
})();

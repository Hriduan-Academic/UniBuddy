/* UniBuddy creator creation pages: device-only drafts, nothing sent. */
(function () {
  var root = document.querySelector('[data-create-type]');
  if (!root) return;
  var type = root.getAttribute('data-create-type');
  var key = 'ub-create-draft-' + type;
  var fields = Array.prototype.slice.call(root.querySelectorAll('[data-draft]'));
  var checks = Array.prototype.slice.call(root.querySelectorAll('[data-check]'));
  var status = document.getElementById('uccStatus');
  var title = document.getElementById('uccTitle');
  function say(msg) { if (status) status.textContent = msg; }
  function preview() {
    var t = document.getElementById('uccPreviewTitle');
    if (t && title) t.textContent = title.value.trim() || t.getAttribute('data-empty') || 'Your title';
  }
  var pt = document.getElementById('uccPreviewTitle');
  if (pt) pt.setAttribute('data-empty', pt.textContent);
  function progress() {
    var done = checks.filter(function (c) { return c.checked; }).length;
    var bar = document.getElementById('uccProgressBar');
    var txt = document.getElementById('uccProgressText');
    if (bar) bar.style.width = (checks.length ? Math.round(done / checks.length * 100) : 0) + '%';
    if (txt) txt.textContent = done + ' of ' + checks.length + ' ready';
  }
  try {
    var saved = JSON.parse(localStorage.getItem(key) || 'null');
    if (saved) {
      fields.forEach(function (f, i) { if (saved.values && saved.values[i] != null) f.value = saved.values[i]; });
      checks.forEach(function (c, i) { c.checked = !!(saved.checks && saved.checks[i]); });
      say('Draft restored from this device. Nothing was sent.');
    }
  } catch (e) { /* private mode: page still works without storage */ }
  fields.forEach(function (f) { f.addEventListener('input', preview); f.addEventListener('change', preview); });
  checks.forEach(function (c) { c.addEventListener('change', progress); });
  root.querySelectorAll('[data-file]').forEach(function (input) {
    input.addEventListener('change', function () {
      var note = input.parentElement.querySelector('[data-file-name]');
      if (note) note.textContent = input.files && input.files[0]
        ? 'Selected on this device: ' + input.files[0].name + '. Nothing uploads yet.'
        : 'Choose a file on this device. Nothing uploads yet.';
    });
  });
  var save = document.getElementById('uccSave');
  if (save) save.addEventListener('click', function () {
    try {
      localStorage.setItem(key, JSON.stringify({
        values: fields.map(function (f) { return f.value; }),
        checks: checks.map(function (c) { return c.checked; })
      }));
      say('Draft saved on this device only. Clearing browser data can remove it.');
    } catch (e) { say('This browser could not save the draft. Copy the summary instead.'); }
  });
  var clear = document.getElementById('uccClear');
  if (clear) clear.addEventListener('click', function () {
    try { localStorage.removeItem(key); } catch (e) {}
    fields.forEach(function (f) { f.value = f.tagName === 'SELECT' ? f.options[0].value : ''; });
    checks.forEach(function (c) { c.checked = false; });
    preview(); progress(); say('Draft cleared from this device.');
  });
  var copy = document.getElementById('uccCopy');
  if (copy) copy.addEventListener('click', function () {
    var lines = fields.map(function (f) {
      var label = f.closest('.ucc-field');
      var name = label ? label.querySelector('span').textContent : 'Field';
      return name + ': ' + (f.value || '');
    }).join('\n');
    function done() { say('Summary copied. Paste it anywhere you keep creator plans.'); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(lines).then(done, function () { say('Copy was blocked by the browser. Select the text manually.'); });
    } else say('Copy is not available in this browser.');
  });
  var publish = document.getElementById('uccPublish');
  if (publish) publish.addEventListener('click', function () {
    say('Publishing is not connected yet. Nothing was sent or uploaded.');
  });
  preview(); progress();
})();

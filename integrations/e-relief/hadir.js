/* HadirTemai: teachers who report "Tidak hadir" in HadirTemai are marked absent here automatically.
   Runs after login (waits for the app scripts), when step 2 opens and when the date changes.
   A teacher you untick stays unticked; press "Semak semula" to apply HadirTemai's list again.
   In step 1, teachers marked absent for the chosen date show "Boleh relief" unticked and locked
   (display only: the saved setting is unchanged, and absent teachers are never given relief anyway). */
(function () {
  // Keep e-Relief in its light colours so text stays readable on devices or browsers in dark mode.
  try {
    document.documentElement.setAttribute('data-theme', 'light');
    if (!document.querySelector('meta[name="color-scheme"]')) {
      var m = document.createElement('meta'); m.name = 'color-scheme'; m.content = 'only light';
      document.head.appendChild(m);
    }
    var st = document.createElement('style');
    st.textContent = ':root{color-scheme:only light}'
      + '#tlist li{background:#fff!important;color:#1B2540!important;border-color:#CBD3D0!important}'
      + '#tlist li.on{background:#FBEDEC!important;border-color:#B8372F!important}'
      + '#tlist li .muted{color:#5B6578!important}'
      + '#tlist .chip{background:#fff!important;color:#1B2540!important}';
    document.head.appendChild(st);
  } catch (e) {}
  var applied = {};          // date -> names already applied this session
  var busy = false;
  function ready() { return typeof S !== 'undefined' && typeof renderAbsent === 'function' && typeof mapName === 'function' && document.getElementById('dateIn'); }
  function el(id) { return document.getElementById(id); }
  function escH(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function ensureCard() {
    if (el('hadirCard')) return;
    var p2 = el('p2'); if (!p2) return;
    var c = document.createElement('div');
    c.className = 'card'; c.id = 'hadirCard';
    c.innerHTML = '<h2>Dari HadirTemai</h2>'
      + '<p class="muted">Guru yang melaporkan <b>Tidak hadir</b> dalam aplikasi HadirTemai ditanda di sini secara automatik (sehari).</p>'
      + '<p class="msg" id="hadirMsg" aria-live="polite"></p>'
      + '<div class="row"><button class="btn" id="hadirBtn" type="button">Semak semula HadirTemai</button></div>';
    p2.insertBefore(c, p2.firstChild);
    el('hadirBtn').addEventListener('click', function () { sync(true); });
  }
  function say(text, kind) { var m = el('hadirMsg'); if (m) { m.innerHTML = text; m.className = 'msg' + (kind ? ' ' + kind : ''); } }

  function sync(force) {
    if (busy || !ready()) return;
    ensureCard();
    var date = S.date;
    busy = true; say('Menyemak HadirTemai…');
    fetch('/api/hadir?date=' + encodeURIComponent(date), { cache: 'no-store' })
      .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw new Error(d.error || 'HTTP ' + r.status); return d; }); })
      .then(function (d) {
        if (S.date !== date) return;            // date changed while loading
        var done = applied[date] || (applied[date] = {});
        var T = teachers(), marked = [], already = [], miss = [];
        (d.absent || []).forEach(function (a) {
          var m = mapName(a.name, T);
          if (!m) { miss.push(a.name); return; }
          if (S.absent[m]) { already.push(m); done[m] = 1; return; }
          if (done[m] && !force) return;          // user unticked it: leave it
          S.absent[m] = { all: true, slots: [] }; marked.push(m); done[m] = 1;
        });
        if (marked.length) { S.dirty = true; renderAbsent(); }
        var n = (d.absent || []).length, parts = [];
        if (!n) parts.push('Tiada guru melaporkan tidak hadir dalam HadirTemai untuk tarikh ini.');
        if (marked.length) parts.push('<b>' + marked.length + ' guru ditanda:</b> ' + marked.map(escH).join(', ') + '.');
        if (already.length) parts.push('Sudah ditanda: ' + already.map(escH).join(', ') + '.');
        if (miss.length) parts.push('Tiada dalam senarai relief: ' + miss.map(escH).join(', ') + '.');
        say(parts.join(' ') || 'Semua guru dari HadirTemai sudah ditanda.', marked.length || !n ? 'ok' : '');
      })
      .catch(function (e) { say('Tidak dapat menyemak HadirTemai: ' + escH(e.message || e) + '. Tanda guru secara manual.', 'err'); })
      .then(function () { busy = false; });
  }

  // Step 1 table: show absent teachers as not available for relief on the chosen date.
  function decorateStaff() {
    if (typeof S === 'undefined') return;
    var rows = document.querySelectorAll('#staffTbl tbody tr');
    for (var i = 0; i < rows.length; i++) {
      var tr = rows[i], td = tr.cells[0], cb = tr.querySelector('input.canR');
      if (!td || !cb) continue;
      var name = cb.getAttribute('data-g');
      var old = td.querySelector('.hadirAbs'); if (old) old.remove();
      if (cb.dataset.hadirOff && !S.absent[name]) {           // no longer absent: back to the saved setting
        delete cb.dataset.hadirOff; cb.disabled = false; cb.title = '';
        cb.checked = !(S.noRelief || []).includes(name);
      }
      if (S.absent[name]) {
        cb.dataset.hadirOff = '1';
        cb.checked = false; cb.disabled = true; cb.title = 'Tidak hadir pada ' + S.date + ': tidak diberi relief';
        var b = document.createElement('span');
        b.className = 'badge no hadirAbs'; b.style.marginLeft = '8px'; b.textContent = 'Tidak hadir';
        td.appendChild(b);
      }
    }
  }
  function wrap(name) {
    var orig = window[name];
    if (typeof orig !== 'function' || orig.hadirWrapped) return;
    var w = function () { var r = orig.apply(this, arguments); try { decorateStaff(); } catch (e) {} return r; };
    w.hadirWrapped = true;
    window[name] = w;
  }

  function hook() {
    var di = el('dateIn');
    if (!di || di.dataset.hadir) return;
    di.dataset.hadir = '1';
    wrap('renderStaffTable'); wrap('renderAbsent'); decorateStaff();
    di.addEventListener('change', function () { setTimeout(function () { sync(false); }, 0); });
    var tab = document.querySelector('.steps [data-step="2"]');
    if (tab) tab.addEventListener('click', function () { sync(false); });
    sync(false);
  }
  var tries = 0;
  (function wait() { if (ready()) hook(); else if (tries++ < 2400) setTimeout(wait, 500); })();
})();

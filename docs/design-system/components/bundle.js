/* Washô — efeitos de interface (JS puro, sem dependências). Expõe window.Washo. */
(function () {
  var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  /* Ripple de água: todo elemento com [data-ripple] ganha a ondulação no clique. */
  function ripple(root) {
    root = root || document;
    root.addEventListener('pointerdown', function (e) {
      var el = e.target.closest && e.target.closest('[data-ripple]');
      if (!el || reduce.matches || el.disabled) return;
      var r = el.getBoundingClientRect();
      var size = Math.max(r.width, r.height) * 2.2;
      var s = document.createElement('span');
      s.className = 'ws-ripple';
      s.style.width = s.style.height = size + 'px';
      s.style.left = (e.clientX - r.left - size / 2) + 'px';
      s.style.top = (e.clientY - r.top - size / 2) + 'px';
      el.appendChild(s);
      s.addEventListener('animationend', function () { s.remove(); });
    });
  }

  /* Indicador deslizante ("água escorrendo") para .ws-seg e .ws-tabs. */
  function slider(group) {
    var thumb = group.querySelector('.ws-seg__thumb, .ws-tabs__bar');
    var attr = group.classList.contains('ws-tabs') ? 'aria-selected' : 'aria-pressed';
    function place() {
      var on = group.querySelector('[' + attr + '="true"]');
      if (!on || !thumb) return;
      thumb.style.left = on.offsetLeft + 'px';
      thumb.style.width = on.offsetWidth + 'px';
    }
    group.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b || !group.contains(b)) return;
      group.querySelectorAll('button').forEach(function (x) { x.setAttribute(attr, x === b ? 'true' : 'false'); });
      place();
      group.dispatchEvent(new CustomEvent('ws-change', { detail: b.dataset.v || b.textContent.trim() }));
    });
    place();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
    return place;
  }

  /* Máscara de placa: ABC1234 (antiga) ou ABC1D23 (Mercosul). */
  function plate(value) {
    var v = String(value || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 7);
    var ok = /^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/.test(v);
    return { value: v, valid: ok, mercosul: ok && /[A-Z]/.test(v.charAt(4)) };
  }

  /* Máscara de telefone BR: (71) 99999-0000 */
  function phone(value) {
    var d = String(value || '').replace(/\D/g, '').slice(0, 11);
    if (d.length <= 2) return d ? '(' + d : '';
    if (d.length <= 6) return '(' + d.slice(0, 2) + ') ' + d.slice(2);
    if (d.length <= 10) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6);
    return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
  }

  /* Tema: 'light' | 'dark' no <html data-theme>. */
  function setTheme(t) { document.documentElement.setAttribute('data-theme', t); }

  window.Washo = { ripple: ripple, slider: slider, plate: plate, phone: phone, setTheme: setTheme, reducedMotion: reduce };
})();

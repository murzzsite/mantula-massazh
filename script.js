const LEAD_ENDPOINT = 'https://lead-relay.leestygpt.workers.dev/lead/EG2K8K6D7P';

// Add the label of the published link, never raw visitor parameters.
function withChecklistSource(lead) {
  if (typeof URLSearchParams !== 'function') return lead;
  const params = new URLSearchParams(location.search);
  const one = key => params.getAll(key).length === 1 ? params.get(key) : '';
  if (one('utm_campaign') !== 'start27') return lead;
  const labels = new Map([
    ["max_1/channel", "MAX · Москвичка · Московская Афиша"],
    ["max_2/channel", "MAX · Афиша Москва"],
    ["max_3/channel", "MAX · Красавица и Уходище"],
    ["max_4/channel", "MAX · Москвич Mag"],
    ["max_5/channel", "MAX · Cтиль, психология, быт · Womans"],
    ["qr/offline", "QR-код"],
    ["vk/post", "ВКонтакте"],
    ["partner/referral", "Партнёр"],
    ["maps/profile", "Карты"],
    ["message/reply", "Личное сообщение"],
    ["checklist/referral", "Памятка без метки площадки"]
  ]);
  const channel = labels.get(one('utm_source') + '/' + one('utm_medium'));
  return channel ? { ...lead, 'Метка источника': channel } : lead;
}
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const safe = fn => { try { fn(); } catch (e) { console.error(e); } };

  // Маркер только для переходов по ссылке из поста о первом визите.
  // Не переносим произвольные параметры, данные посетителя и реферер.
  const campaign = new URLSearchParams(location.search);
  const fromVisitPost = campaign.get('utm_source') === 'telegram'
    && campaign.get('utm_medium') === 'organic'
    && campaign.get('utm_campaign') === 'pervyi_vizit';
  if (fromVisitPost && location.pathname.replace(/\/$/, '') === '/blog/pervyi-massazh-kak-vybrat-format') {
    $$('a[href="/#book"]').forEach(link => {
      link.href = '/?utm_source=telegram&utm_medium=organic&utm_campaign=pervyi_vizit#book';
    });
  }

  // Линии в первом экране: под рукой расправляются, потом понемногу возвращаются
  safe(() => {
    const cv = $('#strands'), ctx = cv.getContext('2d');
    const N = 9, STEP = 9;
    let w = 0, h = 0, cols = 0, calm = [], raf = 0, visible = true, last = null, auto = null;
    const size = () => {
      const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
      w = r.width; h = r.height; cv.width = w * d; cv.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0);
      cols = Math.ceil(w / STEP) + 1;
      calm = Array.from({ length: N }, () => new Float32Array(cols).fill(reduce ? 1 : 0));
      draw(0);
    };
    const press = (x, y) => {
      for (let i = 0; i < N; i++) {
        const ly = 24 + i * (h - 60) / (N - 1);
        if (Math.abs(ly - y) > 62) continue;
        const k = 1 - Math.abs(ly - y) / 62;
        for (let c = Math.max(0, Math.floor((x - 70) / STEP)); c < Math.min(cols, (x + 70) / STEP); c++) {
          calm[i][c] = Math.min(1, calm[i][c] + k * (1 - Math.abs(c * STEP - x) / 70) * .5);
        }
      }
    };
    function draw(t) {
      ctx.clearRect(0, 0, w, h);
      ctx.lineWidth = 1.6; ctx.lineJoin = 'round';
      for (let i = 0; i < N; i++) {
        const y0 = 24 + i * (h - 60) / (N - 1);
        ctx.beginPath();
        for (let c = 0; c < cols; c++) {
          const x = c * STEP, k = calm[i][c];
          const smooth = Math.sin(x * .007 + i * .35 + t * .0006) * 9;
          const knot = Math.sin(x * .11 + i * 2.3) * 6 + Math.sin(x * .047 - i * 1.7 + t * .0011) * 9;
          const y = y0 + smooth + knot * (1 - k);
          c ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.strokeStyle = i % 3 === 1 ? '#fffaf4' : '#6f4a31';
        ctx.stroke();
      }
    }
    const loop = t => {
      if (!visible) { raf = 0; return; }
      if (auto === null) auto = t;
      const p = (t - auto - 500) / 1900;
      if (p > 0 && p < 1) press(w * p, h * .45 + Math.sin(p * 6) * 30);
      for (const row of calm) for (let c = 0; c < cols; c++) row[c] *= .9965;
      draw(t);
      raf = requestAnimationFrame(loop);
    };
    addEventListener('resize', size);
    size();
    cv.addEventListener('pointermove', e => {
      const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (last) for (let s = 0; s <= 1; s += .25) press(last.x + (x - last.x) * s, last.y + (y - last.y) * s);
      else press(x, y);
      last = { x, y };
      if (reduce) draw(0);
    });
    cv.addEventListener('pointerleave', () => { last = null; });
    cv.addEventListener('pointercancel', () => { last = null; });
    if (!reduce) new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(loop);
    }).observe(cv);
  });

  // Сцена с зонами: прокрутка переключает зону на схеме тела
  safe(() => {
    const sec = $('#zones'), rect = $('#zoneRect'), cards = $$('.zone'), btns = $$('.zones .chips button');
    let d = '';
    for (let y = 4; y < 444; y += 7) d += `M0 ${y}q25 -4 50 0t50 0t50 0t50 0`;
    $$('[data-lines]').forEach(p => p.setAttribute('d', d));
    const Z = [[60, 68], [86, 128], [186, 258], [0, 444], [0, 66]];
    let cur = -1, y = 60, hgt = 68, anim = 0;
    const move = () => {
      const [ty, th] = Z[cur];
      y += (ty - y) * (reduce ? 1 : .16); hgt += (th - hgt) * (reduce ? 1 : .16);
      rect.setAttribute('y', y); rect.setAttribute('height', hgt);
      anim = Math.abs(ty - y) + Math.abs(th - hgt) > .4 ? requestAnimationFrame(move) : 0;
    };
    const set = i => {
      if (i === cur) return; cur = i;
      cards.forEach((c, n) => c.classList.toggle('on', n === i));
      btns.forEach((b, n) => b.setAttribute('aria-pressed', n === i));
      if (!anim) anim = requestAnimationFrame(move);
    };
    const span = () => sec.offsetHeight - $('.zones__stick').offsetHeight;
    const onScroll = () => {
      const p = Math.min(.999, Math.max(0, -sec.getBoundingClientRect().top / span()));
      set(Math.floor(p * Z.length));
    };
    btns.forEach((b, i) => b.addEventListener('click', () => {
      scrollTo({ top: sec.getBoundingClientRect().top + scrollY + span() * (i + .5) / Z.length, behavior: 'auto' });
      onScroll();
    }));
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    onScroll();
  });

  // Вкладки прайса
  safe(() => {
    const tabs = $$('.tabs button');
    tabs.forEach(b => b.addEventListener('click', () => {
      tabs.forEach(x => {
        x.setAttribute('aria-pressed', x === b);
        document.getElementById(x.dataset.tab).hidden = x !== b;
      });
    }));
  });

  // Заявка
  safe(() => {
    const form = $('#leadForm'), status = $('.status', form), btn = $('button[type="submit"]', form);
    let sendingLead = false;
    async function submitLead(options) {
      const request = new AbortController();
      const deadline = setTimeout(() => request.abort(), 15000);
      sendingLead = true;
      try {
        const response = await fetch(LEAD_ENDPOINT, { ...options, signal: request.signal });
        if (!response.ok) throw new Error('HTTP ' + response.status);
        const receipt = await response.json();
        if (!receipt || receipt.ok !== true) throw new Error('No delivery confirmation');
      } finally {
        clearTimeout(deadline);
        sendingLead = false;
      }
    }

    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (sendingLead) return;
      {
        const fields = e.currentTarget.elements;
        if (fields._gotcha.value || e.currentTarget.querySelector('button[type="submit"]').disabled) return;
        const feedback = document.getElementById('leadStatus');
        const contactField = fields.phone;
        const value = contactField.value.trim();
        const digits = value.replace(/\D/g, '');
        const phone = /^\+?[\d\s().–—-]+$/.test(value) && digits.length >= 8 && digits.length <= 15
          && (!/^\+7/.test(value) || digits.length === 11);
        const handle = /[\p{L}]/u.test(value) && value.length >= 3 && !/^(?:https?:\/\/)?t\.me\/?$/i.test(value);
        if (!fields.name.value.trim()) {
          feedback.textContent = 'Укажите, как к вам обращаться.';
          fields.name.focus();
          return;
        }
        if (!phone && !handle) {
          feedback.textContent = 'Укажите полный номер телефона или ник в Telegram.';
          contactField.focus();
          return;
        }
      }
      const data = Object.fromEntries(new FormData(form));
      if (data._gotcha) return;
      if (!data.name.trim() || !data.phone.trim()) { status.textContent = 'Заполните имя и контакт.'; return; }
      if (!data.consent) { status.textContent = 'Отметьте согласие на обработку данных.'; return; }
      delete data.consent; delete data._gotcha;
      if (fromVisitPost) {
        data.comment = [data.comment, 'Переход по ссылке из Telegram · Первый визит'].filter(Boolean).join('\n\n');
      }
      btn.disabled = true; status.textContent = 'Отправляем заявку...';
      try {
        await submitLead({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(withChecklistSource(data)) });
        status.textContent = 'Заявка отправлена. Если дело срочное, позвоните.';
        form.reset();
      } catch (err) {
        console.warn(err);
        status.textContent = 'Не удалось подтвердить отправку. Данные остались в форме. Позвоните: +7 (906) 092-52-65.';
      } finally { btn.disabled = false; }
    });
  });
})();

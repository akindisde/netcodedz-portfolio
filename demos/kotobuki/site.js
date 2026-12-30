(() => {
  const OPEN_HOUR = 15;
  const CLOSED_DAY = 'Thu';

  function osakaNow() {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Tokyo',
      weekday: 'short',
      month: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      hourCycle: 'h23',
    }).formatToParts(new Date());
    const get = (type) => parts.find((p) => p.type === type)?.value;
    return {
      weekday: get('weekday'),
      month: Number(get('month')),
      hour: Number(get('hour')) % 24,
      minute: Number(get('minute')),
    };
  }

  function statusFor({ weekday, hour, minute }) {
    if (weekday === CLOSED_DAY) {
      return {
        state: 'closed', mark: '○',
        ja: '本日は定休日',
        en: 'Closed today (Thursday). Back tomorrow at 15:00.',
      };
    }
    if (hour < OPEN_HOUR) {
      return {
        state: 'before', mark: '○',
        ja: '本日15:00から',
        en: 'Opens today at 15:00, until midnight.',
      };
    }
    if (hour === 23 && minute >= 30) {
      return {
        state: 'soon', mark: '●',
        ja: 'まもなく閉店',
        en: 'Closing soon: we close at midnight.',
      };
    }
    return {
      state: 'open', mark: '●',
      ja: 'ただいま営業中',
      en: 'Open now, until midnight.',
    };
  }

  function renderStatus(now) {
    const el = document.getElementById('status');
    if (!el) return;
    const s = statusFor(now);
    el.dataset.state = s.state;
    el.querySelector('.status__mark').textContent = s.mark;
    el.querySelector('.status__ja').textContent = s.ja;
    el.querySelector('.status__en').textContent = s.en;
  }

  function renderMonth(now) {
    const item = document.querySelector(`.months > li[data-month="${now.month}"]`);
    if (!item) return;
    item.classList.add('is-now');
    const label = document.createElement('span');
    label.className = 'months__now';
    label.innerHTML = '<span lang="ja">今月</span> / <span lang="en">This month</span>';
    item.prepend(label);

    const herb = document.getElementById('today-herb');
    if (!herb) return;
    const ja = item.querySelector('.months__ja').textContent;
    const en = item.querySelector('.months__en').textContent;
    herb.innerHTML = '';
    const jaEl = document.createElement('span');
    jaEl.lang = 'ja';
    jaEl.textContent = `今月の薬湯：${ja}`;
    const enEl = document.createElement('span');
    enEl.lang = 'en';
    enEl.textContent = `This month's herbal bath: ${en}`;
    herb.append(jaEl, enEl);
    herb.hidden = false;
  }

  function setupCopy() {
    const btn = document.getElementById('copy-address');
    const out = document.getElementById('copy-feedback');
    if (!btn || !out) return;
    const address = `${document.getElementById('address-ja').textContent}\n${document.getElementById('address-en').textContent}`;

    const say = (state, ja, en) => {
      out.dataset.state = state;
      out.innerHTML = '';
      const a = document.createElement('span');
      a.lang = 'ja';
      a.textContent = ja;
      const b = document.createElement('span');
      b.lang = 'en';
      b.textContent = ` ${en}`;
      out.append(a, b);
    };

    btn.addEventListener('click', async () => {
      if (btn.dataset.state === 'loading') return;
      btn.dataset.state = 'loading';
      btn.setAttribute('aria-busy', 'true');
      try {
        if (!navigator.clipboard) throw new Error('no clipboard');
        await navigator.clipboard.writeText(address);
        say('success', '✓ 住所をコピーしました。', 'Address copied. Paste it into your map app.');
      } catch {
        say('error', '! コピーできませんでした。住所を長押ししてコピーしてください。', "Couldn't copy. Press and hold the address above to copy it by hand.");
      } finally {
        btn.dataset.state = 'idle';
        btn.removeAttribute('aria-busy');
      }
    });
  }

  function setupThermometer() {
    const thermo = document.querySelector('.thermo');
    if (!thermo) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) {
      thermo.classList.add('is-risen');
      return;
    }
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          thermo.classList.add('is-risen');
          io.disconnect();
        }
      }
    }, { threshold: 0.35 });
    io.observe(thermo);
  }

  const now = osakaNow();
  renderStatus(now);
  renderMonth(now);
  setupCopy();
  setupThermometer();
})();

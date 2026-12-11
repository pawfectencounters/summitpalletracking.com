const root = document.documentElement;
const email = 'sale@summitpalletracking.com';
const mailto = (subject, body) =>
  'mailto:' + email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);

function setLanguage(language) {
  root.lang = language === 'zh' ? 'zh-CN' : 'en';
  document.querySelector('[data-language]')?.setAttribute('aria-pressed', String(language === 'zh'));
}

let language = 'en';
try {
  language = localStorage.getItem('summit-lang') || language;
} catch {}
setLanguage(language);

document.querySelector('[data-language]')?.addEventListener('click', () => {
  language = root.lang === 'zh-CN' ? 'en' : 'zh';
  setLanguage(language);
  try {
    localStorage.setItem('summit-lang', language);
  } catch {}
});

const request = document.querySelector('#request');
request?.addEventListener('submit', async event => {
  event.preventDefault();
  const data = Object.fromEntries([...new FormData(request)].map(([k,v]) => [k, String(v).trim()]));
  const key = request.dataset.accessKey?.trim();
  const status = document.querySelector('#formStatus');
  if (key) {
    try {
      const response = await fetch('https://api.web3forms.com/submit', {method:'POST', headers:{'Content-Type':'application/json', Accept:'application/json'}, body:JSON.stringify({access_key:key, subject:request.dataset.subject, ...data})});
      const result = await response.json().catch(() => ({}));
      if (response.ok && result.success) { location.href = request.dataset.success || 'thank-you.html'; return; }
      throw new Error('submission failed');
    } catch {
      if (status) status.textContent = 'Online submission failed, so we opened an email draft instead. Please press Send, or call 951-742-2756.';
    }
  }
  const body = Object.entries(data).map(([label, value]) => label + ': ' + value).join('\r\n');
  location.href = mailto(request.dataset.subject, body);
});

const calculator = document.querySelector('#calc');
if (calculator) {
  const field = id => document.getElementById(id);
  const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
  const money = cents => currency.format(cents / 100);
  const quantity = (id, min, max) =>
    Math.max(min, Math.min(max, Math.floor(field(id).valueAsNumber || min)));
  const estimateEmail = field('estimateEmail');
  const total = field('total');
  const breakdown = field('breakdown');

  function updateEstimate() {
    const bays = quantity('bays', 1, 10000);
    field('rows').max = bays;
    if ([...calculator.querySelectorAll('input[type=number]')].some(input => !input.validity.valid)) {
      breakdown.replaceChildren();
      total.textContent = '—';
      estimateEmail.hidden = true;
      field('estimateError').hidden = false;
      return;
    }

    const rows = quantity('rows', 1, bays);
    const levels = quantity('levels', 1, 10);
    const uprights = bays + rows;
    const beams = bays * levels * 2;
    const items = [
      ['Uprights', '立柱', uprights, 9000],
      ['Beams', '横梁', beams, 1300],
      ['Wire decks', '网片', beams, 1400],
      ['Anchors', '锚栓', uprights * 4, 150]
    ];
    const materials = items.reduce((sum, [, , count, rate]) => sum + count * rate, 0);
    const tax = Math.round(materials * field('tax').valueAsNumber / 100);
    items.push(['Material tax', '物料税', 1, tax]);
    if (field('install').checked) items.push(['Installation', '安装', bays, 6500]);
    if (field('delivery').checked) items.push(['Delivery', '运费', 1, 30000]);

    const amount = items.reduce((sum, [, , count, rate]) => sum + count * rate, 0);
    breakdown.innerHTML = items.map(([en, zh, count, rate]) =>
      '<tr><td><span class="en">' + en + '</span><span class="zh">' + zh +
      '</span></td><td>' + count + ' × ' + money(rate) + '</td><td>' +
      money(count * rate) + '</td></tr>').join('');
    total.textContent = money(amount);
    const lines = items.map(([name, , count, rate]) => name + ': ' + count + ' × ' + money(rate));
    estimateEmail.href = mailto('Budget estimate inquiry', [
      'Bays: ' + bays, 'Rows: ' + rows, 'Levels: ' + levels,
      ...lines, 'Estimated total: ' + money(amount)
    ].join('\r\n'));
    field('estimateError').hidden = true;
    estimateEmail.hidden = false;
  }

  calculator.addEventListener('input', updateEstimate);
  updateEstimate();
}

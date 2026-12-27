/* synARKa. "Which one fits me?" Three taps, nothing stored, nothing sent. */
(function () {
  var TAB = {
    mining: { name: 'Mining and Commodities', colour: 'var(--red)' },
    cargo: { name: 'Cargo', colour: 'var(--blue)' },
    regional: { name: 'Regional', colour: 'var(--green)' },
    makers: { name: 'Importers and Makers', colour: 'var(--yellow)' }
  };
  var RUN = {
    miner: { tab: 'mining', watch: 'Export rules, offtake deals and buyer-country policy on your mineral.', get: 'Which rule change hits your offtake, and when.' },
    contractor: { tab: 'mining', watch: 'Your client miners’ spending plans and the demand behind them.', get: 'Which client’s spending is about to move, why, and what it means for your book.' },
    trader: { tab: 'mining', watch: 'Tariff and sanctions timing, export demand and port throughput.', get: 'When the export window opens or closes, and what is driving it.' },
    credit: { tab: 'mining', watch: 'Counterparty and route risk across your book.', get: 'Which exposures sit on the same single point of failure.' },
    freight: { tab: 'cargo', watch: 'Congestion, chokepoints and routing costs on the lanes you book.', get: 'Which lane gets worse first, what the reroute costs, and how long you have.' },
    fuel: { tab: 'cargo', watch: 'Your resupply route, shipping insurance and how few sources you rely on.', get: 'Where your supply line thins, which cargo is exposed, and the lead time before cost moves.' },
    farm: { tab: 'regional', watch: 'Your land from above, your destination markets and the rules on them.', get: 'What changed on your land, and which market shifts first.' },
    aqua: { tab: 'regional', watch: 'Sea temperature and bloom signs near your leases.', get: 'Early warning of bloom and warm-water risk. Toxicity is always confirmed in the water, never from orbit.' },
    importer: { tab: 'makers', watch: 'Your supplier country’s export rules, the sea lane and the port your goods land at.', get: 'Which order is exposed, what a delay costs, and how long you have.' },
    maker: { tab: 'makers', watch: 'The inputs you cannot make without, and where they come from.', get: 'Which input runs short first, and the lead time before it bites.' }
  };
  var WORRY = {
    supply: 'An alert when something happens, plus a weekly check.',
    price: 'A weekly read, with an alert if it jumps.',
    policy: 'It follows the policy calendar, with alerts on movement.',
    client: 'A monthly deep read, plus alerts on named accounts.'
  };
  var WHO = {
    nobody: { service: 'an Audit', step: 'One site, route or supplier checked, so you know where you stand.' },
    me: { service: 'one Insight', step: 'Ask your sharpest question. The first one is free.' },
    someone: { service: 'Intelligence', step: 'We keep watch so they don’t have to. Registering interest for now.' },
    paid: { service: 'one free Insight', step: 'Compare it with what you pay for now. If you’re covered, we’ll say so.' }
  };
  var picked = { run: 'freight', worry: 'price', who: 'me' };
  function set(id, text) { var el = document.getElementById(id); if (el) el.textContent = text; }
  function show() {
    var r = RUN[picked.run] || RUN.freight, h = WHO[picked.who] || WHO.me, tab = TAB[r.tab];
    set('fit-field', tab.name);
    set('fit-watch', r.watch);
    set('fit-get', r.get);
    set('fit-cadence', WORRY[picked.worry] || WORRY.price);
    set('fit-service', h.service);
    set('fit-step', h.step);
    var box = document.getElementById('fit-result');
    if (box) box.style.setProperty('--c', tab.colour);
    Array.prototype.forEach.call(document.querySelectorAll('.opts[data-key]'), function (group) {
      var key = group.getAttribute('data-key');
      Array.prototype.forEach.call(group.querySelectorAll('button'), function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-id') === picked[key] ? 'true' : 'false');
      });
    });
  }
  Array.prototype.forEach.call(document.querySelectorAll('.opts[data-key]'), function (group) {
    group.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-id]');
      if (!btn) return;
      picked[group.getAttribute('data-key')] = btn.getAttribute('data-id');
      show();
    });
  });
  show();
})();

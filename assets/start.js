/* synARKa Start here. Builds a message from taps. Nothing leaves the page until the visitor presses send in their own app. */
(function () {
  var PICK = {
    mine: { say: 'I mine or trade.', ask: ['A rule changed overseas. Which of my buyers is exposed?', 'What could stop my product at the port?', 'Which of my buyers could stop first, and why?'] },
    move: { say: 'I move cargo.', ask: ['Which of my lanes gets worse first?', 'What does my diesel cost in 30 days?', 'What does a longer route add to my quote?'] },
    farm: { say: 'I farm or export food.', ask: ['What changed on my land this month?', 'Which market shifts first if this rule changes?', 'Is warm water heading for my leases?'] },
    make: { say: 'I import or make things.', ask: ['Which of my orders runs late?', 'Which input runs short first?', 'One part comes from one factory. What if it stops?'] }
  };
  var $ = function (id) { return document.getElementById(id); };
  var who = 'mine', when = 'I need to decide this month.', box = $('q-text'), mine = false;
  function press(group, btn) { Array.prototype.forEach.call(group.querySelectorAll('button'), function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); }); }
  function build() {
    var q = box.value.trim(), t = 'Hi Raj. ' + PICK[who].say + ' My question: ' + (q || '…') + ' ' + when;
    $('q-out').textContent = t;
    $('q-wa').href = 'https://wa.me/61469313323?text=' + encodeURIComponent(t);
    $('q-mail').href = 'mailto:raj@synarka.pro?subject=' + encodeURIComponent('My first question') + '&body=' + encodeURIComponent(t);
  }
  function examples() {
    var g = $('q-eg'); g.textContent = '';
    PICK[who].ask.forEach(function (a, i) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = a; b.setAttribute('aria-pressed', !mine && i === 0 ? 'true' : 'false');
      g.appendChild(b);
    });
    if (!mine) box.value = PICK[who].ask[0];
    build();
  }
  $('q-who').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; who = b.getAttribute('data-id'); press(this, b); examples(); });
  $('q-eg').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; mine = false; box.value = b.textContent; press(this, b); build(); });
  $('q-when').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; when = b.getAttribute('data-say'); press(this, b); build(); });
  box.addEventListener('input', function () { mine = box.value.trim() !== ''; press($('q-eg'), null); build(); });
  examples();
})();

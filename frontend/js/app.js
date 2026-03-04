/* ═══════════════════════════════════════════
   GreenSense — Main Application Logic
   js/app.js
═══════════════════════════════════════════ */

/* ═══ LOCAL STATE (used when not logged in) ═══ */
let rolls = 0, done = 0, total = 0, daily = 0, cur = null, goalMet = false;
let completed = new Set();
let currentUser = null;

/* ═══ LOCAL TASK DATA (fallback / offline) ═══ */
const TASKS = {
  1: { id: 1, icon: '🌳', name: 'Plant a Tree',         category: 'Biodiversity',       points: 4, description: 'Plant a native sapling in your garden, community park, or school.',          impact: '🌍 Absorbs ~21 kg CO₂ per year',           photo: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=700&q=85' },
  2: { id: 2, icon: '🚫', name: 'Avoid Plastic Today',  category: 'Waste Reduction',    points: 2, description: 'Refuse all single-use plastics today. Bring your reusable bag and bottle.',  impact: '🌍 Prevents ~8 plastic items from oceans', photo: 'https://images.unsplash.com/photo-1564419320461-6870880221ad?w=700&q=85' },
  3: { id: 3, icon: '💡', name: 'Switch Off Lights',    category: 'Energy Saving',      points: 2, description: 'Switch off every light and charger not in active use.',                       impact: '🌍 Saves ~0.6 kWh of electricity',         photo: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?w=700&q=85' },
  4: { id: 4, icon: '🚰', name: 'Save Water',            category: 'Water Conservation', points: 3, description: 'Take a shorter shower, fix a dripping tap, or reuse rinse water.',           impact: '🌍 Saves up to 50 litres of water',        photo: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=700&q=85' },
  5: { id: 5, icon: '🚌', name: 'Use Public Transport',  category: 'Low Carbon Travel',  points: 3, description: 'Ride the bus, train, cycle or walk your commute today.',                     impact: '🌍 Cuts ~2.5 kg of CO₂ emissions',        photo: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=700&q=85' },
  6: { id: 6, icon: '♻️', name: 'Pick Up Trash',         category: 'Clean Environment',  points: 4, description: 'Spend 15 minutes picking up litter near your home or local park.',           impact: '🌍 Removes ~500g of waste from nature',   photo: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=700&q=85' }
};

const VOUCHERS = [
  { id: 'phone', icon: '📱', emoji: '📱', name: 'Phone Recharge',    pointsCost: 10, cls: 'vc-phone', description: '₹20 mobile recharge on Airtel, Jio or Vi — instantly.', photo: 'https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?w=700&q=85' },
  { id: 'food',  icon: '🍔', emoji: '🍽️', name: 'Food Voucher',      pointsCost: 15, cls: 'vc-food',  description: '₹50 off on Swiggy or Zomato on orders above ₹149.',    photo: 'https://images.unsplash.com/photo-1565299507177-b0ac66763828?w=700&q=85' },
  { id: 'shop',  icon: '🛍️', emoji: '🛍️', name: 'Shopping Discount', pointsCost: 20, cls: 'vc-shop',  description: '15% off at partner eco-stores online. Valid 7 days.',  photo: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=700&q=85' },
  { id: 'plant', icon: '🌱', emoji: '🌿', name: 'Free Plant Kit',     pointsCost: 25, cls: 'vc-green', description: 'Free seed-starter kit with 5 native species delivered.', photo: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=700&q=85' }
];

/* ═══ INIT ═══ */
document.addEventListener('DOMContentLoaded', () => {
  buildTaskGrid();
  buildVouchers();
  wireNavButtons();
  checkSession();

  document.getElementById('loginModal').addEventListener('click', e => {
    if (e.target.id === 'loginModal') closeLogin();
  });
  document.getElementById('redeemModal').addEventListener('click', e => {
    if (e.target.id === 'redeemModal') closeRedeem();
  });

  window.addEventListener('scroll', () => {
    document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 40);
  });
});

/* ═══ SESSION CHECK ═══ */
async function checkSession() {
  const token = localStorage.getItem('gs_token');
  if (!token) return;
  try {
    const data = await AuthAPI.me();
    if (data.success) {
      currentUser = data.user;
      total = data.user.totalPoints;
      daily = data.user.dailyPoints;
      goalMet = daily >= 10;
      syncUI();
      document.querySelector('.btn-login').textContent = `👋 ${data.user.name.split(' ')[0]}`;
    }
  } catch (e) {
    localStorage.removeItem('gs_token');
  }
}

/* ═══ BUILD TASK GRID ═══ */
function buildTaskGrid() {
  const tg = document.getElementById('taskGrid');
  tg.innerHTML = '';
  for (let i = 1; i <= 6; i++) {
    const t = TASKS[i], c = document.createElement('div');
    c.className = 'tc'; c.id = `tc${i}`;
    c.innerHTML = `
      <div class="tc-photo" style="background-image:url('${t.photo}')"></div>
      <div class="tc-ov"></div>
      <div class="tc-done-pill">✓ Done</div>
      <div class="tc-info">
        <div class="tc-n">ACTION 0${i}</div>
        <div class="tc-icon">${t.icon}</div>
        <div class="tc-name">${t.name}</div>
        <div class="tc-pts">🪙 +${t.points} pts</div>
      </div>`;
    tg.appendChild(c);
  }
}

/* ═══ BUILD VOUCHER GRID ═══ */
function buildVouchers() {
  const vg = document.getElementById('vcGrid'); vg.innerHTML = '';
  VOUCHERS.forEach(v => {
    const c = document.createElement('div');
    c.className = `vc ${v.cls}${goalMet ? '' : ' locked'}`; c.id = `vc-${v.id}`;
    const can = goalMet && total >= v.pointsCost;
    c.innerHTML = `
      <div class="vc-bg" style="background-image:url('${v.photo}')"></div>
      <div class="vc-fog"></div>
      <div class="vc-body">
        <div>
          <div class="vc-icon">${v.icon}</div>
          <div class="vc-name">${v.name}</div>
          <div class="vc-desc">${v.description}</div>
        </div>
        <div class="vc-foot">
          <div class="vc-cost">🪙 ${v.pointsCost} pts required</div>
          ${goalMet
            ? `<button class="vc-btn${can ? ' active' : ''}" onclick="redeem('${v.id}')">${can ? '🎁 Redeem Now' : 'Need ' + (v.pointsCost - total) + ' more'}</button>`
            : `<span class="vc-lock-txt">🔒 Earn 10 pts/day first</span>`}
        </div>
      </div>`;
    vg.appendChild(c);
  });
}

/* ═══ PAGE NAV ═══ */
function wireNavButtons() {
  document.querySelectorAll('.nav-page').forEach(b =>
    b.addEventListener('click', () => showPage(b.dataset.page))
  );
}

function showPage(name) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('page-' + name).classList.add('active');
  document.querySelectorAll('.nav-page').forEach(b =>
    b.classList.toggle('active', b.dataset.page === name)
  );
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (name === 'rewards') { buildVouchers(); syncRewardsUI(); }
}

/* ═══ HAMBURGER ═══ */
function toggleMenu() {
  const nl = document.querySelector('.nav-links');
  const isOpen = nl.style.display === 'flex';
  nl.style.cssText = isOpen
    ? ''
    : 'display:flex;flex-direction:column;position:absolute;top:72px;left:0;right:0;background:rgba(4,13,7,0.98);padding:20px;border-bottom:1px solid rgba(46,166,100,0.15);';
}

/* ═══ LOGIN / REGISTER ═══ */
function openLogin() { document.getElementById('loginModal').classList.add('show'); }
function closeLogin() { document.getElementById('loginModal').classList.remove('show'); }

function switchTab(tab, el) {
  document.querySelectorAll('.lm-tab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  document.getElementById('loginForm').style.display = tab === 'login' ? 'block' : 'none';
  document.getElementById('registerForm').style.display = tab === 'register' ? 'block' : 'none';
  document.getElementById('loginSuccess').style.display = 'none';
  setApiStatus('', '');
}

async function handleLogin() {
  const emailEl = document.querySelector('#loginForm input[type="email"]');
  const passEl  = document.querySelector('#loginForm input[type="password"]');
  const btn = document.querySelector('#loginForm .btn-form');

  if (!emailEl.value || !passEl.value) {
    setApiStatus('Please fill in all fields.', 'error'); return;
  }

  btn.disabled = true; btn.textContent = 'Signing in…';
  setApiStatus('', '');

  try {
    const data = await AuthAPI.login(emailEl.value, passEl.value);
    if (data.success) {
      setToken(data.token);
      currentUser = data.user;
      total = data.user.totalPoints;
      daily = data.user.dailyPoints;
      goalMet = daily >= 10;
      syncUI();
      document.querySelector('.btn-login').textContent = `👋 ${data.user.name.split(' ')[0]}`;
      showLoginSuccess(data.user.name);
    }
  } catch (err) {
    setApiStatus(err.message || 'Login failed.', 'error');
    btn.disabled = false; btn.textContent = 'Sign In →';
  }
}

async function handleRegister() {
  const nameEl  = document.querySelector('#registerForm input[type="text"]');
  const emailEl = document.querySelector('#registerForm input[type="email"]');
  const passEl  = document.querySelector('#registerForm input[type="password"]');
  const btn = document.querySelector('#registerForm .btn-form');

  if (!nameEl.value || !emailEl.value || !passEl.value) {
    setApiStatus('Please fill in all fields.', 'error'); return;
  }
  if (passEl.value.length < 6) {
    setApiStatus('Password must be at least 6 characters.', 'error'); return;
  }

  btn.disabled = true; btn.textContent = 'Creating account…';
  setApiStatus('', '');

  try {
    const data = await AuthAPI.register(nameEl.value, emailEl.value, passEl.value);
    if (data.success) {
      setToken(data.token);
      currentUser = data.user;
      total = 0; daily = 0;
      document.querySelector('.btn-login').textContent = `👋 ${data.user.name.split(' ')[0]}`;
      showLoginSuccess(data.user.name);
    }
  } catch (err) {
    setApiStatus(err.message || 'Registration failed.', 'error');
    btn.disabled = false; btn.textContent = 'Create Account →';
  }
}

function showLoginSuccess(name) {
  document.getElementById('loginForm').style.display = 'none';
  document.getElementById('registerForm').style.display = 'none';
  document.getElementById('loginSuccess').style.display = 'block';
  document.querySelector('.lm-success h4').textContent = `Welcome, ${name}! 🌿`;
}

function setApiStatus(msg, type) {
  const el = document.getElementById('apiStatus');
  if (!el) return;
  el.textContent = msg;
  el.className = `api-status${type ? ' ' + type : ''}`;
}

/* ═══ UI SYNC ═══ */
function syncUI() {
  document.getElementById('walletPts').textContent = total;
  document.getElementById('navPts').textContent = total;
  document.getElementById('srTotal').textContent = total;
  const p = Math.min(daily / 10 * 100, 100);
  document.getElementById('goalFill').style.width = p + '%';
  document.getElementById('goalText').textContent = `${daily} / 10 pts today`;
  if (daily >= 10 && !goalMet) {
    goalMet = true;
    document.getElementById('goalBanner').classList.add('show');
    showToast(0, '🏆 Daily goal reached! Rewards unlocked.');
  }
  if (goalMet) buildVouchers();
  syncRewardsUI();
}

function syncRewardsUI() {
  const rv = document.getElementById('rwPtsVal'); if (rv) rv.textContent = total;
  const rt = document.getElementById('rwThresh'); if (rt) rt.innerHTML = `${daily} <small>/ 10 today</small>`;
}

/* ═══ DICE ROLL ═══ */
async function rollDice() {
  const dice = document.getElementById('diceEl'),
        badge = document.getElementById('diceBadge'),
        rb = document.getElementById('resultBox');
  dice.classList.remove('rolling'); void dice.offsetWidth; dice.classList.add('rolling');
  badge.classList.remove('show'); rb.classList.remove('show'); rb.style.display = 'none';

  const sh = setInterval(() =>
    dice.textContent = ['1️⃣','2️⃣','3️⃣','4️⃣','5️⃣','6️⃣'][~~(Math.random() * 6)], 80);

  let task, taskId, alreadyDone = false;

  // Try API roll if logged in
  if (currentUser) {
    try {
      const data = await TasksAPI.roll();
      if (data.success) {
        task = data.task;
        taskId = data.task.id;
        alreadyDone = data.alreadyCompleted;
        total = data.userStats.totalPoints;
        daily = data.userStats.dailyPoints;
        rolls = data.userStats.totalRolls;
      }
    } catch (e) { /* fallback to local */ }
  }

  // Local fallback
  if (!task) {
    taskId = ~~(Math.random() * 6) + 1;
    task = { ...TASKS[taskId], points: TASKS[taskId].points, impact: TASKS[taskId].impact };
    alreadyDone = completed.has(taskId);
    rolls++;
  }

  clearInterval(sh);
  cur = taskId;

  setTimeout(() => {
    dice.textContent = task.icon;
    badge.textContent = taskId;
    badge.classList.add('show');
    document.getElementById('dcBg').style.backgroundImage = `url('${task.photo}')`;
    document.getElementById('dcBg').style.filter = 'brightness(0.35) saturate(1.4)';
    document.querySelectorAll('.tc').forEach(c => c.classList.remove('active'));
    document.getElementById(`tc${taskId}`).classList.add('active');
    document.getElementById('resCat').textContent = task.category;
    document.getElementById('resTitle').textContent = task.icon + '  ' + task.name;
    document.getElementById('resDesc').textContent = task.description;
    document.getElementById('resPts').textContent = '+' + task.points;
    document.getElementById('resImpact').textContent = task.impact;
    const btn = document.getElementById('doneBtn');
    if (alreadyDone || completed.has(taskId)) {
      btn.textContent = '✓ Already Completed'; btn.style.opacity = '0.4'; btn.style.cursor = 'not-allowed';
    } else {
      btn.textContent = `Mark Done ✓  +${task.points} pts`; btn.style.opacity = '1'; btn.style.cursor = 'pointer';
    }
    rb.style.display = 'block';
    setTimeout(() => rb.classList.add('show'), 12);
    document.getElementById('srRolls').textContent = rolls;
  }, 680);
}

/* ═══ MARK DONE ═══ */
async function markDone() {
  if (!cur || completed.has(cur)) return;
  const task = TASKS[cur];

  // Try API if logged in
  if (currentUser) {
    try {
      const data = await TasksAPI.complete(cur);
      if (data.success) {
        total = data.userStats.totalPoints;
        daily = data.userStats.dailyPoints;
        goalMet = data.userStats.goalMet;
      }
    } catch (e) {
      // fallback to local points
      total += task.points; daily += task.points;
    }
  } else {
    total += task.points; daily += task.points;
  }

  completed.add(cur); done++;
  document.getElementById('srDone').textContent = done;
  document.getElementById(`tc${cur}`).classList.add('done');
  const pct = (completed.size / 6) * 100;
  document.getElementById('progFill').style.width = pct + '%';
  document.getElementById('progLbl').textContent = `${completed.size} / 6 completed`;
  const b = document.createElement('div'); b.className = 'cbadge';
  b.innerHTML = `${task.icon} ${task.name} <span style="color:var(--gold3);margin-left:5px">+${task.points}pts</span>`;
  document.getElementById('badgesWrap').appendChild(b);
  const btn = document.getElementById('doneBtn');
  btn.textContent = '✓ Completed!'; btn.style.opacity = '0.4'; btn.style.cursor = 'not-allowed';
  syncUI(); showToast(task.points, task.name);
}

/* ═══ REDEEM ═══ */
async function redeem(id) {
  if (!goalMet) return;
  const v = VOUCHERS.find(x => x.id === id);
  if (!v || total < v.pointsCost) { showToast(0, `Need ${v.pointsCost} pts — keep going!`); return; }

  let code = 'GS-' + Math.random().toString(36).slice(2, 7).toUpperCase();
  let pointsSpent = v.pointsCost;

  // Try API if logged in
  if (currentUser) {
    try {
      const data = await RewardsAPI.redeem(id);
      if (data.success) {
        code = data.voucher.code;
        total = data.userStats.totalPoints;
        daily = data.userStats.dailyPoints;
      }
    } catch (err) {
      showToast(0, err.message || 'Redeem failed'); return;
    }
  } else {
    total -= v.pointsCost;
  }

  syncUI(); buildVouchers();
  document.getElementById('rm-emoji').textContent = v.emoji;
  document.getElementById('rm-title').textContent = `${v.name} Unlocked!`;
  document.getElementById('rm-sub').textContent = `You've redeemed ${pointsSpent} pts for ${v.name}.`;
  document.getElementById('rm-code').textContent = code;
  document.getElementById('rm-deduct').textContent = `−${pointsSpent} pts · Remaining: ${total} pts`;
  document.getElementById('redeemModal').classList.add('show');
}

function closeRedeem() { document.getElementById('redeemModal').classList.remove('show'); }

/* ═══ TOAST ═══ */
function showToast(pts, name) {
  const t = document.getElementById('toast');
  document.getElementById('toast-main').textContent = pts ? `+${pts} pts earned!` : name;
  document.getElementById('toast-sub').textContent = pts ? `${name} ✓` : '';
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3200);
}

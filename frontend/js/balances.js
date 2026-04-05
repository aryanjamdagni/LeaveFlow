const balConfig = [
  { key:'vacation', label:'Vacation', max:15, track:'track-blue', fill:'fill-blue', val:'#2563eb' },
  { key:'sick', label:'Sick Leave', max:10, track:'track-red', fill:'fill-red', val:'#dc2626' },
  { key:'personal', label:'Personal', max:5, track:'track-purple', fill:'fill-purple', val:'#7c3aed' },
  { key:'unpaid', label:'Unpaid', max:30, track:'track-gray', fill:'fill-gray', val:'var(--text2)' },
];

async function renderBalances() {
  const user = getUser();
  const page = document.getElementById('page-balances');
  page.innerHTML = `
    <div class="page-header">
      <h1>Leave Balances</h1>
      <p>${user.role === 'manager' ? 'Team leave balance overview' : 'Your current leave balance'}</p>
    </div>
    <div id="bal-content">${skeleton(200)}</div>`;

  if (user.role !== 'manager') {
    document.getElementById('bal-content').innerHTML = `
      <div class="card section-card">${balBars(user.leaveBalance)}</div>`;
  } else {
    try {
      const users = await api.get('/users');
      document.getElementById('bal-content').innerHTML = `
        <div class="user-cards-grid">
          ${users.map(u => `
            <div class="card section-card">
              <div style="display:flex;align-items:center;gap:10px;margin-bottom:20px">
                <div class="avatar">${u.name[0].toUpperCase()}</div>
                <div>
                  <p style="font-size:13px;font-weight:500">${u.name}</p>
                  <p style="font-size:12px;color:var(--text2)">${u.department}</p>
                </div>
              </div>
              ${balBars(u.leaveBalance)}
            </div>`).join('')}
        </div>`;
    } catch {
      document.getElementById('bal-content').innerHTML = `<p style="color:var(--text2)">Failed to load balances</p>`;
    }
  }
}

function balBars(bal) {
  return balConfig.map(({ key, label, max, track, fill, val }) => {
    const v = bal?.[key] ?? 0;
    const used = max - v;
    const pct = Math.max(0, Math.min(100, (v / max) * 100));
    return `
      <div class="bal-bar-wrap">
        <div class="bal-bar-header">
          <span class="bal-bar-label">${label}</span>
          <span class="bal-bar-val" style="color:${val}">${v} <span style="font-size:12px;font-weight:400;color:var(--text3)">/ ${max} days</span></span>
        </div>
        <div class="bal-bar-track ${track}">
          <div class="bal-bar-fill ${fill}" style="width:${pct}%"></div>
        </div>
        <div class="bal-bar-used">${used} days used</div>
      </div>`;
  }).join('');
}

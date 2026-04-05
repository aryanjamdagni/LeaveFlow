async function renderDashboard() {
  const user = getUser();
  const page = document.getElementById('page-dashboard');
  page.innerHTML = `
    <div class="page-header">
      <h1>Good ${greet()}, ${user.name.split(' ')[0]} 👋</h1>
      <p>${new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p>
    </div>
    <div class="stats-grid" id="dash-stats">${skeleton(90)}</div>
    ${user.role !== 'manager' ? `
    <div class="card section-card" style="margin-bottom:20px">
      <div class="section-title">Leave Balance Breakdown</div>
      <div class="balance-grid" id="dash-balance"></div>
    </div>` : ''}
    <div class="card section-card">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px">
        <div class="section-title" style="margin:0">${user.role === 'manager' ? 'Recent Requests' : 'My Recent Leaves'}</div>
        <a href="#" class="nav-link" style="padding:0;font-size:12px;color:var(--brand-600)" onclick="navigateTo('${user.role === 'manager' ? 'manage' : 'my-leaves'}');return false">View all →</a>
      </div>
      <div id="dash-leaves">${skeleton(60)}</div>
    </div>`;

  try {
    const leaves = await api.get('/leaves');
    const pending = leaves.filter(l => l.status === 'pending').length;
    const approved = leaves.filter(l => l.status === 'approved').length;
    const bal = user.leaveBalance;
    const totalBal = bal ? Object.values(bal).reduce((a, b) => a + b, 0) : 0;

    document.getElementById('dash-stats').innerHTML = `
      ${statCard('Total Requests', leaves.length, 'All time', 'val-default')}
      ${statCard('Pending', pending, 'Awaiting review', 'val-amber')}
      ${statCard('Approved', approved, 'Leave taken', 'val-green')}
      ${statCard('Leave Balance', totalBal, 'Days remaining', 'val-brand')}`;

    if (user.role !== 'manager' && bal) {
      document.getElementById('dash-balance').innerHTML = `
        ${balChip('Vacation', bal.vacation, 'chip-blue')}
        ${balChip('Sick', bal.sick, 'chip-red')}
        ${balChip('Personal', bal.personal, 'chip-purple')}
        ${balChip('Unpaid', bal.unpaid, 'chip-gray')}`;
    }

    const recent = leaves.slice(0, 5);
    if (!recent.length) {
      document.getElementById('dash-leaves').innerHTML = `
        <div class="empty-state"><div class="icon">📋</div><p>No leave requests yet</p>
        <button onclick="navigateTo('apply')">Apply for leave →</button></div>`;
    } else {
      document.getElementById('dash-leaves').innerHTML = `<div style="display:flex;flex-direction:column;gap:8px">
        ${recent.map(l => `
          <div class="leave-row">
            <div>
              <p style="font-size:13px;font-weight:500">
                ${user.role === 'manager' ? `<span style="color:var(--text2)">${l.employee?.name} · </span>` : ''}
                <span class="${leaveTypeClass(l.leaveType)}" style="text-transform:capitalize">${l.leaveType} leave</span>
              </p>
              <p style="font-size:12px;color:var(--text2);margin-top:2px">${fmtShort(l.startDate)} – ${fmt(l.endDate)} · ${l.totalDays}d</p>
            </div>
            ${badge(l.status)}
          </div>`).join('')}
      </div>`;
    }
  } catch (err) {
    document.getElementById('dash-stats').innerHTML = `<p style="color:var(--text2)">Failed to load data</p>`;
  }
}

function statCard(label, val, sub, cls) {
  return `<div class="card stat-card"><p class="label">${label}</p><p class="value ${cls}">${val}</p><p class="sub">${sub}</p></div>`;
}

function balChip(label, val, cls) {
  return `<div class="balance-chip ${cls}"><p class="chip-label">${label}</p><p class="chip-val">${val}</p><p class="chip-sub">days</p></div>`;
}

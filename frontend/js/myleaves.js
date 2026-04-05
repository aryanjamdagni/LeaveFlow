let currentFilter = 'all';
let allLeaves = [];

async function renderMyLeaves() {
  currentFilter = 'all';
  const page = document.getElementById('page-my-leaves');
  page.innerHTML = `
    <div class="page-header" style="display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:12px">
      <div>
        <h1>My Leaves</h1>
        <p id="ml-count">Loading...</p>
      </div>
      <button class="btn btn-primary btn-sm" onclick="navigateTo('apply')">+ Apply Leave</button>
    </div>
    <div class="filters" id="ml-filters">
      ${['all','pending','approved','rejected'].map(f =>
        `<button class="filter-btn${f==='all'?' active':''}" data-f="${f}" onclick="setLeaveFilter('${f}')">${f.charAt(0).toUpperCase()+f.slice(1)}</button>`
      ).join('')}
    </div>
    <div id="ml-list">${skeleton()}</div>`;

  try {
    allLeaves = await api.get('/leaves');
    document.getElementById('ml-count').textContent = `${allLeaves.length} total request${allLeaves.length !== 1 ? 's' : ''}`;
    renderLeaveList();
  } catch {
    document.getElementById('ml-list').innerHTML = `<p style="color:var(--text2)">Failed to load leaves</p>`;
  }
}

function setLeaveFilter(f) {
  currentFilter = f;
  document.querySelectorAll('.filter-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.f === f);
  });
  renderLeaveList();
}

function renderLeaveList() {
  const filtered = currentFilter === 'all' ? allLeaves : allLeaves.filter(l => l.status === currentFilter);
  const container = document.getElementById('ml-list');
  if (!filtered.length) {
    container.innerHTML = `<div class="card"><div class="empty-state"><div class="icon">🗓️</div><p>No ${currentFilter === 'all' ? '' : currentFilter} leave requests</p>
      <button onclick="navigateTo('apply')">Apply for leave →</button></div></div>`;
    return;
  }
  container.innerHTML = `<div style="display:flex;flex-direction:column;gap:12px">
    ${filtered.map(l => `
      <div class="card manager-card">
        <div class="manager-card-header">
          <div style="flex:1;min-width:0">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px">
              <span class="${leaveTypeClass(l.leaveType)}" style="font-size:13px;font-weight:600;text-transform:capitalize">${l.leaveType} Leave</span>
              <span style="color:var(--text3)">·</span>
              <span style="font-size:12px;color:var(--text2)">${l.totalDays} day${l.totalDays !== 1 ? 's' : ''}</span>
              ${badge(l.status)}
            </div>
            <p style="font-size:13px;color:var(--text2)">${fmtShort(l.startDate)} – ${fmt(l.endDate)}</p>
            <p style="font-size:12px;color:var(--text3);margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${l.reason}</p>
            ${l.managerComment ? `<div class="manager-note"><strong>Manager note:</strong> ${l.managerComment}</div>` : ''}
          </div>
          <div style="display:flex;flex-direction:column;align-items:flex-end;gap:8px;flex-shrink:0">
            <span style="font-size:11px;color:var(--text3)">${fmt(l.createdAt)}</span>
            ${l.status === 'pending' ? `<button class="btn btn-danger btn-sm" onclick="cancelLeave('${l._id}')">Cancel</button>` : ''}
          </div>
        </div>
      </div>`).join('')}
  </div>`;
}

async function cancelLeave(id) {
  if (!confirm('Cancel this leave request?')) return;
  try {
    await api.delete(`/leaves/${id}`);
    toast('Leave request cancelled');
    allLeaves = allLeaves.filter(l => l._id != id);
    document.getElementById('ml-count').textContent = `${allLeaves.length} total request${allLeaves.length !== 1 ? 's' : ''}`;
    renderLeaveList();
  } catch (err) {
    toast(err.message, 'error');
  }
}

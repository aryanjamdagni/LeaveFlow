let manageFilter = 'pending';
let manageLeaves = [];
let reviewTarget = null;

async function renderManage() {
  manageFilter = 'pending';
  const page = document.getElementById('page-manage');
  page.innerHTML = `
    <div class="page-header">
      <h1>Manage Requests</h1>
      <p id="mgr-sub">Loading...</p>
    </div>
    <div class="filters" id="mgr-filters">
      ${['pending','approved','rejected','all'].map(f =>
        `<button class="filter-btn${f==='pending'?' active':''}" data-f="${f}" onclick="setManageFilter('${f}')">${f.charAt(0).toUpperCase()+f.slice(1)}</button>`
      ).join('')}
    </div>
    <div id="mgr-list">${skeleton()}</div>
    <div id="review-modal"></div>`;

  try {
    manageLeaves = await api.get('/leaves');
    updateManageSub();
    renderManageList();
  } catch {
    document.getElementById('mgr-list').innerHTML = `<p style="color:var(--text2)">Failed to load requests</p>`;
  }
}

function updateManageSub() {
  const pending = manageLeaves.filter(l => l.status === 'pending').length;
  document.getElementById('mgr-sub').textContent = `${pending} pending request${pending !== 1 ? 's' : ''} awaiting review`;
  document.querySelectorAll('[data-f="pending"]').forEach(b => {
    const cnt = pending > 0 ? `<span class="pending-badge">${pending}</span>` : '';
    b.innerHTML = `Pending${cnt}`;
  });
}

function setManageFilter(f) {
  manageFilter = f;
  document.querySelectorAll('#mgr-filters .filter-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.f === f);
  });
  renderManageList();
}

function renderManageList() {
  const filtered = manageFilter === 'all' ? manageLeaves : manageLeaves.filter(l => l.status === manageFilter);
  const container = document.getElementById('mgr-list');
  if (!filtered.length) {
    container.innerHTML = `<div class="card"><div class="empty-state"><div class="icon">✅</div><p>No ${manageFilter === 'all' ? '' : manageFilter} requests</p></div></div>`;
    return;
  }
  container.innerHTML = `<div style="display:flex;flex-direction:column;gap:12px">
    ${filtered.map(l => `
      <div class="card manager-card">
        <div class="manager-card-header">
          <div style="flex:1;min-width:0">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px">
              <span style="font-size:13px;font-weight:600">${l.employee?.name}</span>
              <span style="font-size:11px;color:var(--text2);background:var(--bg2);padding:2px 8px;border-radius:9999px">${l.employee?.department}</span>
              ${badge(l.status)}
            </div>
            <p style="font-size:13px;color:var(--text2);text-transform:capitalize">${l.leaveType} leave · ${l.totalDays} day${l.totalDays !== 1 ? 's' : ''}</p>
            <p style="font-size:12px;color:var(--text3);margin-top:2px">${fmtShort(l.startDate)} – ${fmt(l.endDate)}</p>
            <p style="font-size:12px;color:var(--text2);margin-top:8px;font-style:italic">"${l.reason}"</p>
            ${l.managerComment ? `<div class="manager-note">Note: ${l.managerComment}</div>` : ''}
          </div>
          <div style="display:flex;flex-direction:column;align-items:flex-end;gap:8px;flex-shrink:0">
            <span style="font-size:11px;color:var(--text3)">${fmtShort(l.createdAt)}</span>
            ${l.status === 'pending' ? `<button class="btn btn-primary btn-sm" onclick="openReview('${l._id}')">Review</button>` : ''}
            ${l.reviewedBy ? `<span style="font-size:11px;color:var(--text3)">by ${l.reviewedBy.name}</span>` : ''}
          </div>
        </div>
      </div>`).join('')}
  </div>`;
}

function openReview(id) {
  reviewTarget = manageLeaves.find(l => l._id == id);
  if (!reviewTarget) return;
  let sel = 'approved';

  document.getElementById('review-modal').innerHTML = `
    <div class="modal-overlay" onclick="closeReviewOnOverlay(event)">
      <div class="card modal-box">
        <h3 class="font-display" style="font-size:18px;font-weight:600;margin-bottom:4px">Review Leave Request</h3>
        <p style="font-size:13px;color:var(--text2);margin-bottom:20px">${reviewTarget.employee?.name} · ${reviewTarget.leaveType} · ${reviewTarget.totalDays} days</p>
        <div style="margin-bottom:16px">
          <label class="label">Decision</label>
          <div class="review-radio" id="review-radio">
            <div class="review-opt sel-approve" onclick="selectDecision('approved')">✓ Approve</div>
            <div class="review-opt" onclick="selectDecision('rejected')">✕ Reject</div>
          </div>
          <input type="hidden" id="review-decision" value="approved" />
        </div>
        <div style="margin-bottom:20px">
          <label class="label">Comment (optional)</label>
          <textarea class="input" id="review-comment" rows="3" style="resize:none" placeholder="Add a note for the employee..."></textarea>
        </div>
        <div style="display:flex;gap:12px">
          <button class="btn btn-secondary" style="flex:1" onclick="closeReview()">Cancel</button>
          <button class="btn btn-success" style="flex:1" id="review-submit-btn" onclick="submitReview()">Approve</button>
        </div>
      </div>
    </div>`;
}

function selectDecision(val) {
  document.getElementById('review-decision').value = val;
  const opts = document.querySelectorAll('.review-opt');
  opts[0].className = `review-opt${val === 'approved' ? ' sel-approve' : ''}`;
  opts[1].className = `review-opt${val === 'rejected' ? ' sel-reject' : ''}`;
  const btn = document.getElementById('review-submit-btn');
  btn.className = `btn ${val === 'approved' ? 'btn-success' : 'btn-danger'}`;
  btn.textContent = val === 'approved' ? 'Approve' : 'Reject';
  btn.style.flex = '1';
}

function closeReviewOnOverlay(e) {
  if (e.target === e.currentTarget) closeReview();
}

function closeReview() {
  document.getElementById('review-modal').innerHTML = '';
  reviewTarget = null;
}

async function submitReview() {
  const status = document.getElementById('review-decision').value;
  const managerComment = document.getElementById('review-comment').value.trim();
  const btn = document.getElementById('review-submit-btn');
  btn.disabled = true; btn.textContent = 'Saving...';
  try {
    const updated = await api.put(`/leaves/${reviewTarget._id}/review`, { status, managerComment });
    manageLeaves = manageLeaves.map(l => l._id == updated._id ? updated : l);
    toast(`Leave ${status}`);
    closeReview();
    updateManageSub();
    renderManageList();
  } catch (err) {
    toast(err.message, 'error');
    btn.disabled = false;
  }
}

function renderApply() {
  const user = getUser();
  const bal = user.leaveBalance || {};
  const page = document.getElementById('page-apply');

  page.innerHTML = `
    <div style="max-width:680px;margin:0 auto">
      <div class="page-header">
        <h1>Apply for Leave</h1>
        <p>Fill in the details below to submit your leave request</p>
      </div>

      <div class="card section-card">
        <div class="section-title">Leave Type</div>
        <div class="leave-type-grid" id="type-grid">
          ${[
            { v:'vacation', label:'Vacation', desc:'Annual paid vacation leave', cls:'vac' },
            { v:'sick', label:'Sick Leave', desc:'Medical or health-related leave', cls:'sick' },
            { v:'personal', label:'Personal', desc:'Personal errands or events', cls:'pers' },
            { v:'unpaid', label:'Unpaid', desc:'Leave without pay', cls:'unp' },
          ].map(t => `
            <div class="leave-type-card" data-type="${t.v}" onclick="selectType('${t.v}','${t.cls}')">
              <div class="type-name">${t.label}</div>
              <div class="type-desc">${t.desc}</div>
              ${t.v !== 'unpaid' && bal[t.v] !== undefined ? `<div class="type-bal">${bal[t.v]} days left</div>` : ''}
            </div>`).join('')}
        </div>
        <input type="hidden" id="sel-type" value="" />
      </div>

      <div class="card section-card">
        <div class="section-title">Leave Dates</div>
        <div class="form-grid-2">
          <div class="form-group">
            <label class="label">Start Date</label>
            <input type="date" class="input" id="start-date" min="${today()}" onchange="updateDays()" />
          </div>
          <div class="form-group">
            <label class="label">End Date</label>
            <input type="date" class="input" id="end-date" min="${today()}" onchange="updateDays()" />
          </div>
        </div>
        <div id="days-info"></div>
      </div>

      <div class="card section-card">
        <div class="section-title">Reason for Leave</div>
        <textarea class="input" id="leave-reason" rows="4" style="resize:none"
          placeholder="Please describe the reason for your leave request (minimum 10 characters)..."
          oninput="document.getElementById('reason-count').textContent=this.value.length+' chars'"></textarea>
        <div class="char-count" id="reason-count">0 chars</div>
      </div>

      <div style="display:flex;gap:12px">
        <button class="btn btn-secondary" style="flex:1" onclick="history.back()">Cancel</button>
        <button class="btn btn-primary" style="flex:1" id="submit-btn" onclick="submitLeave()">Submit Request</button>
      </div>
    </div>`;
}

function selectType(type, cls) {
  document.getElementById('sel-type').value = type;
  document.querySelectorAll('.leave-type-card').forEach(c => {
    c.classList.remove('selected', 'vac', 'sick', 'pers', 'unp');
  });
  const card = document.querySelector(`[data-type="${type}"]`);
  card.classList.add('selected', cls);
}

function updateDays() {
  const s = document.getElementById('start-date').value;
  const e = document.getElementById('end-date').value;
  const endEl = document.getElementById('end-date');
  if (s) endEl.min = s;
  const days = calcDays(s, e);
  const info = document.getElementById('days-info');
  info.innerHTML = days > 0 ? `<div class="days-badge">${days} day${days !== 1 ? 's' : ''} selected</div>` : '';
}

async function submitLeave() {
  const leaveType = document.getElementById('sel-type').value;
  const startDate = document.getElementById('start-date').value;
  const endDate = document.getElementById('end-date').value;
  const reason = document.getElementById('leave-reason').value.trim();
  const user = getUser();
  const days = calcDays(startDate, endDate);

  if (!leaveType) return toast('Please select a leave type', 'error');
  if (!startDate) return toast('Please select a start date', 'error');
  if (!endDate) return toast('Please select an end date', 'error');
  if (new Date(endDate) < new Date(startDate)) return toast('End date must be after start date', 'error');
  if (!reason) return toast('Please provide a reason', 'error');
  if (reason.length < 10) return toast('Reason must be at least 10 characters', 'error');
  if (leaveType !== 'unpaid' && user.leaveBalance?.[leaveType] < days) {
    return toast(`Insufficient ${leaveType} balance (${user.leaveBalance[leaveType]} days available)`, 'error');
  }

  const btn = document.getElementById('submit-btn');
  btn.disabled = true; btn.textContent = 'Submitting...';
  try {
    await api.post('/leaves', { leaveType, startDate, endDate, reason });
    const data = await api.get('/auth/me');
    setSession(getToken(), data);
    toast('Leave request submitted!');
    navigateTo('my-leaves');
  } catch (err) {
    toast(err.message, 'error');
    btn.disabled = false; btn.textContent = 'Submit Request';
  }
}

let calDate = new Date();
let calLeaves = [];
let calSelected = null;

async function renderCalendar() {
  const page = document.getElementById('page-calendar');
  page.innerHTML = `
    <div class="page-header">
      <h1>Leave Calendar</h1>
      <p>Approved leaves across the organisation</p>
    </div>
    <div class="card section-card" id="cal-wrap">
      <div class="cal-header">
        <button class="btn btn-secondary btn-sm" onclick="calPrev()">←</button>
        <h2 class="font-display" style="font-size:18px;font-weight:600" id="cal-title"></h2>
        <button class="btn btn-secondary btn-sm" onclick="calNext()">→</button>
      </div>
      <div class="cal-grid" id="cal-day-names">
        ${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => `<div class="cal-day-name">${d}</div>`).join('')}
      </div>
      <div class="cal-grid" id="cal-cells" style="margin-top:4px">${skeleton(40)}</div>
    </div>
    <div id="cal-detail"></div>
    <div class="legend">
      ${[['dot-vacation','Vacation'],['dot-sick','Sick'],['dot-personal','Personal'],['dot-unpaid','Unpaid']].map(([cls,lbl]) =>
        `<div class="legend-item"><span class="legend-dot ${cls}"></span>${lbl}</div>`).join('')}
    </div>`;

  try {
    calLeaves = await api.get('/leaves/calendar');
    drawCal();
  } catch {
    document.getElementById('cal-cells').innerHTML = `<p style="color:var(--text2)">Failed to load calendar</p>`;
  }
}

function drawCal() {
  document.getElementById('cal-title').textContent = fmtMonthYear(calDate);
  const year = calDate.getFullYear(), month = calDate.getMonth();
  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0);
  const startPad = first.getDay();
  const cells = [];
  for (let i = 0; i < startPad; i++) cells.push('');
  for (let d = 1; d <= last.getDate(); d++) cells.push(new Date(year, month, d));

  const todayStr = today();
  document.getElementById('cal-cells').innerHTML = cells.map(cell => {
    if (!cell) return '<div></div>';
    const dayStr = cell.toISOString().split('T')[0];
    const dayLeaves = getDayLeaves(cell);
    const isToday = dayStr === todayStr;
    const isSel = calSelected && calSelected.toISOString().split('T')[0] === dayStr;
    return `<div class="cal-cell${isToday ? ' today' : ''}${isSel ? ' selected' : ''}" onclick="calSelectDay(${cell.getTime()})">
      <span class="day-num">${cell.getDate()}</span>
      ${dayLeaves.length ? `<div class="cal-dots">
        ${dayLeaves.slice(0,3).map(l => `<span class="cal-dot dot-${l.leaveType}"></span>`).join('')}
      </div>` : ''}
    </div>`;
  }).join('');

  renderCalDetail();
}

function getDayLeaves(date) {
  return calLeaves.filter(l => {
    const s = new Date(l.startDate), e = new Date(l.endDate);
    s.setHours(0,0,0,0); e.setHours(23,59,59,999);
    return date >= s && date <= e;
  });
}

function calSelectDay(ts) {
  const d = new Date(ts);
  if (calSelected && calSelected.toISOString().split('T')[0] === d.toISOString().split('T')[0]) {
    calSelected = null;
  } else {
    calSelected = d;
  }
  drawCal();
}

function renderCalDetail() {
  const detail = document.getElementById('cal-detail');
  if (!calSelected) { detail.innerHTML = ''; return; }
  const dayLeaves = getDayLeaves(calSelected);
  detail.innerHTML = `
    <div class="card section-card" style="margin-top:16px">
      <div class="section-title">${formatDateLong(calSelected)}</div>
      ${!dayLeaves.length ? `<p style="font-size:13px;color:var(--text2)">No approved leaves on this day</p>` :
        `<div style="display:flex;flex-direction:column;gap:8px">
          ${dayLeaves.map(l => `
            <div style="padding:12px 16px;border-radius:10px;background:var(--bg2)">
              <p style="font-size:13px;font-weight:500">${l.employee?.name}</p>
              <p style="font-size:12px;color:var(--text2);text-transform:capitalize;margin-top:2px">${l.leaveType} leave · ${l.employee?.department}</p>
            </div>`).join('')}
        </div>`}
    </div>`;
}

function calPrev() { calDate = new Date(calDate.getFullYear(), calDate.getMonth() - 1, 1); drawCal(); }
function calNext() { calDate = new Date(calDate.getFullYear(), calDate.getMonth() + 1, 1); drawCal(); }

const pages = ['dashboard','my-leaves','apply','calendar','balances','manage'];

function showAuth() {
  document.getElementById('app-root').style.display = 'none';
  document.getElementById('auth-root').style.display = 'block';
  renderLogin();
}

function showApp() {
  document.getElementById('auth-root').style.display = 'none';
  document.getElementById('app-root').style.display = 'flex';
  renderShell();
  navigateTo('dashboard');
}

function renderShell() {
  const user = getUser();
  const navItems = [
    { id:'dashboard', label:'Dashboard', icon:'⊞', roles:['employee','manager'] },
    { id:'my-leaves', label:'My Leaves', icon:'◷', roles:['employee','manager'] },
    { id:'apply', label:'Apply Leave', icon:'+', roles:['employee','manager'] },
    { id:'calendar', label:'Calendar', icon:'▦', roles:['employee','manager'] },
    { id:'balances', label:'Leave Balances', icon:'◈', roles:['employee','manager'] },
    { id:'manage', label:'Manage Requests', icon:'✓', roles:['manager'] },
  ].filter(n => n.roles.includes(user.role));

  document.getElementById('app-root').innerHTML = `
    <div class="sidebar-overlay" id="sidebar-overlay" onclick="closeSidebar()"></div>
    <aside class="sidebar" id="sidebar">
      <div class="sidebar-logo">
        <span>LeaveFlow</span>
        <p>Leave Management System</p>
      </div>
      <nav class="sidebar-nav">
        ${navItems.map(n => `
          <a href="#" class="nav-link" id="nav-${n.id}" onclick="navigateTo('${n.id}');return false">
            <span class="nav-icon">${n.icon}</span>${n.label}
          </a>`).join('')}
      </nav>
      <div class="sidebar-footer">
        <div class="user-info">
          <div class="avatar">${user.name[0].toUpperCase()}</div>
          <div style="flex:1;min-width:0">
            <p style="font-size:13px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${user.name}</p>
            <p style="font-size:11px;color:var(--text3);text-transform:capitalize">${user.role}</p>
          </div>
        </div>
        <button onclick="doLogout()" style="width:100%;text-align:left;padding:8px 16px;font-size:13px;color:#ef4444;border-radius:10px;transition:background 0.15s;background:none;border:none;cursor:pointer;font-family:inherit"
          onmouseover="this.style.background='rgba(239,68,68,0.08)'" onmouseout="this.style.background='none'">
          Sign out
        </button>
      </div>
    </aside>

    <div class="main-wrap">
      <header class="topbar">
        <button class="hamburger" onclick="openSidebar()">☰</button>
        <div></div>
        <div style="display:flex;align-items:center;gap:12px">
          <button class="theme-toggle" id="theme-btn" onclick="toggleTheme()" title="Toggle theme">
            <span id="theme-icon">${document.documentElement.classList.contains('dark') ? '☀' : '☽'}</span>
          </button>
          <span style="font-size:13px;color:var(--text2)">${user.department}</span>
        </div>
      </header>
      <main class="main-content">
        ${pages.map(p => `<div class="page" id="page-${p}"></div>`).join('')}
      </main>
    </div>`;
}

function navigateTo(pageId) {
  pages.forEach(p => document.getElementById(`page-${p}`)?.classList.remove('active'));
  document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));

  const page = document.getElementById(`page-${pageId}`);
  if (page) page.classList.add('active');
  const navEl = document.getElementById(`nav-${pageId}`);
  if (navEl) navEl.classList.add('active');

  closeSidebar();

  switch(pageId) {
    case 'dashboard': renderDashboard(); break;
    case 'my-leaves': renderMyLeaves(); break;
    case 'apply': renderApply(); break;
    case 'calendar': renderCalendar(); break;
    case 'balances': renderBalances(); break;
    case 'manage': {
      const user = getUser();
      if (user?.role === 'manager') renderManage();
      else navigateTo('dashboard');
      break;
    }
  }
}

function openSidebar() {
  document.getElementById('sidebar')?.classList.add('open');
  document.getElementById('sidebar-overlay')?.classList.add('open');
}

function closeSidebar() {
  document.getElementById('sidebar')?.classList.remove('open');
  document.getElementById('sidebar-overlay')?.classList.remove('open');
}

function doLogout() {
  clearSession();
  showAuth();
}

function toggleTheme() {
  const isDark = document.documentElement.classList.toggle('dark');
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
  const icon = document.getElementById('theme-icon');
  if (icon) icon.textContent = isDark ? '☀' : '☽';
}

function initTheme() {
  const saved = localStorage.getItem('theme');
  const dark = saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
  if (dark) document.documentElement.classList.add('dark');
}

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  if (getUser() && getToken()) {
    showApp();
  } else {
    showAuth();
  }
});

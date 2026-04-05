const departments = ['Engineering', 'Design', 'Marketing', 'Sales', 'HR', 'Finance', 'Operations', 'General'];

function renderLogin() {
  document.getElementById('auth-root').innerHTML = `
    <div class="auth-wrap">
      <div class="auth-box">
        <div class="auth-title">
          <div class="logo">LeaveFlow</div>
          <p>Sign in to your account</p>
        </div>
        <div class="card auth-card">
          <div class="form-group" style="margin-bottom:16px">
            <label class="label">Email address</label>
            <input id="login-email" type="email" class="input" placeholder="you@company.com" />
          </div>
          <div class="form-group" style="margin-bottom:20px">
            <label class="label">Password</label>
            <input id="login-pass" type="password" class="input" placeholder="••••••••" />
          </div>
          <button id="login-btn" class="btn btn-primary" style="width:100%">Sign in</button>
        </div>
        <div class="auth-footer">
          Don't have an account? <a href="#" id="go-register">Register here</a>
        </div>
      </div>
    </div>`;

  document.getElementById('go-register').onclick = (e) => { e.preventDefault(); renderRegister(); };
  document.getElementById('login-email').addEventListener('keydown', e => { if (e.key === 'Enter') doLogin(); });
  document.getElementById('login-pass').addEventListener('keydown', e => { if (e.key === 'Enter') doLogin(); });
  document.getElementById('login-btn').onclick = doLogin;
}

async function doLogin() {
  const email = document.getElementById('login-email').value.trim();
  const pass = document.getElementById('login-pass').value;
  if (!email || !pass) return toast('Please fill all fields', 'error');
  const btn = document.getElementById('login-btn');
  btn.disabled = true; btn.textContent = 'Signing in...';
  try {
    const data = await api.post('/auth/login', { email, password: pass });
    setSession(data.token, data.user);
    toast(`Welcome back, ${data.user.name.split(' ')[0]}!`);
    showApp();
  } catch (err) {
    toast(err.message, 'error');
    btn.disabled = false; btn.textContent = 'Sign in';
  }
}

function renderRegister() {
  document.getElementById('auth-root').innerHTML = `
    <div class="auth-wrap">
      <div class="auth-box">
        <div class="auth-title">
          <div class="logo">LeaveFlow</div>
          <p>Create your account</p>
        </div>
        <div class="card auth-card">
          <div class="form-group" style="margin-bottom:14px">
            <label class="label">Full name</label>
            <input id="reg-name" type="text" class="input" placeholder="Jane Smith" />
          </div>
          <div class="form-group" style="margin-bottom:14px">
            <label class="label">Email address</label>
            <input id="reg-email" type="email" class="input" placeholder="jane@company.com" />
          </div>
          <div class="form-group" style="margin-bottom:14px">
            <label class="label">Password</label>
            <input id="reg-pass" type="password" class="input" placeholder="Min. 6 characters" />
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:20px">
            <div>
              <label class="label">Role</label>
              <select id="reg-role" class="input">
                <option value="employee">Employee</option>
                <option value="manager">Manager</option>
              </select>
            </div>
            <div>
              <label class="label">Department</label>
              <select id="reg-dept" class="input">
                ${departments.map(d => `<option>${d}</option>`).join('')}
              </select>
            </div>
          </div>
          <button id="reg-btn" class="btn btn-primary" style="width:100%">Create account</button>
        </div>
        <div class="auth-footer">
          Already have an account? <a href="#" id="go-login">Sign in</a>
        </div>
      </div>
    </div>`;

  document.getElementById('go-login').onclick = (e) => { e.preventDefault(); renderLogin(); };
  document.getElementById('reg-btn').onclick = doRegister;
}

async function doRegister() {
  const name = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-pass').value;
  const role = document.getElementById('reg-role').value;
  const department = document.getElementById('reg-dept').value;
  if (!name || !email || !password) return toast('Please fill all fields', 'error');
  if (password.length < 6) return toast('Password must be at least 6 characters', 'error');
  const btn = document.getElementById('reg-btn');
  btn.disabled = true; btn.textContent = 'Creating account...';
  try {
    const data = await api.post('/auth/register', { name, email, password, role, department });
    setSession(data.token, data.user);
    toast(`Account created! Welcome, ${data.user.name.split(' ')[0]}!`);
    showApp();
  } catch (err) {
    toast(err.message, 'error');
    btn.disabled = false; btn.textContent = 'Create account';
  }
}

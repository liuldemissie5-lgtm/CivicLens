/* CivicLens academic demo. Data is stored in this browser's LocalStorage only. */
(() => {
  'use strict';

  const DB = 'civiclens_complete_v2';
  const departments = [
    'IT Support',
    'Facilities & Maintenance',
    'Water and Sanitation',
    'Student Affairs',
    'Campus Security',
    'Library Services'
  ];
  const statuses = ['Submitted', 'Under Review', 'Assigned', 'In Progress', 'Resolved', 'Rejected'];
  const staffStatuses = ['Assigned', 'In Progress', 'Resolved'];
  const trackingSteps = ['Submitted', 'Under Review', 'Assigned', 'In Progress', 'Resolved'];
  const categories = [
    'Classroom Equipment',
    'Furniture',
    'Water',
    'Electricity',
    'Internet',
    'Dormitory',
    'Cleanliness',
    'Roads & Walkways',
    'Other'
  ];
  const studentPrograms = [
    'Computer Science',
    'Information Technology',
    'Software Engineering',
    'Information Systems',
    'Data Science'
  ];

  const $ = id => document.getElementById(id);
  const esc = s =>
    String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const read = () => {
    try {
      return JSON.parse(localStorage.getItem(DB)) || null;
    } catch {
      return null;
    }
  };
  const write = d => localStorage.setItem(DB, JSON.stringify(d));

  function seed() {
    let d = read();
    if (d) return d;
    const createdAt = new Date().toISOString();
    d = {
      users: [
        {
          id: 'u-admin',
          name: 'CivicLens Administrator',
          email: 'admin@civiclens.demo',
          password: 'AdminDemo@123',
          role: 'admin',
          department: 'Administration'
        },
        {
          id: 'u-student',
          name: 'Demo Student',
          email: 'student@civiclens.demo',
          password: 'StudentDemo@123',
          role: 'student',
          department: 'Computer Science',
          studentId: 'DBU/2026/001'
        },
        {
          id: 'u-staff',
          name: 'Demo Department Staff',
          email: 'staff@civiclens.demo',
          password: 'StaffDemo@123',
          role: 'staff',
          department: 'IT Support'
        }
      ],
      issues: [
        {
          id: 'CL-1001',
          title: 'Wi-Fi connection unavailable in Block B',
          category: 'Internet',
          location: 'Computing Block B',
          description: 'Students are unable to connect to the campus Wi-Fi in the second-floor study area.',
          department: 'IT Support',
          status: 'In Progress',
          priority: 'Normal',
          createdBy: 'u-student',
          createdAt,
          assignedTo: 'u-staff',
          history: [
            {status: 'Submitted', actorId: 'u-student', note: 'Issue submitted', at: createdAt},
            {status: 'Assigned', actorId: 'u-admin', note: 'Assigned to IT Support', at: createdAt},
            {status: 'In Progress', actorId: 'u-staff', note: 'Network team is checking the access point.', at: createdAt}
          ],
          comments: [{by: 'u-staff', text: 'Network team is checking the access point.', at: createdAt}],
          supports: ['u-student'],
          evidenceName: ''
        }
      ],
      notifications: [
        {
          id: 'n-1001',
          userId: 'u-student',
          issueId: 'CL-1001',
          title: 'CL-1001 status updated to In Progress',
          message: 'Network team is checking the access point.',
          status: 'In Progress',
          read: false,
          at: createdAt
        }
      ]
    };
    write(d);
    return d;
  }

  let db = seed();
  let current = null;
  let tab = 'dashboard';
  let notice = '';
  let searchQuery = '';
  let filterStatus = 'All';
  let filterCategory = 'All';
  let notifFilter = 'All';
  let historySort = 'oldest';

  function save() {
    write(db);
  }

  function ensureNotifications() {
    if (!Array.isArray(db.notifications)) db.notifications = [];
    return db.notifications;
  }

  function userNotifications(userId = current?.id) {
    if (!userId) return [];
    return ensureNotifications()
      .filter(n => n.userId === userId)
      .slice()
      .sort((a, b) => String(b.at || '').localeCompare(String(a.at || '')));
  }

  function pushNotification({userId, issueId, title, message, status = '', at = new Date().toISOString()}) {
    if (!userId || userId === current?.id) return;
    ensureNotifications().push({
      id: 'n-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      userId,
      issueId,
      title,
      message,
      status,
      read: false,
      at
    });
  }

  function roleName(r) {
    return r === 'admin' ? 'Administrator' : r === 'staff' ? 'Department Staff' : 'Student';
  }

  function statusClass(s) {
    return s.replaceAll(' ', '');
  }

  function flash(msg, type = 'success') {
    notice = `<div class="notice ${type}">${esc(msg)}</div>`;
    render();
  }

  function consumeNotice() {
    const html = notice;
    notice = '';
    return html;
  }

  function progressLabel(issue) {
    if (issue.status === 'Rejected') return 'Rejected';
    const step = trackingSteps.indexOf(issue.status) + 1;
    return step > 0 ? `Step ${step}/${trackingSteps.length}` : issue.status;
  }

  function scopedIssues() {
    if (current.role === 'student') return db.issues.filter(i => i.createdBy === current.id);
    if (current.role === 'staff') return db.issues.filter(i => i.department === current.department);
    return db.issues;
  }

  function buildHistory(issue, sortOrder = historySort) {
    const base = [{status: 'Submitted', actorId: issue.createdBy, note: 'Issue submitted', at: issue.createdAt}];
    const fromHistory = Array.isArray(issue.history) ? issue.history : [];
    const fromProgress = Array.isArray(issue.progress)
      ? issue.progress.map(p => ({status: p.status, actorId: p.staffId || p.actorId || '', note: p.note || '', at: p.at || ''}))
      : [];
    const seen = new Set();
    const merged = [...base, ...fromHistory, ...fromProgress].filter(entry => {
      const key = `${entry.status}|${entry.at}|${entry.note || ''}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    return merged.sort((a, b) =>
      sortOrder === 'newest'
        ? String(b.at || '').localeCompare(String(a.at || ''))
        : String(a.at || '').localeCompare(String(b.at || ''))
    );
  }

  function authTop() {
    const unread = current ? userNotifications().filter(n => !n.read).length : 0;
    $('top-actions').innerHTML = current
      ? `<div class="actions"><button class="btn secondary small" id="notif-toggle">Notifications${unread ? `<span class="badge">${unread}</span>` : ''}</button><span class="tiny muted">${esc(current.name)} · ${roleName(current.role)}</span><button class="btn secondary small" id="logout">Sign out</button></div>`
      : '';
    if ($('notif-toggle')) {
      $('notif-toggle').onclick = () => {
        tab = 'notifications';
        render();
      };
    }
    const b = $('logout');
    if (b) {
      b.onclick = () => {
        current = null;
        tab = 'dashboard';
        notice = '';
        searchQuery = '';
        filterStatus = 'All';
        filterCategory = 'All';
        notifFilter = 'All';
        historySort = 'oldest';
        render();
      };
    }
  }

  function renderAuth() {
    $('app').innerHTML = `
      <div class="auth-wrap">
        <section class="intro">
          <div>
            <div class="eyebrow">Debre Berhan University</div>
            <h1>See the issue.<br>Report the problem.<br>Track the change.</h1>
            <p>CivicLens helps the campus community report issues, follow progress and coordinate resolutions across university departments.</p>
          </div>
          <div class="tiny">A shared campus issue reporting and tracking demonstration.</div>
        </section>
        <section class="panel">
          <div class="headrow">
            <div><div class="eyebrow">Welcome back</div><h2>Sign in to CivicLens</h2></div>
          </div>
          ${consumeNotice()}
          <form id="login" class="form-grid">
            <div class="field"><label>Email address</label><input name="email" type="email" required placeholder="you@dbu.edu.et"></div>
            <div class="field"><label>Password</label><input name="password" type="password" required></div>
            <button class="btn">Sign in</button>
          </form>
          <div class="demo">
            <b>Ready-to-use demo accounts</b><br>
            Admin: <code>admin@civiclens.demo</code> / <code>AdminDemo@123</code><br>
            Student: <code>student@civiclens.demo</code> / <code>StudentDemo@123</code><br>
            Staff: <code>staff@civiclens.demo</code> / <code>StaffDemo@123</code>
          </div>
          <hr style="border:0;border-top:1px solid var(--line);margin:22px 0">
          <h3>Create a student account</h3>
          <form id="register" class="form-grid">
            <div class="field"><label>Full name</label><input name="name" required></div>
            <div class="field"><label>University email</label><input name="email" type="email" required></div>
            <div class="field"><label>Student ID</label><input name="studentId" required></div>
            <div class="field"><label>Department</label><select name="department">${studentPrograms.map(x => `<option>${x}</option>`).join('')}</select></div>
            <div class="field"><label>Password (at least 8 characters)</label><input name="password" type="password" minlength="8" required></div>
            <button class="btn secondary">Register as student</button>
          </form>
          <p class="file-note">Registration creates a student account. Administrator and staff demo accounts are provided above.</p>
        </section>
      </div>`;

    $('login').onsubmit = e => {
      e.preventDefault();
      const f = new FormData(e.target);
      const email = String(f.get('email') || '').trim().toLowerCase();
      const u = db.users.find(x => x.email.toLowerCase() === email && x.password === f.get('password'));
      if (!u) {
        notice = '<div class="notice error">Email or password is incorrect. Try one of the demo accounts above or register first.</div>';
        renderAuth();
        return;
      }
      current = u;
      notice = '';
      tab = 'dashboard';
      render();
    };

    $('register').onsubmit = e => {
      e.preventDefault();
      const f = new FormData(e.target);
      const name = String(f.get('name') || '').trim();
      const email = String(f.get('email') || '').trim().toLowerCase();
      const studentId = String(f.get('studentId') || '').trim();
      const password = String(f.get('password') || '');
      if (!name || !studentId || password.length < 8) {
        notice = '<div class="notice error">Complete name, Student ID, and an 8+ character password.</div>';
        renderAuth();
        return;
      }
      if (db.users.some(u => u.email.toLowerCase() === email)) {
        notice = '<div class="notice error">This email is already registered. Please sign in.</div>';
        renderAuth();
        return;
      }
      const u = {
        id: 'u-' + Date.now(),
        name,
        email,
        password,
        role: 'student',
        department: f.get('department'),
        studentId
      };
      db.users.push(u);
      save();
      current = u;
      flash('Student account created and signed in.');
    };
  }

  function issueCard(i) {
    const creator = db.users.find(u => u.id === i.createdBy);
    return `
      <article class="issue">
        <div class="issue-top">
          <div>
            <b>${esc(i.title)}</b>
            <div class="tiny muted">${esc(i.id)} · ${esc(i.category)} · ${esc(i.location)} · ${esc(progressLabel(i))}</div>
          </div>
          <span class="pill ${statusClass(i.status)}">${esc(i.status)}</span>
        </div>
        <p>${esc(i.description)}</p>
        <div class="tiny muted">Reported by ${esc(creator?.name || 'Unknown')} · ${new Date(i.createdAt).toLocaleString()} · ${esc(i.department || 'Unassigned')} · ${i.comments.length} comment(s)</div>
        <div class="actions" style="margin-top:10px">
          <button class="btn secondary small" data-view="${esc(i.id)}">Details / comments</button>
          ${i.supports.includes(current.id)
            ? '<span class="tiny muted">You supported this</span>'
            : `<button class="btn secondary small" data-support="${esc(i.id)}">Support (${i.supports.length})</button>`}
        </div>
      </article>`;
  }

  function departmentSidebarHtml() {
    if (current.role === 'staff') {
      const deptIssues = scopedIssues();
      const openCount = deptIssues.filter(i => !['Resolved', 'Rejected'].includes(i.status)).length;
      const inProgressCount = deptIssues.filter(i => i.status === 'In Progress').length;
      const resolvedCount = deptIssues.filter(i => i.status === 'Resolved').length;
      return `
        <hr style="border:0;border-top:1px solid var(--line);margin:16px 0">
        <h3>${esc(current.department)} queue</h3>
        <div class="workload-row"><span>Open issues</span><strong>${openCount}</strong></div>
        <div class="workload-row"><span>In progress</span><strong>${inProgressCount}</strong></div>
        <div class="workload-row"><span>Resolved</span><strong>${resolvedCount}</strong></div>`;
    }
    if (current.role === 'admin') {
      const counts = db.issues.reduce((acc, issue) => {
        const key = issue.department || 'Unassigned';
        acc[key] = (acc[key] || 0) + 1;
        return acc;
      }, {});
      const rows = Object.entries(counts)
        .map(([dept, count]) => `<div class="workload-row"><span>${esc(dept)}</span><strong>${count}</strong></div>`)
        .join('');
      return `
        <hr style="border:0;border-top:1px solid var(--line);margin:16px 0">
        <h3>Department workload</h3>
        ${rows || '<p class="tiny muted">No reports yet.</p>'}`;
    }
    return '';
  }

  function dashboard() {
    const list = scopedIssues();
    return `
      <div class="headrow">
        <div>
          <div class="eyebrow">${roleName(current.role)} workspace</div>
          <h1>Welcome, ${esc(current.name.split(' ')[0])}</h1>
          <div class="muted">Here is the current campus issue activity.</div>
        </div>
        ${current.role === 'student' ? '<button class="btn" id="new-issue">+ Report an issue</button>' : ''}
      </div>
      <div class="stats">
        <div class="stat"><span>${current.role === 'student' ? 'My reports' : 'Total reports'}</span><strong>${list.length}</strong></div>
        <div class="stat"><span>Submitted</span><strong>${list.filter(i => i.status === 'Submitted').length}</strong></div>
        <div class="stat"><span>In progress</span><strong>${list.filter(i => i.status === 'In Progress').length}</strong></div>
        <div class="stat"><span>Resolved</span><strong>${list.filter(i => i.status === 'Resolved').length}</strong></div>
      </div>
      <div class="layout">
        <section class="panel">
          <h2>${current.role === 'student' ? 'My recent reports' : current.role === 'staff' ? 'Issues assigned to my department' : 'All campus reports'}</h2>
          <div class="list">${list.length ? list.slice().reverse().map(i => issueCard(i)).join('') : '<div class="empty">No reports to show yet.</div>'}</div>
        </section>
        <aside class="panel">
          <h2>How CivicLens works</h2>
          <p class="muted">Students submit campus issues. Administrators review and route them to the appropriate department. Department staff update progress and record the resolution.</p>
          <h3>Issue statuses</h3>
          ${statuses.map(s => `<p><span class="pill ${statusClass(s)}">${s}</span></p>`).join('')}
          ${departmentSidebarHtml()}
        </aside>
      </div>`;
  }

  function reportForm() {
    return `
      <section class="panel" style="max-width:760px">
        <button class="btn ghost" id="back">← Back</button>
        <h2>Report a campus issue</h2>
        <div id="issue-form-error"></div>
        <form id="issue-form" class="form-grid">
          <div class="field"><label>Issue title</label><input name="title" maxlength="100" required></div>
          <div class="field"><label>Category</label><select name="category">${categories.map(x => `<option>${x}</option>`).join('')}</select></div>
          <div class="field"><label>Campus location</label><input name="location" required placeholder="Building, block or area"></div>
          <div class="field"><label>Description</label><textarea name="description" required minlength="10"></textarea></div>
          <div class="field"><label>Evidence image (optional)</label><input type="file" name="evidence" accept="image/*"><span class="file-note">The prototype stores the selected filename only; it does not upload files to a server.</span></div>
          <button class="btn">Submit report</button>
        </form>
      </section>`;
  }

  function allIssues() {
    return `
      <section class="panel">
        <div class="headrow">
          <div>
            <h2>${current.role === 'student' ? 'My reports' : current.role === 'staff' ? 'Department issues' : 'Issue management'}</h2>
            <div id="result-count" class="tiny muted"></div>
          </div>
          <div class="filter-bar">
            <input id="search" value="${esc(searchQuery)}" placeholder="Search title, category, location…" style="min-width:220px">
            <select id="filter-status">
              <option value="All">All statuses</option>
              ${statuses.map(s => `<option value="${esc(s)}" ${filterStatus === s ? 'selected' : ''}>${esc(s)}</option>`).join('')}
            </select>
            <select id="filter-category">
              <option value="All">All categories</option>
              ${categories.map(c => `<option value="${esc(c)}" ${filterCategory === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
            </select>
            <button type="button" class="btn secondary small" id="clear-filters">Reset</button>
          </div>
        </div>
        <div id="issue-list" class="list" style="margin-top:15px"></div>
      </section>`;
  }

  function renderList() {
    searchQuery = $('search')?.value || '';
    filterStatus = $('filter-status')?.value || 'All';
    filterCategory = $('filter-category')?.value || 'All';
    const q = searchQuery.trim().toLowerCase();
    const baseItems = scopedIssues();
    const items = baseItems.filter(i => {
      const matchesText = !q || [i.id, i.title, i.category, i.location, i.status, i.department, i.description].join(' ').toLowerCase().includes(q);
      const matchesStatus = filterStatus === 'All' || i.status === filterStatus;
      const matchesCategory = filterCategory === 'All' || i.category === filterCategory;
      return matchesText && matchesStatus && matchesCategory;
    });
    if ($('result-count')) {
      $('result-count').textContent = `Showing ${items.length} of ${baseItems.length} report(s)`;
    }
    $('issue-list').innerHTML = items.length ? items.slice().reverse().map(i => issueCard(i)).join('') : '<div class="empty">No matching reports.</div>';
    if (tab === 'notifications') {
      if ($('notif-filter')) {
        $('notif-filter').onchange = () => {
          notifFilter = $('notif-filter').value;
          render();
        };
      }
      if ($('notif-mark-all')) {
        $('notif-mark-all').onclick = () => {
          ensureNotifications().forEach(n => {
            if (n.userId === current.id) n.read = true;
          });
          save();
          flash('All notifications marked as read.');
        };
      }
      if ($('notif-clear-all')) {
        $('notif-clear-all').onclick = () => {
          db.notifications = ensureNotifications().filter(n => n.userId !== current.id);
          save();
          flash('Notification history cleared.');
        };
      }
      document.querySelectorAll('[data-notif-view]').forEach(b => {
        b.onclick = () => {
          const n = ensureNotifications().find(x => x.id === b.dataset.notifView && x.userId === current.id);
          if (!n) return;
          n.read = true;
          save();
          render();
          detail(n.issueId);
        };
      });
      document.querySelectorAll('[data-notif-toggle]').forEach(b => {
        b.onclick = () => {
          const n = ensureNotifications().find(x => x.id === b.dataset.notifToggle && x.userId === current.id);
          if (!n) return;
          n.read = !n.read;
          save();
          render();
        };
      });
      document.querySelectorAll('[data-notif-delete]').forEach(b => {
        b.onclick = () => {
          db.notifications = ensureNotifications().filter(x => !(x.id === b.dataset.notifDelete && x.userId === current.id));
          save();
          render();
        };
      });
    }

    wireCards();
  }

  function progressTrackHtml(issue) {
    if (issue.status === 'Rejected') {
      return '<div class="notice error">This report was marked <b>Rejected</b>. See the status history below for details.</div>';
    }
    const activeIndex = trackingSteps.indexOf(issue.status);
    return `
      <div class="progress-steps">
        ${trackingSteps
          .map((step, idx) => {
            const cls = idx < activeIndex ? 'step-item done' : idx === activeIndex ? 'step-item current' : 'step-item';
            return `<div class="${cls}">${idx + 1}. ${esc(step)}</div>`;
          })
          .join('')}
      </div>`;
  }

  function detail(id) {
    const i = db.issues.find(x => x.id === id);
    if (!i) return;
    const isAdmin = current.role === 'admin';
    const isDeptStaff = current.role === 'staff' && i.department === current.department;
    const canManage = isAdmin || isDeptStaff;
    const allowedStatuses = isAdmin ? statuses : staffStatuses.includes(i.status) ? staffStatuses : [i.status, ...staffStatuses];

    const comments = i.comments
      .map(c => {
        const u = db.users.find(x => x.id === c.by);
        return `<div class="comment"><b>${esc(u?.name || 'User')} · ${new Date(c.at).toLocaleString()}</b><p>${esc(c.text)}</p></div>`;
      })
      .join('');

    const timeline = buildHistory(i)
      .map(h => {
        const actor = db.users.find(x => x.id === h.actorId);
        return `<div class="timeline-item"><b>${esc(h.status)}</b> · ${esc(actor?.name || 'System')} · <span class="muted">${new Date(h.at).toLocaleString()}</span>${h.note ? `<div class="muted">${esc(h.note)}</div>` : ''}</div>`;
      })
      .join('');

    $('modal-root').innerHTML = `
      <div class="modal-back">
        <section class="panel modal">
          <div class="headrow">
            <div><div class="eyebrow">${esc(i.id)}</div><h2>${esc(i.title)}</h2></div>
            <button class="btn secondary small" id="close-modal">Close</button>
          </div>
          <p class="muted">${esc(i.description)}</p>
          <p class="tiny">Category: ${esc(i.category)} · Location: ${esc(i.location)} · Department: ${esc(i.department || 'Unassigned')}${i.evidenceName ? ` · Evidence: ${esc(i.evidenceName)}` : ''}</p>
          <p><span class="pill ${statusClass(i.status)}">${esc(i.status)}</span> <span class="tiny muted">${esc(progressLabel(i))}</span></p>
          ${progressTrackHtml(i)}
          <div id="modal-notice"></div>
          ${canManage ? `
            <div class="form-grid">
              ${isAdmin
                ? `<div class="field"><label>Department assignment</label><select id="assign"><option value="">Unassigned</option>${departments.map(d => `<option value="${esc(d)}" ${d === i.department ? 'selected' : ''}>${esc(d)}</option>`).join('')}</select></div>`
                : `<div class="field"><label>Assigned department</label><input value="${esc(i.department)}" disabled></div>`}
              <div class="field"><label>Update status</label><select id="status">${allowedStatuses.map(s => `<option value="${esc(s)}" ${s === i.status ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select></div>
              <div class="field"><label>Resolution / progress note</label><textarea id="staff-note" placeholder="Describe the action taken or next step"></textarea></div>
              <button class="btn" id="save-update">Save update</button>
            </div>` : ''}
          <div class="headrow" style="margin-top:20px;align-items:center">
            <h3 style="margin:0">Status history</h3>
            <select id="history-sort" style="padding:6px 10px;border:1px solid #d8dfeb;border-radius:8px;font:inherit;font-size:12px;background:#fff">
              <option value="oldest" ${historySort === 'oldest' ? 'selected' : ''}>Oldest first</option>
              <option value="newest" ${historySort === 'newest' ? 'selected' : ''}>Newest first</option>
            </select>
          </div>
          <div class="timeline">${timeline}</div>
          <h3 style="margin-top:18px">Discussion (${i.comments.length})</h3>
          ${comments || '<p class="muted tiny">No comments yet.</p>'}
          <form id="comment-form" class="form-grid">
            <div class="field"><label>Add a comment</label><textarea name="comment" required maxlength="500"></textarea></div>
            <button class="btn secondary">Post comment</button>
          </form>
        </section>
      </div>`;

    $('close-modal').onclick = () => ($('modal-root').innerHTML = '');
    if ($('history-sort')) {
      $('history-sort').onchange = () => {
        historySort = $('history-sort').value;
        detail(id);
      };
    }
    $('comment-form').onsubmit = e => {
      e.preventDefault();
      const text = String(new FormData(e.target).get('comment') || '').trim();
      if (!text) return;
      const now = new Date().toISOString();
      i.comments.push({by: current.id, text, at: now});
      if (i.createdBy && i.createdBy !== current.id) {
        pushNotification({
          userId: i.createdBy,
          issueId: i.id,
          title: `New comment on ${i.id}`,
          message: text,
          status: i.status,
          at: now
        });
      }
      if (i.assignedTo && i.assignedTo !== current.id && i.assignedTo !== i.createdBy) {
        pushNotification({
          userId: i.assignedTo,
          issueId: i.id,
          title: `New comment on ${i.id}`,
          message: text,
          status: i.status,
          at: now
        });
      }
      save();
      render();
      detail(id);
    };

    if (canManage) {
      $('save-update').onclick = () => {
        const nextDepartment = isAdmin ? $('assign').value.trim() : i.department;
        const nextStatus = $('status').value;
        const note = $('staff-note').value.trim();

        if (['Assigned', 'In Progress', 'Resolved'].includes(nextStatus) && !nextDepartment) {
          $('modal-notice').innerHTML = '<div class="notice error">Choose a department before setting this status.</div>';
          return;
        }
        const now = new Date().toISOString();
        const prevStatus = i.status;
        const prevDepartment = i.department;
        i.department = nextDepartment;
        i.status = nextStatus;
        i.history = Array.isArray(i.history) ? i.history : [];
        i.history.push({
          status: nextStatus,
          actorId: current.id,
          note: note || (nextDepartment ? `Status set to ${nextStatus} (${nextDepartment})` : `Status set to ${nextStatus}`),
          at: now
        });
        if (note) i.comments.push({by: current.id, text: 'Progress update: ' + note, at: now});
        i.assignedTo = db.users.find(u => u.role === 'staff' && u.department === i.department)?.id || null;
        if (prevStatus !== nextStatus || prevDepartment !== nextDepartment || Boolean(note)) {
          if (i.createdBy && i.createdBy !== current.id) {
            pushNotification({
              userId: i.createdBy,
              issueId: i.id,
              title: `${i.id} status updated to ${nextStatus}`,
              message: note || `${i.title} is now ${nextStatus}${nextDepartment ? ` (${nextDepartment})` : ''}.`,
              status: nextStatus,
              at: now
            });
          }
          if (i.assignedTo && i.assignedTo !== current.id && i.assignedTo !== i.createdBy) {
            pushNotification({
              userId: i.assignedTo,
              issueId: i.id,
              title: `${i.id} assigned (${nextStatus})`,
              message: note || `${i.title} assigned to ${nextDepartment}.`,
              status: nextStatus,
              at: now
            });
          }
        }
        save();
        notice = `<div class="notice success">Updated ${esc(i.id)} to ${esc(nextStatus)}.</div>`;
        render();
        detail(id);
      };
    }
  }

  function wireCards() {
    document.querySelectorAll('[data-view]').forEach(b => (b.onclick = () => detail(b.dataset.view)));
    document.querySelectorAll('[data-support]').forEach(b => {
      b.onclick = () => {
        const i = db.issues.find(x => x.id === b.dataset.support);
        if (i && !i.supports.includes(current.id)) i.supports.push(current.id);
        save();
        render();
      };
    });
  }

  function usersPage() {
    return `
      <section class="panel">
        <h2>Manage users</h2>
        <p class="muted tiny">Demonstration account management. Role changes affect this browser only.</p>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Current role</th><th>Department</th><th>Change role</th></tr></thead>
            <tbody>
              ${db.users
                .map(
                  u => `<tr>
                    <td>${esc(u.name)}</td>
                    <td>${esc(u.email)}</td>
                    <td>${roleName(u.role)}</td>
                    <td>${esc(u.department || '—')}</td>
                    <td><select data-role="${esc(u.id)}">
                      <option value="student" ${u.role === 'student' ? 'selected' : ''}>Student</option>
                      <option value="staff" ${u.role === 'staff' ? 'selected' : ''}>Department Staff</option>
                      <option value="admin" ${u.role === 'admin' ? 'selected' : ''}>Administrator</option>
                    </select></td>
                  </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </section>`;
  }

  function community() {
    const items = db.issues.filter(i => i.status !== 'Rejected');
    return `
      <section class="panel">
        <h2>Campus community issue board</h2>
        <p class="muted">Browse campus issues and support reports to show community interest.</p>
        <div class="list">${items.length ? items.slice().reverse().map(i => issueCard(i)).join('') : '<div class="empty">No public reports yet.</div>'}</div>
      </section>`;
  }

  function notificationsPage() {
    const all = userNotifications();
    const unread = all.filter(n => !n.read).length;
    const filtered = all.filter(n => (notifFilter === 'Unread' ? !n.read : notifFilter === 'Read' ? n.read : true));
    return `
      <section class="panel">
        <div class="headrow">
          <div>
            <h2>Notifications</h2>
            <div class="tiny muted">${unread} unread · ${all.length} total</div>
          </div>
          <div class="filter-bar">
            <select id="notif-filter">
              <option value="All" ${notifFilter === 'All' ? 'selected' : ''}>All notifications</option>
              <option value="Unread" ${notifFilter === 'Unread' ? 'selected' : ''}>Unread</option>
              <option value="Read" ${notifFilter === 'Read' ? 'selected' : ''}>Read</option>
            </select>
            <button type="button" class="btn secondary small" id="notif-mark-all" ${unread ? '' : 'disabled'}>Mark all read</button>
            <button type="button" class="btn danger small" id="notif-clear-all" ${all.length ? '' : 'disabled'}>Clear history</button>
          </div>
        </div>
        <div class="list" style="margin-top:15px">
          ${filtered.length
            ? filtered
                .map(
                  n => `<article class="notif-item ${n.read ? '' : 'unread'}">
                    <div>
                      <div class="actions" style="margin-bottom:4px">
                        <b>${esc(n.title)}</b>
                        ${n.status ? `<span class="pill ${statusClass(n.status)}">${esc(n.status)}</span>` : ''}
                        ${n.read ? '' : '<span class="pill">Unread</span>'}
                      </div>
                      <div class="muted tiny">${esc(n.message)}</div>
                      <div class="tiny muted" style="margin-top:4px">${new Date(n.at).toLocaleString()}</div>
                    </div>
                    <div class="actions">
                      ${n.issueId ? `<button class="btn secondary small" data-notif-view="${esc(n.id)}">View issue</button>` : ''}
                      <button class="btn secondary small" data-notif-toggle="${esc(n.id)}">${n.read ? 'Mark unread' : 'Mark read'}</button>
                      <button class="btn danger small" data-notif-delete="${esc(n.id)}">Remove</button>
                    </div>
                  </article>`
                )
                .join('')
            : '<div class="empty">No notifications to show.</div>'}
        </div>
      </section>`;
  }

  function render() {
    db = read() || seed();
    ensureNotifications();
    authTop();
    if (!current) {
      renderAuth();
      return;
    }

    const unreadCount = userNotifications().filter(n => !n.read).length;
    const notifLabel = unreadCount ? `Notifications (${unreadCount})` : 'Notifications';
    const tabs =
      current.role === 'student'
        ? [['dashboard', 'Dashboard'], ['reports', 'My reports'], ['community', 'Community board'], ['notifications', notifLabel], ['new', 'Report issue']]
        : current.role === 'staff'
          ? [['dashboard', 'Dashboard'], ['reports', 'Department issues'], ['notifications', notifLabel]]
          : [['dashboard', 'Dashboard'], ['reports', 'All reports'], ['users', 'Manage users'], ['community', 'Community board'], ['notifications', notifLabel]];

    $('app').innerHTML = `
      <div class="headrow">
        <div><div class="eyebrow">CivicLens · DBU</div><h1>${roleName(current.role)} Portal</h1></div>
        <span class="pill">${esc(current.department || 'Campus')}</span>
      </div>
      <nav class="nav">${tabs.map(([k, v]) => `<button data-tab="${k}" class="${tab === k ? 'active' : ''}">${v}</button>`).join('')}</nav>
      ${consumeNotice()}
      <div id="content">
        ${tab === 'new' && current.role === 'student'
          ? reportForm()
          : tab === 'reports'
            ? allIssues()
            : tab === 'users' && current.role === 'admin'
              ? usersPage()
              : tab === 'community'
                ? community()
                : tab === 'notifications'
                  ? notificationsPage()
                  : dashboard()}
      </div>
      <div id="modal-root"></div>`;

    document.querySelectorAll('[data-tab]').forEach(b => (b.onclick = () => {
      tab = b.dataset.tab;
      render();
    }));

    if ($('new-issue')) $('new-issue').onclick = () => {
      tab = 'new';
      render();
    };
    if ($('back')) $('back').onclick = () => {
      tab = 'dashboard';
      render();
    };

    if ($('issue-form')) {
      $('issue-form').onsubmit = e => {
        e.preventDefault();
        const f = new FormData(e.target);
        const title = String(f.get('title') || '').trim();
        const location = String(f.get('location') || '').trim();
        const description = String(f.get('description') || '').trim();
        if (!title || !location || description.length < 10) {
          $('issue-form-error').innerHTML = '<div class="notice error">Provide a title, location, and a description of at least 10 characters.</div>';
          return;
        }
        const file = e.target.elements.evidence.files[0];
        const createdAt = new Date().toISOString();
        const newId = 'CL-' + (1002 + db.issues.length);
        db.issues.push({
          id: newId,
          title,
          category: f.get('category'),
          location,
          description,
          department: '',
          status: 'Submitted',
          priority: 'Normal',
          createdBy: current.id,
          createdAt,
          assignedTo: null,
          history: [{status: 'Submitted', actorId: current.id, note: 'Issue submitted', at: createdAt}],
          comments: [],
          supports: [],
          evidenceName: file?.name || ''
        });
        db.users
          .filter(u => u.role === 'admin' && u.id !== current.id)
          .forEach(admin => {
            pushNotification({
              userId: admin.id,
              issueId: newId,
              title: `New report ${newId} submitted`,
              message: `${title} (${f.get('category')} · ${location})`,
              status: 'Submitted',
              at: createdAt
            });
          });
        save();
        tab = 'reports';
        flash(`Report ${newId} submitted.`);
      };
    }

    if ($('search')) {
      $('search').oninput = renderList;
      $('filter-status').onchange = renderList;
      $('filter-category').onchange = renderList;
      $('clear-filters').onclick = () => {
        $('search').value = '';
        $('filter-status').value = 'All';
        $('filter-category').value = 'All';
        renderList();
      };
      renderList();
    }

    if (tab === 'users') {
      document.querySelectorAll('[data-role]').forEach(s => {
        s.onchange = () => {
          const u = db.users.find(x => x.id === s.dataset.role);
          if (!u) return;
          const adminCount = db.users.filter(x => x.role === 'admin').length;
          if (u.role === 'admin' && s.value !== 'admin' && adminCount <= 1) {
            s.value = 'admin';
            flash('At least one administrator account must remain active.', 'error');
            return;
          }
          u.role = s.value;
          save();
          flash(`Updated ${u.name}'s role to ${roleName(u.role)}.`);
        };
      });
    }

    if (tab === 'notifications') {
      if ($('notif-filter')) {
        $('notif-filter').onchange = () => {
          notifFilter = $('notif-filter').value;
          render();
        };
      }
      if ($('notif-mark-all')) {
        $('notif-mark-all').onclick = () => {
          ensureNotifications().forEach(n => {
            if (n.userId === current.id) n.read = true;
          });
          save();
          flash('All notifications marked as read.');
        };
      }
      if ($('notif-clear-all')) {
        $('notif-clear-all').onclick = () => {
          db.notifications = ensureNotifications().filter(n => n.userId !== current.id);
          save();
          flash('Notification history cleared.');
        };
      }
      document.querySelectorAll('[data-notif-view]').forEach(b => {
        b.onclick = () => {
          const n = ensureNotifications().find(x => x.id === b.dataset.notifView && x.userId === current.id);
          if (!n) return;
          n.read = true;
          save();
          render();
          detail(n.issueId);
        };
      });
      document.querySelectorAll('[data-notif-toggle]').forEach(b => {
        b.onclick = () => {
          const n = ensureNotifications().find(x => x.id === b.dataset.notifToggle && x.userId === current.id);
          if (!n) return;
          n.read = !n.read;
          save();
          render();
        };
      });
      document.querySelectorAll('[data-notif-delete]').forEach(b => {
        b.onclick = () => {
          db.notifications = ensureNotifications().filter(x => !(x.id === b.dataset.notifDelete && x.userId === current.id));
          save();
          render();
        };
      });
    }

    wireCards();
  }

  render();
})();

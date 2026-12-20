/* CivicLens academic demo. Data is stored in this browser's LocalStorage only. */
(() => {
'use strict';
const DB='civiclens_complete_v2';
const departments=['IT Support','Facilities & Maintenance','Water and Sanitation','Student Affairs','Campus Security','Library Services'];
const statuses=['Submitted','Under Review','Assigned','In Progress','Resolved','Rejected'];
const categories=['Classroom Equipment','Furniture','Water','Electricity','Internet','Dormitory','Cleanliness','Roads & Walkways','Other'];
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const read=()=>{try{return JSON.parse(localStorage.getItem(DB))||null}catch{return null}};
const write=d=>localStorage.setItem(DB,JSON.stringify(d));
function seed(){
 let d=read(); if(d) return d;
 d={users:[
 {id:'u-admin',name:'CivicLens Administrator',email:'admin@civiclens.demo',password:'AdminDemo@123',role:'admin',department:'Administration'},
 {id:'u-student',name:'Demo Student',email:'student@civiclens.demo',password:'StudentDemo@123',role:'student',department:'Computer Science',studentId:'DBU/2026/001'},
 {id:'u-staff',name:'Demo Department Staff',email:'staff@civiclens.demo',password:'StaffDemo@123',role:'staff',department:'IT Support'}
 ],issues:[
 {id:'CL-1001',title:'Wi-Fi connection unavailable in Block B',category:'Internet',location:'Computing Block B',description:'Students are unable to connect to the campus Wi-Fi in the second-floor study area.',department:'IT Support',status:'In Progress',priority:'Normal',createdBy:'u-student',createdAt:new Date().toISOString(),assignedTo:'u-staff',comments:[{by:'u-staff',text:'Network team is checking the access point.',at:new Date().toISOString()}],supports:['u-student'],evidenceName:''}
 ],notifications:[]};write(d);return d;
}
let db=seed(), current=null, tab='dashboard', notice='';
function save(){write(db)}
function roleName(r){return r==='admin'?'Administrator':r==='staff'?'Department Staff':'Student'}
function statusClass(s){return s.replaceAll(' ','')}
function flash(msg,type='success'){notice=`<div class="notice ${type}">${esc(msg)}</div>`;render()}
function authTop(){ $('top-actions').innerHTML=current?`<div class="actions"><span class="tiny muted">${esc(current.name)} · ${roleName(current.role)}</span><button class="btn secondary small" id="logout">Sign out</button></div>`:'';let b=$('logout');if(b)b.onclick=()=>{current=null;tab='dashboard';render()};}
function renderAuth(){
 $('app').innerHTML=`<div class="auth-wrap"><section class="intro"><div><div class="eyebrow">Debre Berhan University</div><h1>See the issue.<br>Report the problem.<br>Track the change.</h1><p>CivicLens helps the campus community report issues, follow progress and coordinate resolutions across university departments.</p></div><div class="tiny">A shared campus issue reporting and tracking demonstration.</div></section><section class="panel"><div class="headrow"><div><div class="eyebrow">Welcome back</div><h2>Sign in to CivicLens</h2></div></div>${notice}<form id="login" class="form-grid"><div class="field"><label>Email address</label><input name="email" type="email" required placeholder="you@dbu.edu.et"></div><div class="field"><label>Password</label><input name="password" type="password" required></div><button class="btn">Sign in</button></form><div class="demo"><b>Ready-to-use demo accounts</b><br>Admin: <code>admin@civiclens.demo</code> / <code>AdminDemo@123</code><br>Student: <code>student@civiclens.demo</code> / <code>StudentDemo@123</code><br>Staff: <code>staff@civiclens.demo</code> / <code>StaffDemo@123</code></div><hr style="border:0;border-top:1px solid var(--line);margin:22px 0"><h3>Create a student account</h3><form id="register" class="form-grid"><div class="field"><label>Full name</label><input name="name" required></div><div class="field"><label>University email</label><input name="email" type="email" required></div><div class="field"><label>Student ID</label><input name="studentId" required></div><div class="field"><label>Department</label><select name="department">${['Computer Science','Information Technology','Software Engineering','Information Systems','Data Science'].map(x=>`<option>${x}</option>`).join('')}</select></div><div class="field"><label>Password (at least 8 characters)</label><input name="password" type="password" minlength="8" required></div><button class="btn secondary">Register as student</button></form><p class="file-note">Registration creates a student account. Administrator and staff demo accounts are provided above.</p></section></div>`;
 $('login').onsubmit=e=>{e.preventDefault();let f=new FormData(e.target),u=db.users.find(x=>x.email.toLowerCase()===String(f.get('email')).toLowerCase()&&x.password===f.get('password'));if(!u){notice='<div class="notice error">Email or password is incorrect. Try one of the demo accounts above or register first.</div>';renderAuth();return}current=u;notice='';tab='dashboard';render()};
 $('register').onsubmit = e => {
  e.preventDefault();

  const f = new FormData(e.target);
  const name = String(f.get('name') || '').trim();
  const email = String(f.get('email') || '').trim().toLowerCase();
  const studentId = String(f.get('studentId') || '').trim();
  const password = String(f.get('password') || '');
  const department = String(f.get('department') || '');

  if (!name || !email || !studentId || !password.trim()) {
   notice = '<div class="notice error">Please complete all required fields.</div>';
   renderAuth();
   return;
  }

  if (password.length < 8) {
   notice = '<div class="notice error">Password must contain at least 8 characters.</div>';
   renderAuth();
   return;
  }

  if (db.users.some(u => String(u.email || '').toLowerCase() === email)) {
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
   department,
   studentId
  };

  db.users.push(u);
  save();
  current = u;
  notice = '';
  tab = 'dashboard';
  render();
 };
}
function issueCard(i,admin=false){
 const creator=db.users.find(u=>u.id===i.createdBy);
 return `<article class="issue"><div class="issue-top"><div><b>${esc(i.title)}</b><div class="tiny muted">${esc(i.id)} · ${esc(i.category)} · ${esc(i.location)}</div></div><span class="pill ${statusClass(i.status)}">${esc(i.status)}</span></div><p>${esc(i.description)}</p><div class="tiny muted">Reported by ${esc(creator?.name||'Unknown')} · ${new Date(i.createdAt).toLocaleString()} · ${esc(i.department||'Unassigned')}</div><div class="actions" style="margin-top:10px"><button class="btn secondary small" data-view="${i.id}">Details / comments</button>${i.supports.includes(current.id)?'<span class="tiny muted">You supported this</span>':`<button class="btn secondary small" data-support="${i.id}">Support (${i.supports.length})</button>`}</div></article>`;
}
function dashboard(){
 let mine=db.issues.filter(i=>i.createdBy===current.id),assigned=db.issues.filter(i=>current.role==='staff'&&i.department===current.department),all=db.issues;
 let list=current.role==='student'?mine:current.role==='staff'?assigned:all;
 return `<div class="headrow"><div><div class="eyebrow">${roleName(current.role)} workspace</div><h1>Welcome, ${esc(current.name.split(' ')[0])}</h1><div class="muted">Here is the current campus issue activity.</div></div>${current.role==='student'?'<button class="btn" id="new-issue">+ Report an issue</button>':''}</div><div class="stats"><div class="stat"><span>${current.role==='student'?'My reports':'Total reports'}</span><strong>${list.length}</strong></div><div class="stat"><span>Submitted</span><strong>${list.filter(i=>i.status==='Submitted').length}</strong></div><div class="stat"><span>In progress</span><strong>${list.filter(i=>i.status==='In Progress').length}</strong></div><div class="stat"><span>Resolved</span><strong>${list.filter(i=>i.status==='Resolved').length}</strong></div></div><div class="layout"><section class="panel"><h2>${current.role==='student'?'My recent reports':current.role==='staff'?'Issues assigned to my department':'All campus reports'}</h2><div class="list">${list.length?list.slice().reverse().map(i=>issueCard(i)).join(''):'<div class="empty">No reports to show yet.</div>'}</div></section><aside class="panel"><h2>How CivicLens works</h2><p class="muted">Students submit campus issues. Administrators review and route them to the appropriate department. Department staff update progress and record the resolution.</p><h3>Issue statuses</h3>${statuses.map(s=>`<p><span class="pill ${statusClass(s)}">${s}</span></p>`).join('')}</aside></div>`;
}
function reportForm(){
 return `<section class="panel" style="max-width:760px"><button class="btn ghost" id="back">← Back</button><h2>Report a campus issue</h2><form id="issue-form" class="form-grid"><div class="field"><label>Issue title</label><input name="title" maxlength="100" required></div><div class="field"><label>Category</label><select name="category">${categories.map(x=>`<option>${x}</option>`).join('')}</select></div><div class="field"><label>Campus location</label><input name="location" required placeholder="Building, block or area"></div><div class="field"><label>Description</label><textarea name="description" required minlength="10"></textarea></div><div class="field"><label>Evidence image (optional)</label><input type="file" name="evidence" accept="image/*"><span class="file-note">The prototype stores the selected filename only; it does not upload files to a server.</span></div><button class="btn">Submit report</button></form></section>`;
}
function allIssues(){
 return `<section class="panel"><div class="headrow"><h2>${current.role==='student'?'My reports':'Issue management'}</h2><input id="search" placeholder="Search title, category, location…" style="max-width:280px;padding:10px;border:1px solid var(--line);border-radius:8px"></div><div id="issue-list" class="list" style="margin-top:15px"></div></section>`;
}
function renderList(){
 const q=($('search')?.value||'').toLowerCase();let items=db.issues.filter(i=>(current.role!=='student'||i.createdBy===current.id)&&(current.role!=='staff'||i.department===current.department)).filter(i=>[i.title,i.category,i.location,i.status,i.department].join(' ').toLowerCase().includes(q));
 $('issue-list').innerHTML=items.length?items.slice().reverse().map(i=>issueCard(i)).join(''):'<div class="empty">No matching reports.</div>';wireCards();
}
function detail(id){
 let i=db.issues.find(x=>x.id===id);if(!i)return;let canManage=current.role==='admin'||(current.role==='staff'&&i.department===current.department);
 let comments=i.comments.map(c=>{let u=db.users.find(x=>x.id===c.by);return `<div class="comment"><b>${esc(u?.name||'User')} · ${new Date(c.at).toLocaleString()}</b><p>${esc(c.text)}</p></div>`}).join('');
 $('modal-root').innerHTML=`<div class="modal-back"><section class="panel modal"><div class="headrow"><div><div class="eyebrow">${esc(i.id)}</div><h2>${esc(i.title)}</h2></div><button class="btn secondary small" id="close-modal">Close</button></div><p class="muted">${esc(i.description)}</p><p class="tiny">Category: ${esc(i.category)} · Location: ${esc(i.location)} · Department: ${esc(i.department||'Unassigned')}</p><p><span class="pill ${statusClass(i.status)}">${esc(i.status)}</span></p>${canManage?`<div class="form-grid"><div class="field"><label>Department assignment</label><select id="assign">${departments.map(d=>`<option ${d===i.department?'selected':''}>${d}</option>`).join('')}</select></div><div class="field"><label>Update status</label><select id="status">${statuses.map(s=>`<option ${s===i.status?'selected':''}>${s}</option>`).join('')}</select></div><div class="field"><label>Resolution / progress note</label><textarea id="staff-note" placeholder="Describe the action taken or next step"></textarea></div><button class="btn" id="save-update">Save update</button></div>`:''}<h3 style="margin-top:22px">Discussion (${i.comments.length})</h3>${comments||'<p class="muted tiny">No comments yet.</p>'}<form id="comment-form" class="form-grid"><div class="field"><label>Add a comment</label><textarea name="comment" required maxlength="500"></textarea></div><button class="btn secondary">Post comment</button></form></section></div>`;
 $('close-modal').onclick=()=>$('modal-root').innerHTML='';
 $('comment-form').onsubmit=e=>{e.preventDefault();i.comments.push({by:current.id,text:new FormData(e.target).get('comment'),at:new Date().toISOString()});save();detail(id);};
 if (canManage) {
  $('save-update').onclick = () => {
   i.department = $('assign').value;
   i.status = $('status').value;

   const note = $('staff-note').value.trim();

   if (note) {
    i.comments.push({
     by: current.id,
     text: 'Progress update: ' + note,
     at: new Date().toISOString()
    });
   }

   i.assignedTo =
    db.users.find(u => u.role === 'staff' && u.department === i.department)?.id || null;

   save();

   // Rebuild the details modal without calling render(), which would close it.
   detail(id);
  };
 }
}
function wireCards(){
 document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>detail(b.dataset.view));
 document.querySelectorAll('[data-support]').forEach(b=>b.onclick=()=>{let i=db.issues.find(x=>x.id===b.dataset.support);if(!i.supports.includes(current.id))i.supports.push(current.id);save();render()});
}
function usersPage(){
 return `<section class="panel"><h2>Manage users</h2><p class="muted tiny">Demonstration account management. Role changes affect this browser only.</p><div class="table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Current role</th><th>Department</th><th>Change role</th></tr></thead><tbody>${db.users.map(u=>`<tr><td>${esc(u.name)}</td><td>${esc(u.email)}</td><td>${roleName(u.role)}</td><td>${esc(u.department||'—')}</td><td><select data-role="${u.id}" ${u.id === current.id ? 'disabled title="You cannot change your own role"' : ''}><option value="student" ${u.role==='student'?'selected':''}>Student</option><option value="staff" ${u.role==='staff'?'selected':''}>Department Staff</option><option value="admin" ${u.role==='admin'?'selected':''}>Administrator</option></select></td></tr>`).join('')}</tbody></table></div></section>`;
}
function community(){
 let items=db.issues.filter(i=>i.status!=='Rejected');return `<section class="panel"><h2>Campus community issue board</h2><p class="muted">Browse campus issues and support reports to show community interest.</p><div class="list">${items.length?items.slice().reverse().map(i=>issueCard(i)).join(''):'<div class="empty">No public reports yet.</div>'}</div></section>`;
}
function render(){
 db=read()||seed();authTop();if(!current){renderAuth();return}
 let tabs=current.role==='student'?[['dashboard','Dashboard'],['reports','My reports'],['community','Community board'],['new','Report issue']]:current.role==='staff'?[['dashboard','Dashboard'],['reports','Department issues']]:[['dashboard','Dashboard'],['reports','All reports'],['users','Manage users'],['community','Community board']];
 $('app').innerHTML=`<div class="headrow"><div><div class="eyebrow">CivicLens · DBU</div><h1>${roleName(current.role)} Portal</h1></div><span class="pill">${esc(current.department||'Campus')}</span></div><nav class="nav">${tabs.map(([k,v])=>`<button data-tab="${k}" class="${tab===k?'active':''}">${v}</button>`).join('')}</nav><div id="content">${tab==='new'&&current.role==='student'?reportForm():tab==='reports'?allIssues():tab==='users'&&current.role==='admin'?usersPage():tab==='community'?community():dashboard()}</div><div id="modal-root"></div>`;
 document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;render()});
 if($('new-issue'))$('new-issue').onclick=()=>{tab='new';render()};
 if($('back'))$('back').onclick=()=>{tab='dashboard';render()};
 if ($('issue-form')) {
  $('issue-form').onsubmit = e => {
   e.preventDefault();

   const f = new FormData(e.target);
   const title = String(f.get('title') || '').trim();
   const category = String(f.get('category') || '');
   const location = String(f.get('location') || '').trim();
   const description = String(f.get('description') || '').trim();
   const file = e.target.elements.evidence?.files?.[0];

   if (!title || !category || !location || !description) {
    alert('Please complete all required fields.');
    return;
   }

   if (title.length < 3) {
    alert('Issue title must contain at least 3 characters.');
    return;
   }

   if (description.length < 10) {
    alert('Description must contain at least 10 characters.');
    return;
   }

   if (!categories.includes(category)) {
    alert('Please select a valid issue category.');
    return;
   }

   const highestExistingId = db.issues.reduce((highest, issue) => {
    const number = Number(String(issue.id || '').replace(/^CL-/, ''));
    return Number.isFinite(number) ? Math.max(highest, number) : highest;
   }, 1000);

   db.issues.push({
    id: 'CL-' + (highestExistingId + 1),
    title,
    category,
    location,
    description,
    department: '',
    status: 'Submitted',
    priority: 'Normal',
    createdBy: current.id,
    createdAt: new Date().toISOString(),
    assignedTo: null,
    comments: [],
    supports: [],
    evidenceName: file?.name || ''
   });

   save();
   tab = 'reports';
   render();
  };
 }
 if($('search')){$('search').oninput=renderList;renderList()}
 if (tab === 'users') {
  document.querySelectorAll('[data-role]').forEach(select => {
   select.onchange = () => {
    // Keep the current administrator from changing their own role.
    if (select.dataset.role === current.id) {
     select.value = current.role;
     return;
    }

    const allowedRoles = ['student', 'staff', 'admin'];
    const user = db.users.find(u => u.id === select.dataset.role);

    if (user && allowedRoles.includes(select.value)) {
     user.role = select.value;
     save();
     render();
    }
   };
  });
 }
 wireCards();
}
render();
})();
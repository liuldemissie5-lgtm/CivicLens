/* CivicLens academic prototype. LocalStorage is not secure authentication or shared persistence. */
(() => {
  "use strict";
  const KEY = "civiclens_demo_v2";
  const SESSION = "civiclens_session_v2";
  const $ = (id) => document.getElementById(id);
  const initial = {
    users: [
      {id:"u-student",name:"Demo Student",email:"student@dbu.edu.et",password:"Student123!",role:"STUDENT",studentId:"DBU/2023/001",department:"Software Engineering",approved:true},
      {id:"u-admin",name:"Demo Administrator",email:"admin@dbu.edu.et",password:"Admin123!",role:"ADMIN",approved:true},
      {id:"u-staff",name:"Demo Department Staff",email:"staff@dbu.edu.et",password:"Staff123!",role:"STAFF",department:"Software Engineering",approved:true}
    ],
    departments:["Computer Science","Information Technology","Software Engineering","Information Systems","Data Science"],
    issues:[
      {id:"CIV-DEMO-001",title:"Broken classroom projector",category:"Classroom equipment",location:"Block B, Room 204",description:"The projector is not working during lectures.",department:"Software Engineering",status:"In Progress",reporter:"Demo Student",reporterId:"u-student",created:new Date().toISOString(),supports:2,comments:[],resolution:"Technician assigned."},
      {id:"CIV-DEMO-002",title:"Water supply interruption",category:"Water",location:"Student cafeteria",description:"Water is unavailable at the cafeteria wash area.",department:"",status:"Submitted",reporter:"Demo Student",reporterId:"u-student",created:new Date().toISOString(),supports:1,comments:[],resolution:""}
    ]
  };
  function load(){try{return JSON.parse(localStorage.getItem(KEY))||structuredClone(initial)}catch{return structuredClone(initial)}}
  let db=load(), user=null, activeTab="";
  function save(){localStorage.setItem(KEY,JSON.stringify(db))}
  function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
  function notice(msg,type="success"){const n=$("notice");n.textContent=msg;n.className=`alert alert-${type}`;n.classList.remove("d-none");window.scrollTo({top:0,behavior:"smooth"})}
  function statusBadge(s){const map={"Submitted":"secondary","Under Review":"info","Assigned":"primary","In Progress":"warning","Resolved":"success","Rejected":"danger"};return `<span class="badge text-bg-${map[s]||"secondary"} status">${esc(s)}</span>`}
  function authTab(which){document.querySelectorAll("[data-auth]").forEach(b=>b.classList.toggle("active",b.dataset.auth===which));$("signin-form").classList.toggle("d-none",which!=="signin");$("register-form").classList.toggle("d-none",which!=="register")}
  document.querySelectorAll("[data-auth]").forEach(b=>b.addEventListener("click",()=>authTab(b.dataset.auth)));
  $("register-form").addEventListener("submit",e=>{
    e.preventDefault();
    const name=$("reg-name").value.trim(), studentId=$("reg-student-id").value.trim(), email=$("reg-email").value.trim().toLowerCase(), department=$("reg-department").value, password=$("reg-password").value;
    if(password!==$("reg-confirm").value)return notice("Passwords do not match.","danger");
    if(db.users.some(u=>u.email.toLowerCase()===email||u.studentId===studentId))return notice("An account with this email or student ID already exists.","danger");
    db.users.push({id:crypto.randomUUID(),name,studentId,email,department,password,role:"STUDENT",approved:false});
    save();e.target.reset();authTab("signin");notice("Registration submitted. Your account is pending administrator approval. Demo prototype does not send verification email.","info");
  });
  $("signin-form").addEventListener("submit",e=>{
    e.preventDefault();const email=$("login-email").value.trim().toLowerCase(),password=$("login-password").value;
    const found=db.users.find(u=>u.email.toLowerCase()===email&&u.password===password);
    if(!found)return notice("Email or password is incorrect.","danger");
    if(!found.approved)return notice("Your account is awaiting administrator approval.","warning");
    user=found;sessionStorage.setItem(SESSION,found.id);renderApp();
  });
  $("logout-btn").addEventListener("click",()=>{user=null;sessionStorage.removeItem(SESSION);$("app-view").classList.add("d-none");$("auth-view").classList.remove("d-none");$("logout-btn").classList.add("d-none");$("session-label").textContent="";});
  function tabs(){if(user.role==="STUDENT")return [["overview","Overview"],["report","Submit report"],["mine","My reports"],["community","Community"]];if(user.role==="ADMIN")return [["overview","Overview"],["review","Review & assign"],["users","User approvals"],["departments","Departments"],["community","Community"]];return [["overview","Overview"],["assigned","Assigned issues"],["community","Community"]]}
  function renderApp(){
    $("auth-view").classList.add("d-none");$("app-view").classList.remove("d-none");$("logout-btn").classList.remove("d-none");
    $("session-label").textContent=user.name;$("welcome-title").textContent=`Welcome, ${user.name}`;$("role-badge").textContent=user.role;
    $("role-description").textContent=user.role==="STUDENT"?"Report campus problems and follow their progress.":user.role==="ADMIN"?"Review reports, approve accounts, and coordinate departments.":"Manage issues assigned to your department.";
    $("app-tabs").innerHTML=tabs().map(([id,label])=>`<button class="nav-link ${activeTab===id?"active":""}" data-tab="${id}">${label}</button>`).join("");
    document.querySelectorAll("[data-tab]").forEach(b=>b.addEventListener("click",()=>{activeTab=b.dataset.tab;renderApp()}));
    if(!activeTab||!tabs().some(t=>t[0]===activeTab))activeTab="overview";
    $("app-tabs").innerHTML=tabs().map(([id,label])=>`<button class="nav-link ${activeTab===id?"active":""}" data-tab="${id}">${label}</button>`).join("");
    document.querySelectorAll("[data-tab]").forEach(b=>b.addEventListener("click",()=>{activeTab=b.dataset.tab;renderApp()}));
    const views={overview:overview,report:reportForm,mine:myReports,community:community,review:adminReview,users:userApprovals,departments:departmentManagement,assigned:assignedIssues};
    $("app-content").innerHTML=(views[activeTab]||overview)();
    bindContent();
  }
  function issueRows(items){if(!items.length)return `<p class="text-secondary">No issues found.</p>`;return `<div class="row g-3">${items.map(i=>`<div class="col-md-6"><article class="issue-card p-3 h-100"><div class="d-flex justify-content-between gap-2"><strong>${esc(i.title)}</strong>${statusBadge(i.status)}</div><p class="small text-secondary mt-2 mb-1">${esc(i.id)} · ${esc(i.category)} · ${esc(i.location)}</p><p class="mb-2">${esc(i.description)}</p><div class="small text-secondary">Department: ${esc(i.department||"Not assigned")} · Supports: ${i.supports||0}</div><button class="btn btn-sm btn-outline-primary mt-3" data-detail="${i.id}">View details</button></article></div>`).join("")}</div>`}
  function overview(){const visible=user.role==="STUDENT"?db.issues.filter(i=>i.reporterId===user.id):user.role==="STAFF"?db.issues.filter(i=>i.department===user.department):db.issues;return `<div class="row g-3 mb-4">${[["Total visible issues",visible.length],["Submitted",visible.filter(i=>i.status==="Submitted").length],["In progress",visible.filter(i=>i.status==="In Progress").length],["Resolved",visible.filter(i=>i.status==="Resolved").length]].map(([a,b])=>`<div class="col-6 col-lg-3"><div class="card stat-card p-3"><div class="small text-secondary">${a}</div><div class="h3 mb-0">${b}</div></div></div>`).join("")}</div><h2 class="h5 mb-3">Recent issues</h2>${issueRows(visible.slice().reverse().slice(0,6))}`}
  function reportForm(){return `<div class="card p-4"><h2 class="h5">Report a campus issue</h2><form id="issue-form" class="row g-3"><div class="col-md-6"><label class="form-label">Issue title</label><input id="issue-title" class="form-control" required maxlength="120"></div><div class="col-md-6"><label class="form-label">Category</label><select id="issue-category" class="form-select" required>${["Classroom equipment","Furniture","Water","Electricity","Internet","Dormitory","Cleanliness","Roads and walkways","Other"].map(x=>`<option>${x}</option>`).join("")}</select></div><div class="col-md-6"><label class="form-label">Campus location</label><input id="issue-location" class="form-control" required maxlength="150"></div><div class="col-12"><label class="form-label">Describe the problem</label><textarea id="issue-description" class="form-control" required maxlength="1500"></textarea></div><div class="col-12"><button class="btn btn-primary">Submit issue</button></div></form></div>`}
  function myReports(){return `<h2 class="h5 mb-3">My submitted reports</h2><input id="issue-search" class="form-control mb-3" placeholder="Search title, category, location or status">${issueRows(db.issues.filter(i=>i.reporterId===user.id))}`}
  function community(){return `<h2 class="h5 mb-3">Campus community issues</h2><p class="text-secondary">Support issues and add constructive comments. Do not post private or sensitive information.</p>${issueRows(db.issues.slice().sort((a,b)=>(b.supports||0)-(a.supports||0)))}`}
  function adminReview(){return `<h2 class="h5 mb-3">Review and assign issues</h2>${db.issues.map(i=>`<div class="card p-3 mb-3"><div class="d-flex justify-content-between"><strong>${esc(i.title)}</strong>${statusBadge(i.status)}</div><p class="small text-secondary">${esc(i.id)} · Submitted by ${esc(i.reporter)}</p><div class="row g-2"><div class="col-md-4"><select class="form-select" data-status="${i.id}">${["Submitted","Under Review","Assigned","In Progress","Resolved","Rejected"].map(s=>`<option ${s===i.status?"selected":""}>${s}</option>`).join("")}</select></div><div class="col-md-5"><select class="form-select" data-dept="${i.id}"><option value="">Choose department</option>${db.departments.map(d=>`<option ${d===i.department?"selected":""}>${esc(d)}</option>`).join("")}</select></div><div class="col-md-3"><button class="btn btn-primary w-100" data-save-issue="${i.id}">Save changes</button></div></div></div>`).join("")}`}
  function userApprovals(){const pending=db.users.filter(u=>u.role==="STUDENT"&&!u.approved);return `<h2 class="h5">Student account approvals</h2>${pending.length?pending.map(u=>`<div class="card p-3 mb-2 d-flex flex-row justify-content-between align-items-center"><div><strong>${esc(u.name)}</strong><div class="small text-secondary">${esc(u.email)} · ${esc(u.studentId)} · ${esc(u.department)}</div></div><button class="btn btn-success btn-sm" data-approve="${u.id}">Approve account</button></div>`).join(""):`<p class="text-secondary">No pending student accounts.</p>`}<p class="small text-secondary mt-3">Production authentication and email verification require a secure backend.</p>`}
  function departmentManagement(){return `<h2 class="h5">Department management</h2><form id="dept-form" class="input-group mb-3"><input id="new-dept" class="form-control" placeholder="New department name" required><button class="btn btn-primary">Add department</button></form><ul class="list-group">${db.departments.map(d=>`<li class="list-group-item">${esc(d)}</li>`).join("")}</ul>`}
  function assignedIssues(){const items=db.issues.filter(i=>i.department===user.department);return `<h2 class="h5 mb-3">Issues assigned to ${esc(user.department||"your department")}</h2>${items.map(i=>`<div class="card p-3 mb-3"><strong>${esc(i.title)}</strong><p class="small text-secondary">${esc(i.id)} · ${statusBadge(i.status)}</p><label class="form-label">Update status</label><select class="form-select mb-2" data-staff-status="${i.id}">${["Assigned","In Progress","Resolved"].map(s=>`<option ${s===i.status?"selected":""}>${s}</option>`).join("")}</select><label class="form-label">Resolution / progress note</label><textarea class="form-control mb-2" data-note="${i.id}">${esc(i.resolution||"")}</textarea><button class="btn btn-primary btn-sm" data-staff-save="${i.id}">Save update</button></div>`).join("")||`<p class="text-secondary">No issues assigned to your department.</p>`}`}
  function bindContent(){
    const f=$("issue-form");if(f)f.addEventListener("submit",e=>{e.preventDefault();db.issues.push({id:"CIV-"+Date.now(),title:$("issue-title").value.trim(),category:$("issue-category").value,location:$("issue-location").value.trim(),description:$("issue-description").value.trim(),department:"",status:"Submitted",reporter:user.name,reporterId:user.id,created:new Date().toISOString(),supports:0,comments:[],resolution:""});save();activeTab="mine";notice("Your issue report was submitted.");renderApp()});
    document.querySelectorAll("[data-detail]").forEach(b=>b.addEventListener("click",()=>{const i=db.issues.find(x=>x.id===b.dataset.detail);const comment=prompt("Add a comment (leave blank to cancel):");if(comment&&comment.trim()){i.comments=i.comments||[];i.comments.push({by:user.name,text:comment.trim()});save();notice("Comment added.")}else alert(`${i.title}\nStatus: ${i.status}\n${i.description}\nComments: ${(i.comments||[]).length}`)}));
    document.querySelectorAll("[data-save-issue]").forEach(b=>b.addEventListener("click",()=>{const i=db.issues.find(x=>x.id===b.dataset.saveIssue);i.status=document.querySelector(`[data-status="${i.id}"]`).value;i.department=document.querySelector(`[data-dept="${i.id}"]`).value;save();notice("Issue updated.");renderApp()}));
    document.querySelectorAll("[data-approve]").forEach(b=>b.addEventListener("click",()=>{const u=db.users.find(x=>x.id===b.dataset.approve);u.approved=true;save();notice(`${u.name} approved.`);renderApp()}));
    const df=$("dept-form");if(df)df.addEventListener("submit",e=>{e.preventDefault();const d=$("new-dept").value.trim();if(d&&!db.departments.includes(d)){db.departments.push(d);save();renderApp();notice("Department added.")}});
    document.querySelectorAll("[data-staff-save]").forEach(b=>b.addEventListener("click",()=>{const i=db.issues.find(x=>x.id===b.dataset.staffSave);i.status=document.querySelector(`[data-staff-status="${i.id}"]`).value;i.resolution=document.querySelector(`[data-note="${i.id}"]`).value;save();notice("Progress updated.");renderApp()}));
    const search=$("issue-search");if(search)search.addEventListener("input",()=>{const q=search.value.toLowerCase();const filtered=db.issues.filter(i=>i.reporterId===user.id&&[i.title,i.category,i.location,i.status].join(" ").toLowerCase().includes(q));const old=$("app-content").querySelector(".row");if(old)old.outerHTML=issueRows(filtered)});
  }
  const sid=sessionStorage.getItem(SESSION);if(sid){user=db.users.find(u=>u.id===sid&&u.approved)||null;if(user)renderApp()}
  save();
})();
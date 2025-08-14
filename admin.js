(function(){
  const loginCard = $("#login-card");
  const adminUI = $("#admin-ui");
  const loginBtn = $("#login-btn");
  const email = $("#admin-email");
  const pass = $("#admin-pass");
  const loginStatus = $("#login-status");

  const jobTitle = $("#job-title");
  const jobLocation = $("#job-location");
  const jobType = $("#job-type");
  const jobSalary = $("#job-salary");
  const jobDeadline = $("#job-deadline");
  const jobBenefits = $("#job-benefits");
  const jobSkills = $("#job-skills");
  const addJob = $("#add-job");
  const list = $("#job-list");
  const seedBtn = $("#seed");
  const logoutBtn = $("#logout");

  const filterJob = $("#filter-by-job");
  const filterStatus = $("#filter-by-status");
  const searchApp = $("#search-app");
  const appList = $("#app-list");
  const noApps = $("#no-apps");
  const exportBtn = $("#export");

  const getJobs = () => Store.get("ors_plus_jobs", []);
  const setJobs = (v) => Store.set("ors_plus_jobs", v);
  const getApps = () => Store.get("ors_plus_apps", []);
  const setApps = (v) => Store.set("ors_plus_apps", v);

  function gate(){
    if (isAuthed()){ loginCard.classList.add("hide"); adminUI.classList.remove("hide"); render(); draw(); }
    else { loginCard.classList.remove("hide"); adminUI.classList.add("hide"); }
  }
  gate();

  loginBtn.addEventListener("click", ()=>{
    const ok = login(email.value, pass.value);
    loginStatus.textContent = ok ? "✅ Logged in" : "❌ Invalid password";
    gate();
  });
  logoutBtn.addEventListener("click", ()=>{ logout(); gate(); });

  seedBtn.addEventListener("click", ()=>{ setJobs(defaultJobs()); render(); draw(); });

  function render(){
    // Jobs list
    const jobs = getJobs();
    list.innerHTML = "";
    filterJob.innerHTML = `<option value="">All Jobs</option>`;
    jobs.forEach(j => {
      const opt = document.createElement("option");
      opt.value = j.id; opt.textContent = j.title; filterJob.appendChild(opt);

      const li = document.createElement("li");
      li.className = "item";
      const salary = j.salary ? `₹${j.salary.toLocaleString()}/yr` : "—";
      const skills = (j.skills||[]).map(s=>`<span class="badge">${s}</span>`).join(" ");
      const benefits = (j.benefits||[]).map(b=>`<span class="badge">${b}</span>`).join(" ");
      const closed = j.deadline ? (new Date(j.deadline+"T23:59:59") < new Date()) : false;
      li.innerHTML = `
        <div>
          <h3>${j.title} <span class="muted">· ${j.location} · ${j.type}</span></h3>
          <div class="muted">Salary: ${salary} · Deadline: ${j.deadline || "—"} ${closed?'<span class="badge">Closed</span>':''}</div>
          <div>Skills: ${skills || "—"}</div>
          <div>Benefits: ${benefits || "—"}</div>
        </div>
        <div class="row">
          <button class="btn" data-edit="${j.id}">Edit</button>
          <button class="btn" data-dup="${j.id}">Duplicate</button>
          <button class="btn" data-del="${j.id}" style="border-color: var(--danger); color: var(--danger)">Delete</button>
        </div>
      `;
      list.appendChild(li);
    });

    // Apps list
    const term = searchApp.value.trim().toLowerCase();
    const fid = filterJob.value;
    const fstatus = filterStatus.value;
    const apps = getApps().filter(a => {
      const hay = [a.name,a.email,a.skills?.join(","),a.cover].join(" ").toLowerCase();
      const okTerm = hay.includes(term);
      const okJob = !fid || a.jobId === fid;
      const okStatus = !fstatus || a.status === fstatus;
      return okTerm && okJob && okStatus;
    });

    appList.innerHTML = "";
    apps.forEach(a => {
      const li = document.createElement("li");
      li.className = "item";
      li.innerHTML = `
        <div>
          <h3>${a.name} <span class="status ${a.status}">${a.status}</span></h3>
          <div class="muted">${a.email} · ${a.phone || ""} · Exp: ${a.experience} yrs</div>
          <div>${(a.skills||[]).map(s=>`<span class="badge">${s}</span>`).join("")}</div>
          <p class="muted">${a.cover || ""}</p>
        </div>
        <div class="row">
          <a class="btn" ${a.portfolio ? `href="${a.portfolio}" target="_blank"`:""}>${a.portfolio ? "Profile" : "No Link"}</a>
          <select class="status-dd" data-id="${a.id}">
            ${["Applied","Shortlisted","Interview","Hired","Rejected"].map(s=>`<option ${a.status===s?"selected":""}>${s}</option>`).join("")}
          </select>
          <button class="btn" data-remove="${a.id}" style="border-color: var(--danger); color: var(--danger)">Remove</button>
        </div>
      `;
      appList.appendChild(li);
    });
    noApps.style.display = apps.length ? "none" : "block";
  }

  addJob.addEventListener("click", ()=>{
    const title = jobTitle.value.trim();
    const location = jobLocation.value.trim();
    const type = jobType.value;
    const salary = Number(jobSalary.value || 0);
    const deadline = jobDeadline.value || "";
    const benefits = jobBenefits.value.split(",").map(s=>s.trim()).filter(Boolean);
    const skills = jobSkills.value.split(",").map(s=>s.trim()).filter(Boolean);
    if (!title || !location) return alert("Provide title and location");
    const jobs = getJobs();
    jobs.push({ id: crypto.randomUUID(), title, company:"Your Company", location, type, salary, deadline, benefits, skills, description:`We are hiring a ${title}.` });
    setJobs(jobs);
    jobTitle.value = jobLocation.value = jobSalary.value = jobBenefits.value = jobSkills.value = "";
    jobDeadline.value = "";
    render(); draw();
  });

  list.addEventListener("click",(e)=>{
    const btn = e.target.closest("button");
    if (!btn) return;
    const id = btn.dataset.edit || btn.dataset.del || btn.dataset.dup;
    const jobs = getJobs();
    const idx = jobs.findIndex(j=>j.id===id);
    if (idx < 0) return;
    if (btn.dataset.del){
      if (confirm("Delete job?")) { jobs.splice(idx,1); setJobs(jobs); render(); draw(); }
    } else if (btn.dataset.dup){
      const copy = { ...jobs[idx], id: crypto.randomUUID(), title: jobs[idx].title + " (Copy)" };
      jobs.push(copy); setJobs(jobs); render(); draw();
    } else if (btn.dataset.edit){
      const j = jobs[idx];
      const title = prompt("Title", j.title) ?? j.title;
      const location = prompt("Location", j.location) ?? j.location;
      const type = prompt("Type", j.type) ?? j.type;
      const salary = Number(prompt("Salary (₹/yr)", j.salary) ?? j.salary);
      const deadline = prompt("Deadline (YYYY-MM-DD)", j.deadline||"") ?? j.deadline;
      const skills = prompt("Skills (comma)", (j.skills||[]).join(", ")) ?? (j.skills||[]).join(", ");
      const benefits = prompt("Benefits (comma)", (j.benefits||[]).join(", ")) ?? (j.benefits||[]).join(", ");
      jobs[idx] = { ...j, title, location, type, salary, deadline, skills: String(skills).split(",").map(s=>s.trim()).filter(Boolean), benefits: String(benefits).split(",").map(s=>s.trim()).filter(Boolean) };
      setJobs(jobs); render(); draw();
    }
  });

  [filterJob, filterStatus, searchApp].forEach(el => el.addEventListener("input", render));

  // Status change + remove
  appList.addEventListener("change", (e)=>{
    const dd = e.target.closest("select.status-dd");
    if (!dd) return;
    const id = dd.dataset.id;
    const apps = getApps();
    const idx = apps.findIndex(a=>a.id===id);
    if (idx<0) return;
    apps[idx].status = dd.value;
    setApps(apps);
    render(); draw();
    // Simulate email
    console.log(`Email to ${apps[idx].email}: Your application status is now '${dd.value}'.`);
    alert("Status updated (email simulated in console).");
  });

  appList.addEventListener("click",(e)=>{
    const btn = e.target.closest("button[data-remove]");
    if (!btn) return;
    const id = btn.dataset.remove;
    const apps = getApps().filter(a=>a.id!==id);
    setApps(apps);
    render(); draw();
  });

  exportBtn.addEventListener("click", ()=>{
    const apps = getApps();
    if (!apps.length) return alert("No applications to export.");
    exportCSV([
      ["ID","Name","Email","Phone","Experience","Skills","Portfolio","Cover","JobID","Status","CreatedAt"],
      *apps.map(a=>[a.id,a.name,a.email,a.phone,a.experience,(a.skills||[]).join("; "),a.portfolio||"", (a.cover||"").replace(/\n/g," "), a.jobId||"", a.status||"", a.createdAt])
    ], "applications.csv");
  });

  // Analytics
  let chart;
  function draw(){
    const apps = getApps();
    const stages = ["Applied","Shortlisted","Interview","Hired","Rejected"];
    const counts = stages.map(s => apps.filter(a=>a.status===s).length);
    const ctx = document.getElementById("pipeline");
    if (!ctx) return;
    if (chart) chart.destroy();
    chart = new Chart(ctx, {
      type: "bar",
      data: { labels: stages, datasets: [{ label: "Applicants", data: counts }]},
      options: { responsive:true, plugins:{ legend:{ display:false }}, scales:{ y:{ beginAtZero:true } } }
    });
  }

  // Init
  render(); draw();
})();
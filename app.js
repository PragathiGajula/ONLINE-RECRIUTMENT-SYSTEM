(function(){
  const jobsEl = $("#jobs");
  const empty = $("#empty");
  const q = $("#q");
  const type = $("#type");
  const loc = $("#loc");
  const minSalary = $("#min-salary");
  const onlyOpen = $("#only-open");
  const skill = $("#skill");
  const modal = $("#apply");
  const applyForm = $("#apply-form");
  const closeBtn = $("#close");
  const cancelBtn = $("#cancel");
  const statusEl = $("#apply-status");

  const getJobs = () => Store.get("ors_plus_jobs", []);
  const setJobs = (v) => Store.set("ors_plus_jobs", v);
  const getApps = () => Store.get("ors_plus_apps", []);
  const setApps = (v) => Store.set("ors_plus_apps", v);

  // Populate locations
  const locations = [...new Set(getJobs().map(j=>j.location))].sort();
  locations.forEach(l => { const o = document.createElement("option"); o.value=l; o.textContent=l; loc.appendChild(o); });

  function isOpen(job){
    if (!job.deadline) return true;
    const end = new Date(job.deadline + "T23:59:59");
    return end >= new Date();
  }

  function render(){
    const text = q.value.trim().toLowerCase();
    const jobs = getJobs().filter(j=>{
      const hay = [j.title, j.company, j.location, j.type, (j.skills||[]).join(","), j.description].join(" ").toLowerCase();
      const matchText = hay.includes(text);
      const matchType = !type.value || j.type === type.value;
      const matchLoc = !loc.value || j.location === loc.value;
      const matchSal = !minSalary.value || (j.salary||0) >= Number(minSalary.value);
      const matchOpen = !onlyOpen.checked || isOpen(j);
      const reqSkill = skill.value.trim().toLowerCase();
      const matchSkill = !reqSkill || (j.skills||[]).some(s=>s.toLowerCase().includes(reqSkill));
      return matchText && matchType && matchLoc && matchSal && matchOpen && matchSkill;
    });

    jobsEl.innerHTML = "";
    jobs.forEach(j=>{
      const d = isOpen(j) ? "" : `<span class="badge">Closed</span>`;
      const benefits = (j.benefits||[]).map(b=>`<span class="badge">${b}</span>`).join(" ");
      const skills = (j.skills||[]).map(s=>`<span class="badge">${s}</span>`).join(" ");
      const salary = j.salary ? `₹${(j.salary).toLocaleString()}/yr` : "Stipend/Unpaid";
      const li = document.createElement("li");
      li.className = "item";
      li.innerHTML = `
        <div>
          <h3>${j.title} · <span class="muted">${j.company}</span></h3>
          <div class="muted">${j.location} · ${j.type} · ${salary} ${d}</div>
          <p class="muted">${j.description||""}</p>
          <div>${skills}</div>
          <div class="muted" style="margin-top:.25rem">Benefits: ${benefits || "—"} · Deadline: ${j.deadline || "—"}</div>
        </div>
        <div class="row">
          <button class="btn" data-copy="${j.id}">Copy Link</button>
          <button class="btn primary" data-apply="${j.id}" ${isOpen(j) ? "" : "disabled"}>Apply</button>
        </div>
      `;
      jobsEl.appendChild(li);
    });

    empty.style.display = jobs.length ? "none" : "block";
  }

  ["input","change"].forEach(ev => {
    [q,type,loc,minSalary,onlyOpen,skill].forEach(el => el.addEventListener(ev, render));
  });
  $("#reset").addEventListener("click", () => {
    q.value = ""; type.value=""; loc.value=""; minSalary.value=""; onlyOpen.checked=true; skill.value="";
    render();
  });
  render();

  // Open modal
  let currentJob = null;
  jobsEl.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    const id = btn.dataset.apply || btn.dataset.copy;
    const job = getJobs().find(j=>j.id===id);
    if (!job) return;
    if (btn.dataset.copy){
      const url = `${location.origin}${location.pathname.replace(/index\.html?$/,"")}#job-${job.id}`;
      navigator.clipboard.writeText(url);
      btn.textContent = "Copied!"; setTimeout(()=>btn.textContent="Copy Link",1000);
      return;
    }
    currentJob = job;
    $("#job-title").textContent = job.title;
    $("#job-sub").textContent = `${job.company} — ${job.location}`;
    $("#job-id").value = job.id;
    applyForm.reset();
    statusEl.textContent = "";
    modal.showModal();
  });

  const close = ()=>modal.close();
  closeBtn.addEventListener("click", close);
  cancelBtn.addEventListener("click", close);

  applyForm.addEventListener("submit", (e)=>{
    e.preventDefault();
    const fd = new FormData(applyForm);
    const app = Object.fromEntries(fd.entries());
    app.id = crypto.randomUUID();
    app.status = "Applied";
    app.createdAt = new Date().toISOString();
    app.skills = app.skills.split(",").map(s=>s.trim()).filter(Boolean);
    const all = getApps(); all.push(app); setApps(all);
    statusEl.textContent = "✅ Application submitted!";
    setTimeout(close, 900);
  });

})();
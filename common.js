// Common utilities (theme, storage, helpers)
(function () {
  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));
  window.$ = $; window.$$ = $$;

  // Theme
  const applyTheme = () => {
    const t = localStorage.getItem("theme") || "dark";
    document.documentElement.classList.toggle("light", t === "light");
  };
  applyTheme();
  const themeBtn = $("#theme-btn");
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = document.documentElement.classList.contains("light") ? "dark" : "light";
      localStorage.setItem("theme", next);
      applyTheme();
    });
  }
  // Common year
  $$("#year").forEach(el => el.textContent = new Date().getFullYear());

  // Storage helpers
  const S = {
    get(key, fallback){ try { return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback)); } catch { return fallback; } },
    set(key, val){ localStorage.setItem(key, JSON.stringify(val)); },
  };
  window.Store = S;

  // Seed data (used by admin)
  window.defaultJobs = () => ([
    { id: crypto.randomUUID(), title: "Python Developer", company:"DataWorks", location:"Hyderabad", type:"Full-time", salary:900000, deadline: new Date(Date.now()+7*864e5).toISOString().slice(0,10), benefits:["Health Insurance","WFH"], skills:["Python","Django","SQL"], description:"Build APIs, optimize queries, collaborate with product teams." },
    { id: crypto.randomUUID(), title: "Frontend Engineer", company:"CraftUI", location:"Bengaluru", type:"Internship", salary:0, deadline: new Date(Date.now()+20*864e5).toISOString().slice(0,10), benefits:["Letter of Recommendation"], skills:["HTML","CSS","JavaScript"], description:"Build delightful UI, maintain design system, improve performance." },
    { id: crypto.randomUUID(), title: "Data Analyst", company:"InsightOps", location:"Remote", type:"Contract", salary:600000, deadline: new Date(Date.now()+3*864e5).toISOString().slice(0,10), benefits:["Flexible Hours"], skills:["SQL","Tableau","Python"], description:"Analyze datasets, dashboards, and present insights." }
  ]);

  if (!localStorage.getItem("ors_plus_jobs")) {
    S.set("ors_plus_jobs", window.defaultJobs());
  }
  if (!localStorage.getItem("ors_plus_apps")) {
    S.set("ors_plus_apps", []);
  }

  // Export CSV
  window.exportCSV = (rows, filename="export.csv") => {
    const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g,'""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type:"text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href=url; a.download=filename; a.click();
    URL.revokeObjectURL(url);
  };

  // Simple auth (demo only)
  window.login = (email, pass) => {
    const ok = pass === "admin123";
    if (ok) localStorage.setItem("ors_plus_auth", JSON.stringify({ email, at: Date.now() }));
    return ok;
  };
  window.isAuthed = () => !!localStorage.getItem("ors_plus_auth");
  window.logout = () => localStorage.removeItem("ors_plus_auth");
})();
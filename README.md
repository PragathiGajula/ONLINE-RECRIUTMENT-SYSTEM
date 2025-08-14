# ORS+ (Online Recruitment System — Advanced, Frontend Only)

A modern, front-end-only recruitment system with a fresh UI and ATS-like features. Built with **HTML, CSS, vanilla JavaScript**, and **Chart.js** (via CDN). No backend required — data is stored in `localStorage`.

## Features
- Job listings with search, filters (type, location, salary, required skill), and open/closed by deadline
- Apply modal with validation
- Admin login (demo): password `admin123`
- Admin: add/edit/duplicate/delete jobs, set salary, deadline, benefits, skills
- Applicant management: filter by job/status, update status (Applied/Shortlisted/Interview/Hired/Rejected), remove, export CSV
- Analytics: bar chart of pipeline counts
- Dark/Light theme toggle, responsive design

## How to Run
1. Open `index.html` to browse and apply.
2. Open `admin.html` to manage jobs & applications (password: `admin123`).
3. All data is in browser `localStorage`. Clear site data to reset.

> Note: Chart.js loads from a CDN; you need an internet connection for charts.

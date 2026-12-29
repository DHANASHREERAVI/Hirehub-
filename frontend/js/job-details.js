/* ============================================================
   job-details.html logic
   ============================================================ */

let currentJob = null;

document.addEventListener("DOMContentLoaded", () => {
    renderNavbar("jobs");
    loadJob();
});

function getJobIdFromUrl() {
    return new URLSearchParams(window.location.search).get("id");
}

async function loadJob() {
    const id = getJobIdFromUrl();
    const content = document.getElementById("content");

    if (!id) {
        content.innerHTML = `<div class="alert alert-error">No job specified.</div>`;
        return;
    }

    try {
        currentJob = await Api.getJob(id);
        renderJob(currentJob);
    } catch (err) {
        content.innerHTML = `<div class="alert alert-error">${err.message}</div>`;
    }
}

function renderJob(job) {
    const salary = formatSalary(job.salaryMin, job.salaryMax);
    const user = getUser();
    const isApplicant = user && user.role === "APPLICANT";
    const isClosed = job.status === "CLOSED";

    document.getElementById("content").innerHTML = `
        <div class="jd-header">
            <div class="row-top">
                <div>
                    <h1>${job.title}</h1>
                    <div class="company">${job.companyName} · ${job.location}</div>
                    <div class="meta" style="margin-top:12px;">
                        <span class="pill type">${jobTypeLabel(job.jobType)}</span>
                        ${job.category ? `<span class="pill">${job.category}</span>` : ""}
                        <span class="status-badge status-${job.status}">${job.status}</span>
                    </div>
                </div>
                <div style="text-align:right;">
                    ${salary ? `<div style="font-weight:700; font-size:1.1rem; margin-bottom:8px;">${salary}</div>` : ""}
                    ${renderApplyButton(user, isApplicant, isClosed)}
                </div>
            </div>
        </div>

        <div id="applyMsg"></div>

        <div class="jd-grid">
            <div>
                <div class="jd-section">
                    <h3>Job Description</h3>
                    <p>${nl2br(job.description)}</p>
                </div>
                ${job.requirements ? `
                <div class="jd-section">
                    <h3>Requirements</h3>
                    <p>${nl2br(job.requirements)}</p>
                </div>` : ""}
                ${job.responsibilities ? `
                <div class="jd-section">
                    <h3>Responsibilities</h3>
                    <p>${nl2br(job.responsibilities)}</p>
                </div>` : ""}
            </div>
            <div class="jd-sidebar">
                <div class="card-box">
                    <dl>
                        <dt>Experience</dt>
                        <dd>${job.experienceRequired || "Not specified"}</dd>
                        <dt>Vacancies</dt>
                        <dd>${job.vacancies || 1}</dd>
                        <dt>Skills</dt>
                        <dd>${job.skillsRequired || "Not specified"}</dd>
                        <dt>Application Deadline</dt>
                        <dd>${job.applicationDeadline || "Open until filled"}</dd>
                        <dt>Posted</dt>
                        <dd>${timeAgo(job.postedDate)}</dd>
                    </dl>
                </div>
            </div>
        </div>
    `;

    const applyForm = document.getElementById("applyForm");
    if (applyForm) applyForm.addEventListener("submit", handleApply);
}

function renderApplyButton(user, isApplicant, isClosed) {
    if (isClosed) {
        return `<button class="btn btn-ghost" disabled>Applications Closed</button>`;
    }
    if (!user) {
        return `<a href="login.html" class="btn btn-primary">Log in to Apply</a>`;
    }
    if (!isApplicant) {
        return "";
    }
    return `
        <form id="applyForm">
            <button type="submit" class="btn btn-primary" id="applyBtn">Apply Now</button>
        </form>
    `;
}

async function handleApply(e) {
    e.preventDefault();
    const btn = document.getElementById("applyBtn");
    const msgBox = document.getElementById("applyMsg");
    btn.disabled = true;
    btn.textContent = "Submitting...";

    try {
        await Api.apply({ jobId: currentJob.id, resumeUrl: "", coverLetter: "" });
        msgBox.innerHTML = `<div class="alert alert-success">Application submitted! Track it under "My Applications".</div>`;
        btn.textContent = "Applied ✓";
    } catch (err) {
        msgBox.innerHTML = `<div class="alert alert-error">${err.message}</div>`;
        btn.disabled = false;
        btn.textContent = "Apply Now";
    }
}

function nl2br(str) {
    if (!str) return "";
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML.replace(/\n/g, "<br>");
}

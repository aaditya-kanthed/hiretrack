// Public homepage: open jobs with search + job-type filter
renderNavbar();
renderFooter();
document.getElementById('searchIcon').innerHTML = icon('search');

let allJobs = [];
let activeType = 'ALL';

const TYPE_BADGE = { FULL_TIME: 'badge-green', CONTRACT: 'badge-amber', REMOTE: 'badge-violet', FREELANCE: 'badge-blue' };

// One job = one row in the list (title and details on the left, type and Apply on the right)
function jobRow(job) {
  const skills = job.skills.map((s) => `<span class="skill-chip">${esc(s)}</span>`).join('');
  return `
    <article class="flex flex-col gap-4 px-5 py-5 transition-colors hover:bg-stone-50 sm:flex-row sm:items-center sm:justify-between dark:hover:bg-night-700/40">
      <div class="min-w-0">
        <h3 class="text-lg font-semibold text-stone-900 dark:text-white">${esc(job.title)}</h3>
        <p class="mt-1 font-mono text-xs text-stone-500 dark:text-stone-400">
          ${esc(job.location)} &nbsp;·&nbsp; ${job.minExperience}-${job.maxExperience} yrs &nbsp;·&nbsp; ${formatLpa(job.minSalary)} - ${formatLpa(job.maxSalary)}
        </p>
        <p class="mt-2 line-clamp-2 max-w-3xl text-sm text-stone-600 dark:text-stone-300">${esc(job.description)}</p>
        <div class="mt-3 flex flex-wrap gap-1.5">${skills}</div>
      </div>
      <div class="flex shrink-0 items-center gap-3">
        <span class="badge ${TYPE_BADGE[job.jobType]}">${JOB_TYPES[job.jobType]}</span>
        <a href="apply.html?jobId=${job.id}" class="btn btn-primary">Apply</a>
      </div>
    </article>`;
}

// Job type filter: one joined row of buttons
function renderTypeFilters() {
  const types = [['ALL', 'All'], ...Object.entries(JOB_TYPES)];
  document.getElementById('typeFilters').innerHTML = types
    .map(
      ([value, label], i) =>
        `<button type="button" data-type="${value}" aria-pressed="${value === activeType}" class="px-4 py-2 text-sm font-medium transition ${
          i ? 'border-l border-stone-300 dark:border-night-500' : ''
        } ${
          value === activeType
            ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-night-900'
            : 'bg-white text-stone-600 hover:bg-stone-50 dark:bg-night-800 dark:text-stone-300 dark:hover:bg-night-700'
        }">${label}</button>`,
    )
    .join('');
}

function renderJobs() {
  const q = document.getElementById('search').value.trim().toLowerCase();
  const jobs = allJobs.filter((job) => {
    const text = [job.title, job.location, ...job.skills].join(' ').toLowerCase();
    return (activeType === 'ALL' || job.jobType === activeType) && text.includes(q);
  });
  document.getElementById('jobCount').textContent = `${jobs.length} of ${allJobs.length} open roles`;
  document.getElementById('jobs').innerHTML = jobs.length
    ? `<div class="divide-y divide-stone-200 rounded-md border border-stone-200 bg-white dark:divide-night-600 dark:border-night-600 dark:bg-night-800">${jobs.map(jobRow).join('')}</div>`
    : emptyState(
        'search',
        allJobs.length ? 'No jobs match your search' : 'No open positions right now',
        allJobs.length ? 'Try a different keyword or job type.' : 'Please check back soon.',
      );
}

document.getElementById('search').addEventListener('input', renderJobs);
document.getElementById('typeFilters').addEventListener('click', (e) => {
  const button = e.target.closest('[data-type]');
  if (!button) return;
  activeType = button.dataset.type;
  renderTypeFilters();
  renderJobs();
});

async function loadJobs() {
  document.getElementById('jobs').innerHTML = skeleton(4) + skeleton(4) + skeleton(4);
  try {
    allJobs = await api('/jobs');
    renderTypeFilters();
    renderJobs();
  } catch (err) {
    document.getElementById('jobs').innerHTML = '';
    showError(err);
  }
}

loadJobs();

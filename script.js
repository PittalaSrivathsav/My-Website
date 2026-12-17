/* ==============================
   PORTFOLIO SCRIPTS
   ============================== */

const SUPABASE_URL = 'https://trmqeiebncrqbarvxdwy.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRybXFlaWVibmNycWJhcnZ4ZHd5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU1NjU0NzIsImV4cCI6MjEwMTE0MTQ3Mn0.maMbo04nbz0kk04KsjjSrKC0TREOasDUtol19IWJPsQ';
let supabaseClient = null;

if (window.supabase) {
  try {
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  } catch (e) {
    console.error('Supabase init error:', e);
  }
}

async function saveToSupabase(key, value) {
  if (!supabaseClient) return;
  try {
    await supabaseClient
      .from('portfolio_settings')
      .upsert({ key, value, updated_at: new Date().toISOString() });
  } catch (err) {
    console.error('Supabase save error:', err);
  }
}

async function syncFromSupabase() {
  if (!supabaseClient) return;
  try {
    const { data, error } = await supabaseClient
      .from('portfolio_settings')
      .select('*');
    if (error || !data || data.length === 0) return;

    data.forEach(item => {
      if (item.key && item.value !== undefined && item.key !== 'test_key') {
        if (item.key === 'skills') {
          localStorage.setItem(SKILLS_STORAGE_KEY, JSON.stringify(item.value));
          if (typeof renderSkillsFromState === 'function') renderSkillsFromState(item.value);

        } else if (item.key === 'about') {
          const merged = { ...DEFAULT_ABOUT, ...item.value };
          localStorage.setItem(ABOUT_STORAGE_KEY, JSON.stringify(merged));
          if (typeof renderAboutFromState === 'function') renderAboutFromState(merged);

        } else if (item.key === 'resume') {
          const merged = { ...DEFAULT_RESUME, ...item.value };
          localStorage.setItem(RESUME_STORAGE_KEY, JSON.stringify(merged));
          if (typeof renderResumeFromState === 'function') renderResumeFromState();

        } else if (item.key === 'projects') {
          // projects is stored as an array
          const arr = Array.isArray(item.value) ? item.value : [];
          localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(arr));
          if (typeof renderProjectsFromState === 'function') renderProjectsFromState(arr);

        } else if (item.key === 'experience') {
          const merged = Object.assign({}, item.value);
          localStorage.setItem(EXPERIENCE_STORAGE_KEY, JSON.stringify(merged));
          if (typeof renderExperienceFromState === 'function') renderExperienceFromState(merged);

        } else if (item.key === 'contact') {
          // Merge with defaults so missing fields still have values
          const merged = { ...DEFAULT_CONTACT, ...item.value };
          localStorage.setItem(CONTACT_STORAGE_KEY, JSON.stringify(merged));
          if (typeof renderContactFromState === 'function') renderContactFromState(merged);
        }
      }
    });
  } catch (err) {
    console.error('Supabase sync error:', err);
  }
}


const ADMIN_PASSWORD = '223366';
const SKILLS_STORAGE_KEY = 'portfolio-skills-data';
const ABOUT_STORAGE_KEY = 'portfolio-about-data';
const PROJECTS_STORAGE_KEY = 'portfolio-projects-data';
const RESUME_STORAGE_KEY = 'portfolio-resume-data';
const EXPERIENCE_STORAGE_KEY = 'portfolio-experience-data';
const CONTACT_STORAGE_KEY = 'portfolio-contact-data';

const SKILL_GROUPS = [
  { key: 'frontend',    selector: '.node-tl', label: 'Frontend',      itemsClass: '.node-items',      itemType: 'pill'  },
  { key: 'database',   selector: '.node-bl', label: 'Database',       itemsClass: '.node-items',      itemType: 'pill'  },
  { key: 'backend',    selector: '.node-tr', label: 'Backend',        itemsClass: '.node-items',      itemType: 'pill'  },
  { key: 'programming',selector: '.node-br', label: 'Programming',    itemsClass: '.node-items',      itemType: 'pill'  },
  { key: 'tools',      selector: '.node-bc', label: 'Tools & Others', itemsClass: '.tools-grid-icons', itemType: 'tool'  }
];

const DEFAULT_SKILLS = {
  frontend:    ['React', 'JavaScript', 'HTML5', 'CSS3', 'Tailwind CSS'],
  database:    ['MongoDB', 'MySQL', 'Supabase'],
  backend:     ['Node.js', 'Express.js', 'REST APIs', 'JWT Authentication'],
  programming: ['Java', 'C', 'JavaScript', 'Python'],
  tools:       ['Git', 'GitHub', 'VS Code', 'Postman']
};

const DEFAULT_ABOUT = {
  bio: "I'm a Computer Science Engineering student who loves building things that live on the web. I enjoy turning ideas into real-world applications using modern technologies and clean code.",
  degree: "B.Tech in Computer Science Engineering",
  college: "Geethanjali College of Engineering and Technology (GCET)",
  year: "2023 – 2027",
  whatIDo: [
    "Full Stack Web Development",
    "Building RESTful APIs",
    "Database Design & Management",
    "Responsive & Modern UI Design",
    "Problem Solving & Debugging"
  ],
  goal: "To become a skilled software engineer and work on innovative projects that solve real-world problems and create a positive impact.",
  quote: "The Best Way To Predict the future is to build it."
};

const DEFAULT_RESUME = {
  fileData: '',
  fileName: 'Srivathsav_Pittala_Resume.pdf',
  url: 'resume.pdf'
};

let adminUnlocked = false;

/* ── Default Projects data (empty by default) ──────────────────── */
const DEFAULT_PROJECTS = [];

/* ── Skills helpers ─────────────────────────────────────────────── */
function normalizeSkill(item) {
  if (typeof item === 'string') {
    return { name: item.trim(), logo: '' };
  }
  if (item && typeof item === 'object') {
    return { name: (item.name || '').trim(), logo: (item.logo || '').trim() };
  }
  return { name: '', logo: '' };
}

function cloneDefaultSkills() {
  return Object.fromEntries(
    Object.entries(DEFAULT_SKILLS).map(([k, v]) => [k, v.map(i => normalizeSkill(i))])
  );
}

function loadSkillsState() {
  try {
    const stored = JSON.parse(localStorage.getItem(SKILLS_STORAGE_KEY));
    if (!stored || typeof stored !== 'object') return cloneDefaultSkills();
    return SKILL_GROUPS.reduce((acc, g) => {
      const saved = Array.isArray(stored[g.key]) ? stored[g.key] : DEFAULT_SKILLS[g.key];
      acc[g.key] = saved.length ? saved.map(i => normalizeSkill(i)) : DEFAULT_SKILLS[g.key].map(i => normalizeSkill(i));
      return acc;
    }, {});
  } catch { return cloneDefaultSkills(); }
}

function saveSkillsState(state) {
  localStorage.setItem(SKILLS_STORAGE_KEY, JSON.stringify(state));
  saveToSupabase('skills', state);
}

/* Helper to get existing static DOM icon from website skills board */
function getExistingDomIconHtml(groupKey, index) {
  const g = SKILL_GROUPS.find(x => x.key === groupKey);
  if (!g) return null;
  const node = document.querySelector(g.selector);
  if (!node) return null;
  const container = node.querySelector(g.itemsClass);
  if (!container) return null;
  const itemSelector = g.itemType === 'tool' ? '.tool-icon' : '.pill-item';
  const existingItems = Array.from(container.querySelectorAll(itemSelector)).filter(el => !el.classList.contains('admin-added-skill'));
  const domItem = existingItems[index];
  if (!domItem) return null;

  const customImg = domItem.querySelector('.skill-custom-logo');
  if (customImg && customImg.style.display !== 'none' && customImg.src) {
    return `<img src="${customImg.src}" alt="icon" />`;
  }

  const iconWrap = domItem.querySelector('.pill-icon') || domItem.querySelector('svg')?.parentElement;
  if (iconWrap) {
    return iconWrap.innerHTML;
  }
  const svg = domItem.querySelector('svg');
  if (svg) {
    return svg.outerHTML;
  }
  return null;
}

/* Create a generic pill element for newly added skills */
function createPillItem(item) {
  const norm = normalizeSkill(item);
  const div = document.createElement('div');
  div.className = 'pill-item admin-added-skill';
  
  const iconContent = norm.logo
    ? `<img src="${norm.logo}" alt="${norm.name}" class="skill-custom-logo" />`
    : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`;

  div.innerHTML = `
    <div class="pill-icon" style="color:#B46A55;">
      ${iconContent}
    </div>
    <span>${norm.name}</span>`;
  return div;
}

/* Create a generic tool-icon element for newly added tool skills */
function createToolItem(item) {
  const norm = normalizeSkill(item);
  const div = document.createElement('div');
  div.className = 'tool-icon admin-added-skill';

  const iconContent = norm.logo
    ? `<img src="${norm.logo}" alt="${norm.name}" class="skill-custom-logo tool-logo-size" />`
    : `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#B46A55" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`;

  div.innerHTML = `
    ${iconContent}
    <span>${norm.name}</span>`;
  return div;
}

function renderSkillsFromState(state) {
  SKILL_GROUPS.forEach((g) => {
    const node = document.querySelector(g.selector);
    if (!node) return;
    const container = node.querySelector(g.itemsClass);
    if (!container) return;

    const items = (state[g.key] || DEFAULT_SKILLS[g.key].map(i => normalizeSkill(i)))
      .map(i => normalizeSkill(i))
      .filter(i => i.name !== '');

    const itemSelector = g.itemType === 'tool' ? '.tool-icon' : '.pill-item';
    const existingItems = Array.from(container.querySelectorAll(itemSelector)).filter(el => !el.classList.contains('admin-added-skill'));

    /* Update or show/hide static initial DOM items */
    existingItems.forEach((domItem, i) => {
      const span = domItem.querySelector('span');
      if (i < items.length) {
        const norm = items[i];
        domItem.style.display = '';
        if (span) span.textContent = norm.name;

        /* If custom logo exists, replace/override the icon inside existing DOM item */
        if (norm.logo) {
          let logoImg = domItem.querySelector('.skill-custom-logo');
          if (!logoImg) {
            logoImg = document.createElement('img');
            logoImg.className = 'skill-custom-logo ' + (g.itemType === 'tool' ? 'tool-logo-size' : '');
            const iconContainer = domItem.querySelector('.pill-icon') || domItem.querySelector('svg')?.parentElement || domItem;
            /* hide existing svg inside */
            const svg = domItem.querySelector('svg');
            if (svg) svg.style.display = 'none';
            iconContainer.prepend(logoImg);
          }
          logoImg.src = norm.logo;
          logoImg.style.display = 'inline-block';
        } else {
          /* Restore original SVG if custom logo removed */
          const logoImg = domItem.querySelector('.skill-custom-logo');
          if (logoImg) logoImg.style.display = 'none';
          const svg = domItem.querySelector('svg');
          if (svg) svg.style.display = '';
        }
      } else {
        domItem.style.display = 'none';
      }
    });

    /* Remove previously admin-added dynamic items */
    container.querySelectorAll('.admin-added-skill').forEach(el => el.remove());

    /* Append new items beyond static count */
    for (let i = existingItems.length; i < items.length; i++) {
      const newEl = g.itemType === 'tool'
        ? createToolItem(items[i])
        : createPillItem(items[i]);
      container.appendChild(newEl);
    }
  });
}

/* ── About Me helpers ───────────────────────────────────────────── */
function loadAboutState() {
  try {
    const stored = JSON.parse(localStorage.getItem(ABOUT_STORAGE_KEY));
    if (!stored || typeof stored !== 'object') return { ...DEFAULT_ABOUT };
    return {
      bio: typeof stored.bio === 'string' ? stored.bio : DEFAULT_ABOUT.bio,
      degree: typeof stored.degree === 'string' ? stored.degree : DEFAULT_ABOUT.degree,
      college: typeof stored.college === 'string' ? stored.college : DEFAULT_ABOUT.college,
      year: typeof stored.year === 'string' ? stored.year : DEFAULT_ABOUT.year,
      whatIDo: Array.isArray(stored.whatIDo) && stored.whatIDo.length ? [...stored.whatIDo] : [...DEFAULT_ABOUT.whatIDo],
      goal: typeof stored.goal === 'string' ? stored.goal : DEFAULT_ABOUT.goal,
      quote: typeof stored.quote === 'string' ? stored.quote : DEFAULT_ABOUT.quote
    };
  } catch { return { ...DEFAULT_ABOUT }; }
}

function saveAboutState(state) {
  localStorage.setItem(ABOUT_STORAGE_KEY, JSON.stringify(state));
  saveToSupabase('about', state);
}

function renderAboutFromState(state) {
  const bioEl = document.querySelector('.about-desc');
  if (bioEl && state.bio) bioEl.textContent = state.bio;

  const degreeEl = document.querySelector('.edu-degree');
  if (degreeEl && state.degree) degreeEl.innerHTML = `<span class="edu-highlight">${state.degree.replace(/\n/g, '<br/>')}</span>`;

  const collegeEl = document.querySelector('.edu-college');
  if (collegeEl && state.college) collegeEl.textContent = state.college;

  const yearEl = document.querySelector('.edu-year');
  if (yearEl && state.year) {
    yearEl.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg> ${state.year}`;
  }

  const listEl = document.querySelector('.whatido-list');
  if (listEl && Array.isArray(state.whatIDo)) {
    listEl.innerHTML = '';
    state.whatIDo.forEach(item => {
      if (item.trim()) {
        const li = document.createElement('li');
        li.textContent = item.trim();
        listEl.appendChild(li);
      }
    });
  }

  const goalEl = document.querySelector('.goal-text');
  if (goalEl && state.goal) goalEl.textContent = state.goal;

  const quoteEl = document.querySelector('.quote-text');
  if (quoteEl && state.quote) {
    quoteEl.innerHTML = state.quote.replace(/(build it\.|[^\s]+$)/i, '<span class="quote-highlight">$1</span>');
  }
}

/* ── Resume / Home helpers ───────────────────────────────────────── */
function loadResumeState() {
  try {
    const stored = JSON.parse(localStorage.getItem(RESUME_STORAGE_KEY));
    if (!stored || typeof stored !== 'object') return { ...DEFAULT_RESUME };
    return {
      fileData: typeof stored.fileData === 'string' ? stored.fileData : '',
      fileName: typeof stored.fileName === 'string' ? stored.fileName : '',
      url: typeof stored.url === 'string' ? stored.url : ''
    };
  } catch { return { ...DEFAULT_RESUME }; }
}

function saveResumeState(state) {
  localStorage.setItem(RESUME_STORAGE_KEY, JSON.stringify(state));
  saveToSupabase('resume', state);
}

function renderResumeFromState() {
  const state = loadResumeState();
  const downloadBtns = [
    document.getElementById('download-resume-btn'),
    document.getElementById('about-dl-btn')
  ].filter(Boolean);

  const resumeTarget = state.fileData || state.url || 'resume.pdf';
  const fileName = state.fileName || 'Srivathsav_Pittala_Resume.pdf';

  downloadBtns.forEach(btn => {
    btn.href = resumeTarget;
    btn.setAttribute('download', fileName);
    if (state.url && state.url.startsWith('http')) {
      btn.target = '_blank';
    } else {
      btn.removeAttribute('target');
    }
    btn.onclick = null;
  });
}

/* ── Admin panel editors ─────────────────────────────────────────── */
function buildSkillsEditorForm(editorForm) {
  const state = loadSkillsState();
  editorForm.innerHTML = '';

  SKILL_GROUPS.forEach((g) => {
    const section = document.createElement('div');
    section.className = 'skills-admin-group';
    section.dataset.group = g.key;

    const header = document.createElement('div');
    header.className = 'skills-admin-group-header';
    header.innerHTML = `<h4>${g.label}</h4>`;
    section.appendChild(header);

    const list = document.createElement('div');
    list.className = 'skills-admin-list';
    list.dataset.listFor = g.key;

    const addRow = (item, i) => {
      const norm = normalizeSkill(item);
      const row = document.createElement('div');
      row.className = 'skills-admin-row';
      const safeName = norm.name.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const safeLogo = norm.logo.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

      const existingDomIcon = getExistingDomIconHtml(g.key, i);
      let initialIconHtml = '';
      if (safeLogo) {
        initialIconHtml = `<img src="${safeLogo}" alt="logo" />`;
      } else if (existingDomIcon) {
        initialIconHtml = existingDomIcon;
      } else {
        initialIconHtml = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#B46A55" stroke-width="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`;
      }

      row.innerHTML = `
        <span class="skills-admin-row-index">${i + 1}</span>
        
        <!-- Circle Avatar Logo Picker -->
        <label class="skills-admin-avatar-circle" title="Click to upload/change picture">
          <div class="avatar-circle-inner" data-avatar-inner>
            ${initialIconHtml}
          </div>
          <div class="avatar-circle-overlay">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.5"><path d="M12 5v14M5 12h14"/></svg>
          </div>
          <input type="file" accept="image/*" class="skills-admin-file-input" style="display:none;" />
        </label>
        
        <input type="hidden" data-skill-logo value="${safeLogo}" />
        <input class="skills-admin-row-input" type="text" value="${safeName}" data-skill-name placeholder="Skill Name (e.g. Gemini)" />

        <button type="button" class="skills-admin-url-btn" title="Paste Image URL link" aria-label="Paste Image URL">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
        </button>

        <button type="button" class="skills-admin-delete-btn" title="Remove skill" aria-label="Remove skill">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>`;

      const fileInput   = row.querySelector('.skills-admin-file-input');
      const logoInput   = row.querySelector('[data-skill-logo]');
      const avatarInner = row.querySelector('[data-avatar-inner]');
      const urlBtn      = row.querySelector('.skills-admin-url-btn');

      const updateAvatarDisplay = () => {
        const val = logoInput.value.trim();
        if (val) {
          avatarInner.innerHTML = `<img src="${val}" alt="logo" onerror="this.onerror=null;this.parentElement.innerHTML='<span style=\\'font-size:0.55rem;color:#ef4444;\\'>Error</span>';" />`;
        } else {
          const domIconHtml = getExistingDomIconHtml(g.key, i);
          if (domIconHtml) {
            avatarInner.innerHTML = domIconHtml;
          } else {
            avatarInner.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#B46A55" stroke-width="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`;
          }
        }
      };

      fileInput.addEventListener('change', () => {
        const file = fileInput.files[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = (e) => {
            logoInput.value = e.target.result;
            updateAvatarDisplay();
          };
          reader.readAsDataURL(file);
        }
      });

      urlBtn.addEventListener('click', () => {
        const url = prompt('Paste Logo Image URL:', logoInput.value);
        if (url !== null) {
          logoInput.value = url.trim();
          updateAvatarDisplay();
        }
      });

      row.querySelector('.skills-admin-delete-btn').addEventListener('click', () => {
        row.remove();
        reIndexRows(list);
      });

      return row;
    };

    const items = state[g.key] || DEFAULT_SKILLS[g.key].map(i => normalizeSkill(i));
    items.forEach((item, i) => list.appendChild(addRow(item, i)));

    /* + Add skill button */
    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'skills-admin-add-btn';
    addBtn.innerHTML = `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
      Add skill`;
    addBtn.addEventListener('click', () => {
      const currentCount = list.querySelectorAll('.skills-admin-row').length;
      const newRow = addRow({ name: '', logo: '' }, currentCount);
      list.appendChild(newRow);
      newRow.querySelector('[data-skill-name]').focus();
    });

    section.appendChild(list);
    section.appendChild(addBtn);
    editorForm.appendChild(section);
  });
}

function buildAboutEditorForm(aboutForm) {
  const state = loadAboutState();
  aboutForm.innerHTML = `
    <!-- Bio / Description -->
    <div class="skills-admin-group">
      <div class="skills-admin-group-header">
        <h4>About Me Bio</h4>
      </div>
      <textarea id="about-input-bio" class="skills-admin-row-input about-textarea" rows="3" placeholder="Tell visitors about yourself...">${state.bio}</textarea>
    </div>

    <!-- Education -->
    <div class="skills-admin-group">
      <div class="skills-admin-group-header">
        <h4>Education Details</h4>
      </div>
      <div class="about-field-block">
        <label class="about-field-label">Degree / Field of Study</label>
        <input id="about-input-degree" class="skills-admin-row-input" type="text" value="${state.degree.replace(/"/g, '&quot;')}" placeholder="e.g. B.Tech in Computer Science Engineering" />
      </div>
      <div class="about-field-block">
        <label class="about-field-label">College / University</label>
        <input id="about-input-college" class="skills-admin-row-input" type="text" value="${state.college.replace(/"/g, '&quot;')}" placeholder="College Name" />
      </div>
      <div class="about-field-block">
        <label class="about-field-label">Years</label>
        <input id="about-input-year" class="skills-admin-row-input" type="text" value="${state.year.replace(/"/g, '&quot;')}" placeholder="e.g. 2023 – 2027" />
      </div>
    </div>

    <!-- What I Do List -->
    <div class="skills-admin-group">
      <div class="skills-admin-group-header">
        <h4>What I Do (Services &amp; Expertise)</h4>
      </div>
      <div class="skills-admin-list" id="about-whatido-list"></div>
      <button type="button" class="skills-admin-add-btn" id="about-add-whatido-btn">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        Add Item
      </button>
    </div>

    <!-- My Goal & Quote -->
    <div class="skills-admin-group">
      <div class="skills-admin-group-header">
        <h4>Goal &amp; Quote</h4>
      </div>
      <div class="about-field-block">
        <label class="about-field-label">My Goal</label>
        <textarea id="about-input-goal" class="skills-admin-row-input about-textarea" rows="2" placeholder="Your goal statement...">${state.goal}</textarea>
      </div>
      <div class="about-field-block">
        <label class="about-field-label">Inspirational Quote</label>
        <input id="about-input-quote" class="skills-admin-row-input" type="text" value="${state.quote.replace(/"/g, '&quot;')}" placeholder="Inspirational quote..." />
      </div>
    </div>
  `;

  /* Render What I Do rows */
  const whatidoContainer = aboutForm.querySelector('#about-whatido-list');
  const addWhatidoRow = (val, i) => {
    const row = document.createElement('div');
    row.className = 'skills-admin-row';
    const safe = val.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    row.innerHTML = `
      <span class="skills-admin-row-index">${i + 1}</span>
      <input class="skills-admin-row-input" type="text" value="${safe}" data-whatido-input placeholder="e.g. Full Stack Web Development" />
      <button type="button" class="skills-admin-delete-btn" title="Remove item">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>`;
    row.querySelector('.skills-admin-delete-btn').addEventListener('click', () => {
      row.remove();
      reIndexRows(whatidoContainer);
    });
    return row;
  };

  (state.whatIDo || []).forEach((val, i) => whatidoContainer.appendChild(addWhatidoRow(val, i)));

  aboutForm.querySelector('#about-add-whatido-btn').addEventListener('click', () => {
    const count = whatidoContainer.querySelectorAll('.skills-admin-row').length;
    const newRow = addWhatidoRow('', count);
    whatidoContainer.appendChild(newRow);
    newRow.querySelector('input').focus();
  });
}

function reIndexRows(list) {
  list.querySelectorAll('.skills-admin-row').forEach((row, i) => {
    const idx = row.querySelector('.skills-admin-row-index');
    if (idx) idx.textContent = i + 1;
  });
}

/* ── Projects helpers ──────────────────────────────────────────── */
function loadProjectsState() {
  try {
    const stored = localStorage.getItem(PROJECTS_STORAGE_KEY);
    if (!stored) return [];
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch { return []; }
}

function saveProjectsState(state) {
  localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(state));
  saveToSupabase('projects', state);
}

function renderProjectsFromState(projects) {
  const container = document.getElementById('projects-grid');
  if (!container) return;

  container.innerHTML = '';

  if (!projects || projects.length === 0) {
    container.innerHTML = `
      <div class="proj-empty-state" id="proj-empty-state">
        <div class="proj-empty-icon">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
        </div>
        <p class="proj-empty-title">No projects added yet</p>
        <p class="proj-empty-sub">Click the admin icon at the bottom right to add your projects!</p>
      </div>
    `;
    return;
  }

  projects.forEach((proj, i) => {
    const card = document.createElement('div');
    card.className = 'proj-card';
    card.dataset.category = 'all';

    const safeTitle = (proj.title || 'Untitled Project').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const safeDesc = (proj.desc || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const safeLink = (proj.link || '#').replace(/"/g, '&quot;');
    const safeImage = (proj.image || '').replace(/"/g, '&quot;');

    const imageMarkup = safeImage
      ? `<div class="proj-card-img-wrap"><img src="${safeImage}" alt="${safeTitle}" class="proj-card-img" /></div>`
      : `<div class="proj-card-img-wrap"><div class="proj-card-img-placeholder"><svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg><span>No Image Provided</span></div></div>`;

    card.innerHTML = `
      ${imageMarkup}
      <h3 class="proj-card-title">${safeTitle}</h3>
      <p class="proj-card-desc">${safeDesc}</p>
      <div class="proj-card-links">
        <a href="${safeLink}" target="_blank" rel="noopener" class="proj-link-live">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
          Visit Project
        </a>
      </div>
    `;

    container.appendChild(card);
  });
}

function buildProjectsEditorForm(form) {
  const projects = loadProjectsState();
  form.innerHTML = '';

  const listContainer = document.createElement('div');
  listContainer.id = 'projects-admin-list';

  const addProjectCard = (proj, index) => {
    const card = document.createElement('div');
    card.className = 'skills-admin-group';
    card.dataset.projRow = 'true';

    const safeTitle = (proj.title || '').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const safeDesc = (proj.desc || '').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const safeLink = (proj.link || '').replace(/"/g, '&quot;');
    const safeImage = (proj.image || '').replace(/"/g, '&quot;');

    const previewInner = safeImage
      ? `<img src="${safeImage}" alt="preview" />`
      : `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#B46A55" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`;

    card.innerHTML = `
      <div class="skills-admin-group-header" style="display:flex; justify-content:space-between; align-items:center;">
        <h4 data-proj-header-title>Project #${index + 1}: ${safeTitle || 'New Project'}</h4>
        <button type="button" class="skills-admin-delete-btn" title="Remove Project" aria-label="Remove Project">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>

      <div class="about-field-block">
        <label class="about-field-label">Page Name (Title)</label>
        <input class="skills-admin-row-input" type="text" data-proj-title value="${safeTitle}" placeholder="Project Name (e.g. My Portfolio)" />
      </div>

      <div class="about-field-block">
        <label class="about-field-label">Description</label>
        <textarea class="skills-admin-row-input about-textarea" data-proj-desc rows="2" placeholder="Brief project description...">${safeDesc}</textarea>
      </div>

      <div class="about-field-block">
        <label class="about-field-label">Project Link (URL)</label>
        <input class="skills-admin-row-input" type="url" data-proj-link value="${safeLink}" placeholder="https://example.com" />
      </div>

      <div class="about-field-block">
        <label class="about-field-label">Page Image</label>
        <input type="hidden" data-proj-image value="${safeImage}" />
        <div class="proj-admin-image-row">
          <div class="proj-admin-img-preview" data-img-preview>
            ${previewInner}
          </div>
          <label class="skills-admin-button secondary" style="cursor:pointer; margin:0; padding:0.4rem 0.8rem; font-size:0.8rem;">
            Upload Image
            <input type="file" accept="image/*" class="proj-admin-file-input" style="display:none;" />
          </label>
          <button type="button" class="skills-admin-url-btn proj-admin-url-btn" title="Paste Image URL" style="height:34px; padding:0 10px;">
            URL
          </button>
        </div>
      </div>
    `;

    const titleInput = card.querySelector('[data-proj-title]');
    const headerTitle = card.querySelector('[data-proj-header-title]');
    const imageInput = card.querySelector('[data-proj-image]');
    const fileInput = card.querySelector('.proj-admin-file-input');
    const urlBtn = card.querySelector('.proj-admin-url-btn');
    const previewBox = card.querySelector('[data-img-preview]');
    const deleteBtn = card.querySelector('.skills-admin-delete-btn');

    titleInput.addEventListener('input', () => {
      headerTitle.textContent = `Project #${index + 1}: ${titleInput.value || 'New Project'}`;
    });

    const updatePreview = () => {
      const val = imageInput.value.trim();
      if (val) {
        previewBox.innerHTML = `<img src="${val}" alt="preview" onerror="this.onerror=null;this.parentElement.innerHTML='<span style=\\'font-size:0.6rem;color:#ef4444;\\'>Error</span>';" />`;
      } else {
        previewBox.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#B46A55" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`;
      }
    };

    fileInput.addEventListener('change', () => {
      const file = fileInput.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          imageInput.value = e.target.result;
          updatePreview();
        };
        reader.readAsDataURL(file);
      }
    });

    urlBtn.addEventListener('click', () => {
      const url = prompt('Paste Project Image URL:', imageInput.value);
      if (url !== null) {
        imageInput.value = url.trim();
        updatePreview();
      }
    });

    deleteBtn.addEventListener('click', () => {
      card.remove();
      reIndexProjectCards(listContainer);
    });

    return card;
  };

  projects.forEach((proj, i) => listContainer.appendChild(addProjectCard(proj, i)));

  const addBtn = document.createElement('button');
  addBtn.type = 'button';
  addBtn.className = 'skills-admin-add-btn';
  addBtn.style.marginTop = '1rem';
  addBtn.innerHTML = `
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
    Add Project`;

  addBtn.addEventListener('click', () => {
    const currentCount = listContainer.querySelectorAll('[data-proj-row]').length;
    const newCard = addProjectCard({ title: '', desc: '', link: '', image: '' }, currentCount);
    listContainer.appendChild(newCard);
    newCard.querySelector('[data-proj-title]').focus();
  });

  form.appendChild(listContainer);
  form.appendChild(addBtn);
}

function reIndexProjectCards(container) {
  container.querySelectorAll('[data-proj-row]').forEach((card, i) => {
    const headerTitle = card.querySelector('[data-proj-header-title]');
    const titleVal = card.querySelector('[data-proj-title]')?.value;
    if (headerTitle) {
      headerTitle.textContent = `Project #${i + 1}: ${titleVal || 'New Project'}`;
    }
  });
}

function buildHomeEditorForm(homeForm) {
  const state = loadResumeState();
  const currentStatus = state.fileName
    ? `<span style="color:#4ade80; font-weight:600;">✓ Attached File: ${state.fileName}</span>`
    : (state.url ? `<span style="color:#9A5643; font-weight:600;">✓ Link: ${state.url}</span>` : `<span style="color:var(--text-gray);">No resume uploaded yet</span>`);

  homeForm.innerHTML = `
    <div class="skills-admin-group">
      <div class="skills-admin-group-header">
        <h4>Resume Upload</h4>
      </div>
      
      <p class="skills-admin-copy" style="margin-bottom:1rem;">
        Upload your resume file (.pdf, .doc, .docx) or provide a link. When visitors click <strong>"Download Resume"</strong> on the Home or About page, this file will be downloaded.
      </p>

      <div class="about-field-block">
        <label class="about-field-label">Current Resume Status</label>
        <div id="resume-status-box" style="padding:0.75rem 1rem; background:rgba(11, 19, 32, ); border:1px solid rgba(180, 106, 85,0.3); border-radius:8px; font-size:0.875rem;">
          ${currentStatus}
        </div>
      </div>

      <input type="hidden" id="resume-file-data" value="${state.fileData.replace(/"/g, '&quot;')}" />
      <input type="hidden" id="resume-file-name" value="${state.fileName.replace(/"/g, '&quot;')}" />

      <div class="about-field-block">
        <label class="about-field-label">Upload File (.pdf, .doc, .docx)</label>
        <div style="display:flex; gap:10px; align-items:center;">
          <label class="skills-admin-button primary" style="cursor:pointer; padding:0.55rem 1.2rem; margin:0; display:inline-flex; align-items:center; gap:6px;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
            Choose Resume File
            <input type="file" id="resume-file-input" accept=".pdf,.doc,.docx,application/pdf" style="display:none;" />
          </label>
          <button type="button" class="skills-admin-button secondary" id="resume-remove-btn" style="padding:0.55rem 1rem;">Remove File</button>
        </div>
      </div>

      <div class="about-field-block" style="margin-top:1rem;">
        <label class="about-field-label">Or Resume URL (Online Link / Google Drive)</label>
        <input id="resume-url-input" class="skills-admin-row-input" type="url" value="${state.url.replace(/"/g, '&quot;')}" placeholder="https://drive.google.com/..." />
      </div>
    </div>
  `;

  const fileInput = homeForm.querySelector('#resume-file-input');
  const fileDataInp = homeForm.querySelector('#resume-file-data');
  const fileNameInp = homeForm.querySelector('#resume-file-name');
  const statusBox = homeForm.querySelector('#resume-status-box');
  const removeBtn = homeForm.querySelector('#resume-remove-btn');

  fileInput.addEventListener('change', () => {
    const file = fileInput.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        fileDataInp.value = e.target.result;
        fileNameInp.value = file.name;
        statusBox.innerHTML = `<span style="color:#4ade80; font-weight:600;">✓ Attached File: ${file.name}</span>`;
      };
      reader.readAsDataURL(file);
    }
  });

  removeBtn.addEventListener('click', () => {
    fileDataInp.value = '';
    fileNameInp.value = '';
    fileInput.value = '';
    statusBox.innerHTML = `<span style="color:var(--text-gray);">No file attached</span>`;
  });
}

/* ── Experience helpers ─────────────────────────────────────────── */
const DEFAULT_EXPERIENCE = {
  topStats: [
    { num: '1+', label: 'Years Journey' },
    { num: '5+', label: 'Projects Completed' },
    { num: '3+', label: 'Technologies Worked With' }
  ],
  timeline: [
    {
      role: 'Full Stack Developer (Freelance)',
      company: 'Self-Employed',
      dateMain: 'May 2024',
      dateSub: 'Present',
      desc: 'Building modern web applications using MERN stack. Working on client projects, performance optimization and responsive UI development.',
      tech: 'React, Node.js, Express, MongoDB, Tailwind CSS, Git, REST APIs'
    },
    {
      role: 'Web Developer Intern',
      company: 'CodeAlpha',
      dateMain: 'Jan 2024',
      dateSub: 'Apr 2024',
      desc: 'Developed responsive websites and web applications. Collaborated with the team to build user-friendly interfaces and integrate APIs.',
      tech: 'HTML, CSS, JavaScript, Bootstrap, Git, REST APIs'
    },
    {
      role: 'Frontend Developer Intern',
      company: 'Prodigy InfoTech',
      dateMain: 'Jun 2023',
      dateSub: 'Dec 2023',
      desc: 'Worked on UI development, improving user experience and building reusable components.',
      tech: 'HTML, CSS, JavaScript, React, Git, Figma'
    }
  ],
  gained: [
    { title: 'Technical Skills', desc: 'Hands-on experience with modern technologies and frameworks.' },
    { title: 'Problem Solving', desc: 'Solved real-world problems and optimized solutions.' },
    { title: 'Project Delivery', desc: 'Delivered quality projects on time with clean and maintainable code.' },
    { title: 'Continuous Learning', desc: 'Always learning new things and improving every day.' }
  ],
  quote: {
    text: "Experience is not what happens to you;\nit's what you do with what happens to you.",
    author: "– Aldous Huxley"
  },
  bottomStats: [
    { num: '5+', label: 'Projects Completed' },
    { num: '100%', label: 'Client Satisfaction' },
    { num: '500+', label: 'Hours Invested' },
    { num: '3+', label: 'Technologies Mastered' }
  ]
};

function loadExperienceState() {
  try {
    const stored = JSON.parse(localStorage.getItem(EXPERIENCE_STORAGE_KEY));
    if (!stored || typeof stored !== 'object') return JSON.parse(JSON.stringify(DEFAULT_EXPERIENCE));
    return {
      topStats: Array.isArray(stored.topStats) && stored.topStats.length === 3 ? stored.topStats : DEFAULT_EXPERIENCE.topStats,
      timeline: Array.isArray(stored.timeline) ? stored.timeline : DEFAULT_EXPERIENCE.timeline,
      gained: Array.isArray(stored.gained) && stored.gained.length === 4 ? stored.gained : DEFAULT_EXPERIENCE.gained,
      quote: stored.quote && typeof stored.quote === 'object' ? stored.quote : DEFAULT_EXPERIENCE.quote,
      bottomStats: Array.isArray(stored.bottomStats) && stored.bottomStats.length === 4 ? stored.bottomStats : DEFAULT_EXPERIENCE.bottomStats
    };
  } catch {
    return JSON.parse(JSON.stringify(DEFAULT_EXPERIENCE));
  }
}

function saveExperienceState(state) {
  localStorage.setItem(EXPERIENCE_STORAGE_KEY, JSON.stringify(state));
  saveToSupabase('experience', state);
}

function renderExperienceFromState(state) {
  const expSec = document.getElementById('experience');
  if (!expSec) return;

  /* 1. Top Stat Cards */
  const topStatCards = expSec.querySelectorAll('.exp-stat-card');
  if (state.topStats && topStatCards.length) {
    state.topStats.forEach((st, i) => {
      if (topStatCards[i]) {
        const numEl = topStatCards[i].querySelector('.exp-stat-num');
        const lblEl = topStatCards[i].querySelector('.exp-stat-label');
        if (numEl) numEl.textContent = st.num;
        if (lblEl) lblEl.innerHTML = st.label.replace(/\n/g, '<br/>');
      }
    });
  }

  /* 2. Timeline */
  const timelineContainer = expSec.querySelector('.exp-timeline-container');
  if (timelineContainer && Array.isArray(state.timeline)) {
    const line = timelineContainer.querySelector('.exp-timeline-line');
    timelineContainer.innerHTML = '';
    if (line) timelineContainer.appendChild(line);

    state.timeline.forEach((item, i) => {
      const isEven = i % 2 === 0;
      const nodeClass = isEven ? 'node-purple' : 'node-cyan';
      const textClass = isEven ? 'purple-text' : 'cyan-text';
      const bgClass   = isEven ? 'purple-bg' : 'cyan-bg';
      const strokeCol = isEven ? '#B46A55' : '#9A5643';

      const div = document.createElement('div');
      div.className = 'exp-timeline-item';

      const techPillsHtml = (item.tech || '')
        .split(',')
        .map(t => t.trim())
        .filter(Boolean)
        .map(t => `<span class="exp-tech-pill">${t}</span>`)
        .join('');

      div.innerHTML = `
        <div class="exp-timeline-node ${nodeClass}"></div>
        
        <div class="exp-timeline-date ${textClass}">
          <span class="date-main">${item.dateMain || ''}</span>
          <span class="date-sub">${item.dateSub || ''}</span>
        </div>

        <div class="exp-timeline-card">
          <div class="exp-card-left">
            <div class="exp-card-icon ${bgClass}">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="${strokeCol}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>
              </svg>
            </div>
            <div class="exp-card-info">
              <h3 class="exp-role-title">${item.role || ''}</h3>
              <span class="exp-company ${textClass}">${item.company || ''}</span>
              <p class="exp-role-desc">${item.desc || ''}</p>
            </div>
          </div>

          <div class="exp-card-right">
            <span class="exp-tech-label">TECHNOLOGIES</span>
            <div class="exp-tech-pills">
              ${techPillsHtml}
            </div>
          </div>
        </div>
      `;
      timelineContainer.appendChild(div);
    });
  }

  /* 3. What I've Gained */
  const gainedItems = expSec.querySelectorAll('.exp-gained-item');
  if (state.gained && gainedItems.length) {
    state.gained.forEach((g, i) => {
      if (gainedItems[i]) {
        const titleEl = gainedItems[i].querySelector('.gained-title');
        const descEl = gainedItems[i].querySelector('.gained-desc');
        if (titleEl) titleEl.textContent = g.title;
        if (descEl) descEl.textContent = g.desc;
      }
    });
  }

  /* 4. Quote */
  if (state.quote && state.quote.text) {
    const qTextEl = expSec.querySelector('.exp-quote-text');
    if (qTextEl) {
      const rawText = state.quote.text.trim();
      const lastWords = rawText.match(/(what happens to you\.|[^\s]+\s+[^\s]+\.|\b[^\s]+\b\.?)$/i);
      if (lastWords) {
        const highlightStr = lastWords[0];
        const mainStr = rawText.substring(0, rawText.length - highlightStr.length);
        qTextEl.innerHTML = `${mainStr}<span class="quote-highlight">${highlightStr}</span>`;
      } else {
        qTextEl.textContent = rawText;
      }
    }
  }
}

function buildExperienceEditorForm(experienceForm) {
  const state = loadExperienceState();

  experienceForm.innerHTML = `

    <!-- ══ SECTION: Header Strip ══ -->
    <div class="skills-admin-group">
      <div class="skills-admin-group-header">
        <h4 style="display:flex;align-items:center;gap:8px;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#B46A55" stroke-width="2.5" stroke-linecap="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="14" y2="12"/><line x1="4" y1="18" x2="18" y2="18"/></svg>
          Header Strip
        </h4>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.75rem;">
        <div class="about-field-block">
          <label class="about-field-label">Section Number (e.g. 05_)</label>
          <input id="exp-input-strip-num" class="skills-admin-row-input" type="text" value="05_" placeholder="05_" />
        </div>
        <div class="about-field-block">
          <label class="about-field-label">Section Label</label>
          <input id="exp-input-strip-title" class="skills-admin-row-input" type="text" value="EXPERIENCE" placeholder="EXPERIENCE" />
        </div>
        <div class="about-field-block" style="grid-column:1/-1;">
          <label class="about-field-label">Right Subtitle (e.g. // GROWTH THROUGH EXPERIENCE)</label>
          <input id="exp-input-strip-sub" class="skills-admin-row-input" type="text" value="// GROWTH THROUGH EXPERIENCE" placeholder="// GROWTH THROUGH EXPERIENCE" />
        </div>
      </div>
    </div>

    <!-- ══ SECTION: Main Title ══ -->
    <div class="skills-admin-group">
      <div class="skills-admin-group-header">
        <h4 style="display:flex;align-items:center;gap:8px;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9A5643" stroke-width="2.5" stroke-linecap="round"><path d="M4 6h16M4 12h8m-8 6h16"/></svg>
          Main Title & Subtitle
        </h4>
      </div>
      <div class="about-field-block">
        <label class="about-field-label">Big Title (gradient word, e.g. EXPERIENCE)</label>
        <input id="exp-input-big-title" class="skills-admin-row-input" type="text" value="EXPERIENCE" placeholder="EXPERIENCE" />
      </div>
      <div class="about-field-block">
        <label class="about-field-label">Subtitle Text</label>
        <textarea id="exp-input-subtitle" class="skills-admin-row-input about-textarea" rows="2" placeholder="My journey so far...">My journey so far – learning, building and delivering solutions that create impact.</textarea>
      </div>
    </div>

    <!-- ══ SECTION: Top Stat Cards ══ -->
    <div class="skills-admin-group">
      <div class="skills-admin-group-header">
        <h4 style="display:flex;align-items:center;gap:8px;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#B46A55" stroke-width="2.5" stroke-linecap="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
          Top Stat Cards (3 Highlights)
        </h4>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.75rem;">
        ${(state.topStats || []).map((st, i) => `
          <div class="about-field-block" style="background:rgba(180, 106, 85,0.05);padding:10px;border-radius:10px;border:1px solid rgba(180, 106, 85,0.15);">
            <label class="about-field-label" style="color:#B46A55;">Card #${i + 1}</label>
            <input class="skills-admin-row-input" type="text" data-exp-top-num="${i}" value="${(st.num || '').replace(/"/g, '&quot;')}" placeholder="Number (e.g. 5+)" style="margin-bottom:6px;" />
            <input class="skills-admin-row-input" type="text" data-exp-top-label="${i}" value="${(st.label || '').replace(/\n/g, ' ').replace(/"/g, '&quot;')}" placeholder="Label (e.g. Projects Completed)" />
          </div>
        `).join('')}
      </div>
    </div>

    <!-- ══ SECTION: Experience Timeline ══ -->
    <div class="skills-admin-group">
      <div class="skills-admin-group-header">
        <h4 style="display:flex;align-items:center;gap:8px;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9A5643" stroke-width="2.5" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          Experience Timeline
        </h4>
      </div>
      <p style="font-size:0.75rem;color:rgba(11, 19, 32, );margin:-4px 0 10px;">Each entry shows as a card in the timeline. Alternates purple / cyan color automatically.</p>
      <div class="skills-admin-list" id="exp-timeline-list"></div>
      <button type="button" class="skills-admin-add-btn" id="exp-add-timeline-btn">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        Add Timeline Entry
      </button>
    </div>

    <!-- ══ SECTION: What I've Gained ══ -->
    <div class="skills-admin-group">
      <div class="skills-admin-group-header">
        <h4 style="display:flex;align-items:center;gap:8px;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#B46A55" stroke-width="2.5" stroke-linecap="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
          What I've Gained (4 Cards)
        </h4>
      </div>
      <p style="font-size:0.75rem;color:rgba(11, 19, 32, );margin:-4px 0 10px;">Shown on the right column of the experience section.</p>
      <div style="display:flex;flex-direction:column;gap:0.75rem;">
        ${(state.gained || []).map((g, i) => `
          <div class="about-field-block" style="background:rgba(180, 106, 85,0.04);padding:10px;border-radius:10px;border:1px solid rgba(180, 106, 85,0.12);">
            <label class="about-field-label" style="color:#9A5643;">Item #${i + 1}</label>
            <input class="skills-admin-row-input" type="text" data-exp-gained-title="${i}" value="${(g.title || '').replace(/"/g, '&quot;')}" placeholder="Title (e.g. Technical Skills)" style="margin-bottom:6px;" />
            <input class="skills-admin-row-input" type="text" data-exp-gained-desc="${i}" value="${(g.desc || '').replace(/"/g, '&quot;')}" placeholder="Description" />
          </div>
        `).join('')}
      </div>
    </div>


    <!-- ══ SECTION: Bottom Quote ══ -->
    <div class="skills-admin-group">
      <div class="skills-admin-group-header">
        <h4 style="display:flex;align-items:center;gap:8px;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="#B46A55"><path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z"/></svg>
          Bottom Quote Banner
        </h4>
      </div>
      <p style="font-size:0.75rem;color:rgba(11, 19, 32, );margin:-4px 0 10px;">The last phrase of the quote is automatically highlighted in blue.</p>
      <div class="about-field-block">
        <label class="about-field-label">Quote Text</label>
        <textarea id="exp-input-quote-text" class="skills-admin-row-input about-textarea" rows="2" placeholder="Experience quote...">${state.quote?.text || ''}</textarea>
      </div>
    </div>

  `;

  /* ── Build timeline rows ── */
  const timelineContainer = experienceForm.querySelector('#exp-timeline-list');

  const addTimelineRow = (item, i) => {
    const row = document.createElement('div');
    row.style.cssText = 'background:rgba(11, 19, 32, );border:1px solid rgba(180, 106, 85,0.2);border-radius:12px;padding:14px;margin-bottom:12px;';
    row.dataset.timelineRow = 'true';

    const safeRole    = (item.role || '').replace(/"/g, '&quot;');
    const safeCompany = (item.company || '').replace(/"/g, '&quot;');
    const safeStart   = (item.dateMain || '').replace(/"/g, '&quot;');
    const safeEnd     = (item.dateSub || '').replace(/"/g, '&quot;');
    const safeDesc    = (item.desc || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const safeTech    = (item.tech || '').replace(/"/g, '&quot;');

    row.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <span style="font-size:0.78rem;font-weight:700;color:#B46A55;display:flex;align-items:center;gap:6px;">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#B46A55" stroke-width="2.5" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          Entry #${i + 1}
        </span>
        <button type="button" class="skills-admin-delete-btn" title="Remove Entry" style="padding:4px 8px;">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px;">
        <div>
          <label class="about-field-label">Role Title</label>
          <input class="skills-admin-row-input" type="text" data-exp-role value="${safeRole}" placeholder="e.g. Full Stack Developer" />
        </div>
        <div>
          <label class="about-field-label">Company / Org</label>
          <input class="skills-admin-row-input" type="text" data-exp-company value="${safeCompany}" placeholder="e.g. Self-Employed" />
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px;">
        <div>
          <label class="about-field-label">Start Date</label>
          <input class="skills-admin-row-input" type="text" data-exp-start value="${safeStart}" placeholder="e.g. May 2024" />
        </div>
        <div>
          <label class="about-field-label">End Date</label>
          <input class="skills-admin-row-input" type="text" data-exp-end value="${safeEnd}" placeholder="e.g. Present" />
        </div>
      </div>

      <div style="margin-bottom:8px;">
        <label class="about-field-label">Role Description</label>
        <textarea class="skills-admin-row-input about-textarea" rows="2" data-exp-desc placeholder="Describe responsibilities...">${safeDesc}</textarea>
      </div>

      <div>
        <label class="about-field-label">Technologies (comma-separated)</label>
        <input class="skills-admin-row-input" type="text" data-exp-tech value="${safeTech}" placeholder="React, Node.js, MongoDB..." />
      </div>
    `;

    row.querySelector('.skills-admin-delete-btn').addEventListener('click', () => row.remove());
    return row;
  };

  (state.timeline || []).forEach((item, i) => timelineContainer.appendChild(addTimelineRow(item, i)));

  experienceForm.querySelector('#exp-add-timeline-btn').addEventListener('click', () => {
    const count = timelineContainer.querySelectorAll('[data-timeline-row]').length;
    const newRow = addTimelineRow({ role: '', company: '', dateMain: '', dateSub: '', desc: '', tech: '' }, count);
    timelineContainer.appendChild(newRow);
    newRow.querySelector('[data-exp-role]').focus();
  });

  /* ── Load saved tool names ── */
  const savedTools = (() => { try { return JSON.parse(localStorage.getItem('portfolio-exp-tools') || 'null'); } catch { return null; } })();
  if (savedTools && Array.isArray(savedTools)) {
    savedTools.forEach((name, i) => {
      const el = experienceForm.querySelector(`#exp-tool-${i + 1}`);
      if (el) el.value = name;
    });
  }
}

/* ── Contact helpers ─────────────────────────────────────────── */
const DEFAULT_CONTACT = {
  stripNum: '06_',
  stripTitle: 'CONTACT',
  stripSub: "// LET'S CONNECT - • -",
  titleWhite: "LET'S",
  titleGradient: "WORK TOGETHER",
  scriptText: "Feel free to reach out!",
  subtitle: "I'm always open to discussing new opportunities,\ncollaborating on exciting projects, or just\nhaving a friendly chat.",
  email: "srivathsav.pittala@gmail.com",
  phone: "+91 630 123 4567",
  location: "Hyderabad, Telangana, India",
  formTitle: "SEND ME A MESSAGE",
  scheduleTitle: "LET'S SCHEDULE A CALL",
  scheduleSub: "Book a 30-min call to discuss your project or idea.",
  scheduleLink: 'https://calendly.com/srivathsavpittala/30min',
  githubLink: "https://github.com",
  linkedinLink: "https://linkedin.com",
  emailLink: "mailto:srivathsav.pittala@gmail.com",
  footerText: "Thanks for stopping by! I look forward to connecting with you."
};

function loadContactState() {
  try {
    const stored = JSON.parse(localStorage.getItem(CONTACT_STORAGE_KEY));
    if (!stored || typeof stored !== 'object') return { ...DEFAULT_CONTACT };
    return { ...DEFAULT_CONTACT, ...stored };
  } catch {
    return { ...DEFAULT_CONTACT };
  }
}

function saveContactState(state) {
  localStorage.setItem(CONTACT_STORAGE_KEY, JSON.stringify(state));
  saveToSupabase('contact', state);
}

function renderContactFromState(state) {
  const cntSec = document.getElementById('contact');
  if (!cntSec) return;

  /* Header Strip */
  const numEl = cntSec.querySelector('.about-strip-num');
  const titleEl = cntSec.querySelector('.about-strip-title');
  const subEl = cntSec.querySelector('.about-strip-right');
  if (numEl) numEl.textContent = state.stripNum || '06_';
  if (titleEl) titleEl.textContent = state.stripTitle || 'CONTACT';
  if (subEl) subEl.textContent = state.stripSub || "// LET'S CONNECT - • -";

  /* Titles & Subtitle */
  const wEl = cntSec.querySelector('.cnt-title-white');
  const gEl = cntSec.querySelector('.cnt-title-gradient');
  const scriptEl = cntSec.querySelector('.feel-free-script');
  const subTitleEl = cntSec.querySelector('.contact-subtitle');

  if (wEl) wEl.textContent = state.titleWhite || "LET'S";
  if (gEl) gEl.textContent = state.titleGradient || "WORK TOGETHER";
  if (scriptEl) scriptEl.textContent = state.scriptText || "Feel free to reach out!";
  if (subTitleEl) subTitleEl.innerHTML = (state.subtitle || '').replace(/\n/g, '<br/>');

  /* Contact Info Cards */
  const emailValEl = cntSec.querySelector('.contact-info-cards a[href^="mailto:"] .cnt-card-value');
  const emailLinkEl = cntSec.querySelector('.contact-info-cards a[href^="mailto:"]');
  if (emailValEl) emailValEl.textContent = state.email || '';
  if (emailLinkEl && state.email) emailLinkEl.href = `mailto:${state.email}`;

  const phoneValEl = cntSec.querySelector('.contact-info-cards a[href^="tel:"] .cnt-card-value');
  const phoneLinkEl = cntSec.querySelector('.contact-info-cards a[href^="tel:"]');
  if (phoneValEl) phoneValEl.textContent = state.phone || '';
  if (phoneLinkEl && state.phone) phoneLinkEl.href = `tel:${state.phone.replace(/\s+/g, '')}`;

  const locCards = cntSec.querySelectorAll('.contact-card');
  if (locCards.length >= 3) {
    const locValEl = locCards[2].querySelector('.cnt-card-value');
    if (locValEl) locValEl.textContent = state.location || '';
  }

  /* Form Title */
  const formTitleEl = cntSec.querySelector('.form-header-title');
  if (formTitleEl) formTitleEl.textContent = state.formTitle || 'SEND ME A MESSAGE';

  /* Bottom Banner Schedule */
  const schedH4 = cntSec.querySelector('.cnt-bottom-h4');
  const schedSub = cntSec.querySelector('.cnt-bottom-sub');
  const schedBtn = cntSec.querySelector('.cnt-schedule-btn');
  if (schedH4) schedH4.textContent = state.scheduleTitle || "LET'S SCHEDULE A CALL";
  if (schedSub) schedSub.textContent = state.scheduleSub || '';
  if (schedBtn && state.scheduleLink) schedBtn.href = state.scheduleLink;

  /* Social Pills */
  const pills = cntSec.querySelectorAll('.cnt-pill');
  if (pills[0] && state.githubLink) pills[0].href = state.githubLink;
  if (pills[1] && state.linkedinLink) pills[1].href = state.linkedinLink;
  if (pills[2] && state.emailLink) pills[2].href = state.emailLink;

  /* Footer Bar */
  const footerTextNode = cntSec.querySelector('.cnt-footer-text');
  if (footerTextNode) {
    const rawF = state.footerText || "Thanks for stopping by! I look forward to connecting with you.";
    const connectingMatch = rawF.match(/(connecting|\b[^\s]+\b)$/i);
    let highlightHtml = rawF;
    if (connectingMatch) {
      const word = connectingMatch[0];
      const parts = rawF.split(word);
      highlightHtml = `${parts[0]}<span class="cnt-footer-highlight">${word}</span>${parts.slice(1).join(word)}`;
    }
    footerTextNode.innerHTML = `
      <span class="cnt-dots">- • -</span>
      ${highlightHtml}
      <svg width="14" height="14" viewBox="0 0 24 24" fill="#B46A55" style="display:inline-block;vertical-align:middle;margin-left:4px;"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
      <span class="cnt-dots">- • -</span>
    `;
  }
}

function buildContactEditorForm(contactForm) {
  const state = loadContactState();

  contactForm.innerHTML = `
    <!-- Header Strip -->
    <div class="skills-admin-group">
      <div class="skills-admin-group-header">
        <h4>Header Strip</h4>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.75rem;">
        <div class="about-field-block">
          <label class="about-field-label">Section Number</label>
          <input id="cnt-input-strip-num" class="skills-admin-row-input" type="text" value="${(state.stripNum || '').replace(/"/g, '&quot;')}" placeholder="06_" />
        </div>
        <div class="about-field-block">
          <label class="about-field-label">Section Label</label>
          <input id="cnt-input-strip-title" class="skills-admin-row-input" type="text" value="${(state.stripTitle || '').replace(/"/g, '&quot;')}" placeholder="CONTACT" />
        </div>
        <div class="about-field-block" style="grid-column:1/-1;">
          <label class="about-field-label">Right Subtitle</label>
          <input id="cnt-input-strip-sub" class="skills-admin-row-input" type="text" value="${(state.stripSub || '').replace(/"/g, '&quot;')}" placeholder="// LET'S CONNECT - • -" />
        </div>
      </div>
    </div>

    <!-- Main Title & Subtitle -->
    <div class="skills-admin-group">
      <div class="skills-admin-group-header">
        <h4>Main Title &amp; Subtitle</h4>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.75rem;margin-bottom:8px;">
        <div class="about-field-block">
          <label class="about-field-label">Title First Word (White)</label>
          <input id="cnt-input-title-white" class="skills-admin-row-input" type="text" value="${(state.titleWhite || '').replace(/"/g, '&quot;')}" placeholder="LET'S" />
        </div>
        <div class="about-field-block">
          <label class="about-field-label">Title Second Part (Gradient)</label>
          <input id="cnt-input-title-gradient" class="skills-admin-row-input" type="text" value="${(state.titleGradient || '').replace(/"/g, '&quot;')}" placeholder="WORK TOGETHER" />
        </div>
      </div>
      <div class="about-field-block" style="margin-bottom:8px;">
        <label class="about-field-label">Cursive Script Text</label>
        <input id="cnt-input-script-text" class="skills-admin-row-input" type="text" value="${(state.scriptText || '').replace(/"/g, '&quot;')}" placeholder="Feel free to reach out!" />
      </div>
      <div class="about-field-block">
        <label class="about-field-label">Subtitle Text</label>
        <textarea id="cnt-input-subtitle" class="skills-admin-row-input about-textarea" rows="2" placeholder="I'm always open to discussing...">${state.subtitle || ''}</textarea>
      </div>
    </div>

    <!-- Contact Info Cards -->
    <div class="skills-admin-group">
      <div class="skills-admin-group-header">
        <h4>Contact Details</h4>
      </div>
      <div class="about-field-block" style="margin-bottom:8px;">
        <label class="about-field-label">Email Address</label>
        <input id="cnt-input-email" class="skills-admin-row-input" type="text" value="${(state.email || '').replace(/"/g, '&quot;')}" placeholder="srivathsav.pittala@gmail.com" />
      </div>
      <div class="about-field-block">
        <label class="about-field-label">Phone Number</label>
        <input id="cnt-input-phone" class="skills-admin-row-input" type="text" value="${(state.phone || '').replace(/"/g, '&quot;')}" placeholder="+91 630 123 4567" />
      </div>
    </div>

    <!-- Form Title & Schedule Call -->
    <div class="skills-admin-group">
      <div class="skills-admin-group-header">
        <h4>Form &amp; Call Banner</h4>
      </div>
      <div class="about-field-block" style="margin-bottom:8px;">
        <label class="about-field-label">Form Box Header Title</label>
        <input id="cnt-input-form-title" class="skills-admin-row-input" type="text" value="${(state.formTitle || '').replace(/"/g, '&quot;')}" placeholder="SEND ME A MESSAGE" />
      </div>
      <div class="about-field-block" style="margin-bottom:8px;">
        <label class="about-field-label">Schedule Call Title</label>
        <input id="cnt-input-sched-title" class="skills-admin-row-input" type="text" value="${(state.scheduleTitle || '').replace(/"/g, '&quot;')}" placeholder="LET'S SCHEDULE A CALL" />
      </div>
      <div class="about-field-block" style="margin-bottom:8px;">
        <label class="about-field-label">Schedule Call Subtext</label>
        <input id="cnt-input-sched-sub" class="skills-admin-row-input" type="text" value="${(state.scheduleSub || '').replace(/"/g, '&quot;')}" placeholder="Book a 30-min call to discuss..." />
      </div>
      <div class="about-field-block">
        <label class="about-field-label">Schedule Call URL / Link</label>
        <input id="cnt-input-sched-link" class="skills-admin-row-input" type="text" value="${(state.scheduleLink || '').replace(/"/g, '&quot;')}" placeholder="https://calendly.com" />
      </div>
    </div>

    <!-- Social Links & Footer -->
    <div class="skills-admin-group">
      <div class="skills-admin-group-header">
        <h4>Social Links &amp; Footer Text</h4>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.75rem;margin-bottom:8px;">
        <div class="about-field-block">
          <label class="about-field-label">GitHub URL</label>
          <input id="cnt-input-github" class="skills-admin-row-input" type="text" value="${(state.githubLink || '').replace(/"/g, '&quot;')}" placeholder="https://github.com" />
        </div>
        <div class="about-field-block">
          <label class="about-field-label">LinkedIn URL</label>
          <input id="cnt-input-linkedin" class="skills-admin-row-input" type="text" value="${(state.linkedinLink || '').replace(/"/g, '&quot;')}" placeholder="https://linkedin.com" />
        </div>
      </div>
      <div class="about-field-block" style="margin-bottom:8px;">
        <label class="about-field-label">Email Link (mailto:)</label>
        <input id="cnt-input-email-link" class="skills-admin-row-input" type="text" value="${(state.emailLink || '').replace(/"/g, '&quot;')}" placeholder="mailto:srivathsav.pittala@gmail.com" />
      </div>
      <div class="about-field-block">
        <label class="about-field-label">Footer Banner Text</label>
        <input id="cnt-input-footer-text" class="skills-admin-row-input" type="text" value="${(state.footerText || '').replace(/"/g, '&quot;')}" placeholder="Thanks for stopping by!..." />
      </div>
    </div>
  `;
}

/* ── Admin panel wiring ─────────────────────────────────────────── */
function initAdminPanel() {
  const fab          = document.getElementById('skills-admin-fab');
  const backdrop     = document.getElementById('skills-admin-backdrop');
  const pwDialog     = document.getElementById('skills-admin-password-dialog');
  const editorDialog = document.getElementById('skills-admin-editor-dialog');
  const pwInput      = document.getElementById('skills-admin-password-input');
  const pwError      = document.getElementById('skills-admin-error');
  const skillsForm   = document.getElementById('skills-editor-form');
  const aboutForm    = document.getElementById('about-editor-form');
  const unlockBtn    = document.getElementById('skills-unlock-btn');
  const saveBtn      = document.getElementById('skills-save-btn');
  const resetBtn     = document.getElementById('skills-reset-btn');

  const tabSkillsBtn     = document.getElementById('tab-btn-skills');
  const tabAboutBtn      = document.getElementById('tab-btn-about');
  const tabProjectsBtn   = document.getElementById('tab-btn-projects');
  const tabExperienceBtn = document.getElementById('tab-btn-experience');
  const tabHomeBtn       = document.getElementById('tab-btn-home');
  const tabContactBtn    = document.getElementById('tab-btn-contact');
  const contentSkills     = document.getElementById('tab-content-skills');
  const contentAbout      = document.getElementById('tab-content-about');
  const contentProjects   = document.getElementById('tab-content-projects');
  const contentExperience = document.getElementById('tab-content-experience');
  const contentHome       = document.getElementById('tab-content-home');
  const contentContact    = document.getElementById('tab-content-contact');
  const projectsForm      = document.getElementById('projects-editor-form');
  const experienceForm    = document.getElementById('experience-editor-form');
  const homeForm          = document.getElementById('home-editor-form');
  const contactForm       = document.getElementById('contact-editor-form');

  if (!fab || !backdrop) return;

  const allTabBtns     = [tabSkillsBtn, tabAboutBtn, tabProjectsBtn, tabExperienceBtn, tabHomeBtn, tabContactBtn].filter(Boolean);
  const allTabContents = [contentSkills, contentAbout, contentProjects, contentExperience, contentHome, contentContact].filter(Boolean);

  const switchTab = (activeBtn, activeContent) => {
    allTabBtns.forEach(b => b.classList.remove('active'));
    allTabContents.forEach(c => { c.hidden = true; });
    activeBtn.classList.add('active');
    activeContent.hidden = false;
  };

  const openBackdrop = () => { backdrop.hidden = false; document.body.classList.add('admin-modal-open'); };
  const closeAll = () => {
    backdrop.hidden = true;
    pwDialog.hidden = true;
    editorDialog.hidden = true;
    pwError.hidden = true;
    pwInput.value = '';
    adminUnlocked = false;  /* Always re-ask for password on next open */
    document.body.classList.remove('admin-modal-open');
  };
  const openPassword = () => {
    openBackdrop();
    pwDialog.hidden = false;
    editorDialog.hidden = true;
    pwError.hidden = true;
    pwInput.value = '';
    setTimeout(() => pwInput.focus(), 50);
  };
  const openEditor = () => {
    openBackdrop();
    pwDialog.hidden = true;
    editorDialog.hidden = false;
    if (skillsForm) buildSkillsEditorForm(skillsForm);
    if (aboutForm) buildAboutEditorForm(aboutForm);
  };

  /* Tab switching */
  tabSkillsBtn?.addEventListener('click', () => {
    switchTab(tabSkillsBtn, contentSkills);
  });
  tabAboutBtn?.addEventListener('click', () => {
    switchTab(tabAboutBtn, contentAbout);
    if (aboutForm && !aboutForm.children.length) buildAboutEditorForm(aboutForm);
  });
  tabProjectsBtn?.addEventListener('click', () => {
    switchTab(tabProjectsBtn, contentProjects);
    if (projectsForm && !projectsForm.children.length) buildProjectsEditorForm(projectsForm);
  });
  tabExperienceBtn?.addEventListener('click', () => {
    switchTab(tabExperienceBtn, contentExperience);
    if (experienceForm && !experienceForm.children.length) buildExperienceEditorForm(experienceForm);
  });
  tabHomeBtn?.addEventListener('click', () => {
    switchTab(tabHomeBtn, contentHome);
    if (homeForm && !homeForm.children.length) buildHomeEditorForm(homeForm);
  });
  tabContactBtn?.addEventListener('click', () => {
    switchTab(tabContactBtn, contentContact);
    if (contactForm && !contactForm.children.length) buildContactEditorForm(contactForm);
  });

  /* FAB always opens password prompt (adminUnlocked resets on close) */
  fab.addEventListener('click', () => openPassword());

  unlockBtn.addEventListener('click', () => {
    if (pwInput.value.trim() !== ADMIN_PASSWORD) { pwError.hidden = false; pwInput.select(); return; }
    adminUnlocked = true;
    fab.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg> Admin`;
    openEditor();
    /* Reset Skills tab as default each time editor opens */
    if (tabSkillsBtn && contentSkills) switchTab(tabSkillsBtn, contentSkills);
  });

  pwInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') unlockBtn.click(); });

  saveBtn.addEventListener('click', () => {
    /* 1. Save Skills */
    const skillsState = {};
    SKILL_GROUPS.forEach((g) => {
      const rows = skillsForm.querySelectorAll(`[data-group="${g.key}"] .skills-admin-row`);
      skillsState[g.key] = Array.from(rows).map(row => {
        const nameInp = row.querySelector('[data-skill-name]');
        const logoInp = row.querySelector('[data-skill-logo]');
        return {
          name: nameInp ? nameInp.value.trim() : '',
          logo: logoInp ? logoInp.value.trim() : ''
        };
      }).filter(item => item.name !== '');
    });
    saveSkillsState(skillsState);
    renderSkillsFromState(skillsState);

    /* 2. Save About Me */
    if (aboutForm && aboutForm.querySelector('#about-input-bio')) {
      const whatidoInputs = aboutForm.querySelectorAll('[data-whatido-input]');
      const whatIDoList = Array.from(whatidoInputs).map(inp => inp.value.trim()).filter(v => v !== '');
      const aboutState = {
        bio: aboutForm.querySelector('#about-input-bio').value.trim(),
        degree: aboutForm.querySelector('#about-input-degree').value.trim(),
        college: aboutForm.querySelector('#about-input-college').value.trim(),
        year: aboutForm.querySelector('#about-input-year').value.trim(),
        whatIDo: whatIDoList,
        goal: aboutForm.querySelector('#about-input-goal').value.trim(),
        quote: aboutForm.querySelector('#about-input-quote').value.trim()
      };
      saveAboutState(aboutState);
      renderAboutFromState(aboutState);
    }

    /* 3. Save Projects */
    if (projectsForm && projectsForm.children.length > 0) {
      const rows = projectsForm.querySelectorAll('[data-proj-row]');
      const projectsState = Array.from(rows).map(row => {
        return {
          title: (row.querySelector('[data-proj-title]')?.value || '').trim(),
          desc:  (row.querySelector('[data-proj-desc]')?.value  || '').trim(),
          link:  (row.querySelector('[data-proj-link]')?.value  || '').trim(),
          image: (row.querySelector('[data-proj-image]')?.value || '').trim()
        };
      }).filter(p => p.title !== '' || p.desc !== '' || p.image !== '');

      saveProjectsState(projectsState);
      renderProjectsFromState(projectsState);
    }

    /* 4. Save Resume */
    if (homeForm && (homeForm.querySelector('#resume-file-data') || homeForm.querySelector('#resume-url-input'))) {
      const resumeState = {
        fileData: (homeForm.querySelector('#resume-file-data')?.value || '').trim(),
        fileName: (homeForm.querySelector('#resume-file-name')?.value || '').trim(),
        url: (homeForm.querySelector('#resume-url-input')?.value || '').trim()
      };
      saveResumeState(resumeState);
      renderResumeFromState();
    }

    /* 5. Save Experience */
    if (experienceForm && experienceForm.children.length > 0) {

      /* Header Strip */
      const stripNum   = (experienceForm.querySelector('#exp-input-strip-num')?.value || '05_').trim();
      const stripTitle = (experienceForm.querySelector('#exp-input-strip-title')?.value || 'EXPERIENCE').trim();
      const stripSub   = (experienceForm.querySelector('#exp-input-strip-sub')?.value || '').trim();
      const expSec = document.getElementById('experience');
      if (expSec) {
        const stripNumEl   = expSec.querySelector('.about-strip-num');
        const stripTitleEl = expSec.querySelector('.about-strip-title');
        const stripSubEl   = expSec.querySelector('.about-strip-right');
        if (stripNumEl)   stripNumEl.textContent   = stripNum;
        if (stripTitleEl) stripTitleEl.textContent = stripTitle;
        if (stripSubEl)   stripSubEl.textContent   = stripSub;
      }

      /* Main Title & Subtitle */
      const bigTitle = (experienceForm.querySelector('#exp-input-big-title')?.value || 'EXPERIENCE').trim();
      const subtitle = (experienceForm.querySelector('#exp-input-subtitle')?.value || '').trim();
      if (expSec) {
        const gradEl = expSec.querySelector('.exp-title-gradient');
        const subEl  = expSec.querySelector('.exp-subtitle');
        if (gradEl) gradEl.textContent = bigTitle;
        if (subEl)  subEl.innerHTML    = subtitle.replace(/\n/g, '<br/>');
      }

      /* Top Stat Cards */
      const topStats = [0, 1, 2].map(i => ({
        num: (experienceForm.querySelector(`[data-exp-top-num="${i}"]`)?.value || '').trim(),
        label: (experienceForm.querySelector(`[data-exp-top-label="${i}"]`)?.value || '').trim()
      }));

      /* Timeline */
      const timelineRows = experienceForm.querySelectorAll('[data-timeline-row]');
      const timeline = Array.from(timelineRows).map(row => ({
        role: (row.querySelector('[data-exp-role]')?.value || '').trim(),
        company: (row.querySelector('[data-exp-company]')?.value || '').trim(),
        dateMain: (row.querySelector('[data-exp-start]')?.value || '').trim(),
        dateSub: (row.querySelector('[data-exp-end]')?.value || '').trim(),
        desc: (row.querySelector('[data-exp-desc]')?.value || '').trim(),
        tech: (row.querySelector('[data-exp-tech]')?.value || '').trim()
      })).filter(t => t.role || t.company || t.desc);

      /* What I've Gained */
      const gained = [0, 1, 2, 3].map(i => ({
        title: (experienceForm.querySelector(`[data-exp-gained-title="${i}"]`)?.value || '').trim(),
        desc: (experienceForm.querySelector(`[data-exp-gained-desc="${i}"]`)?.value || '').trim()
      }));

      /* Quote */
      const quote = {
        text: (experienceForm.querySelector('#exp-input-quote-text')?.value || '').trim(),
        author: ''
      };

      /* Tool Names */
      const toolNames = [1, 2, 3, 4, 5].map(i =>
        (experienceForm.querySelector(`#exp-tool-${i}`)?.value || '').trim()
      ).filter(Boolean);
      if (toolNames.length) {
        localStorage.setItem('portfolio-exp-tools', JSON.stringify(toolNames));
        if (expSec) {
          const toolEls = expSec.querySelectorAll('.exp-tool-name');
          toolNames.forEach((name, i) => { if (toolEls[i]) toolEls[i].textContent = name; });
        }
      }

      const expState = { topStats, timeline, gained, quote };
      saveExperienceState(expState);
      renderExperienceFromState(expState);
    }

    /* 6. Save Contact */
    if (contactForm && contactForm.children.length > 0) {
      const contactState = {
        stripNum: (contactForm.querySelector('#cnt-input-strip-num')?.value || '').trim(),
        stripTitle: (contactForm.querySelector('#cnt-input-strip-title')?.value || '').trim(),
        stripSub: (contactForm.querySelector('#cnt-input-strip-sub')?.value || '').trim(),
        titleWhite: (contactForm.querySelector('#cnt-input-title-white')?.value || '').trim(),
        titleGradient: (contactForm.querySelector('#cnt-input-title-gradient')?.value || '').trim(),
        scriptText: (contactForm.querySelector('#cnt-input-script-text')?.value || '').trim(),
        subtitle: (contactForm.querySelector('#cnt-input-subtitle')?.value || '').trim(),
        email: (contactForm.querySelector('#cnt-input-email')?.value || '').trim(),
        phone: (contactForm.querySelector('#cnt-input-phone')?.value || '').trim(),
        location: (contactForm.querySelector('#cnt-input-location')?.value || '').trim(),
        formTitle: (contactForm.querySelector('#cnt-input-form-title')?.value || '').trim(),
        scheduleTitle: (contactForm.querySelector('#cnt-input-sched-title')?.value || '').trim(),
        scheduleSub: (contactForm.querySelector('#cnt-input-sched-sub')?.value || '').trim(),
        scheduleLink: (contactForm.querySelector('#cnt-input-sched-link')?.value || '').trim(),
        githubLink: (contactForm.querySelector('#cnt-input-github')?.value || '').trim(),
        linkedinLink: (contactForm.querySelector('#cnt-input-linkedin')?.value || '').trim(),
        emailLink: (contactForm.querySelector('#cnt-input-email-link')?.value || '').trim(),
        footerText: (contactForm.querySelector('#cnt-input-footer-text')?.value || '').trim()
      };
      saveContactState(contactState);
      renderContactFromState(contactState);
    }

    closeAll();

    /* Success flash */
    const orig = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`;
    fab.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg> Saved!`;
    fab.style.background = 'linear-gradient(135deg,#059669,#10b981)';
    setTimeout(() => {
      fab.innerHTML = orig;
      fab.style.background = '';
    }, 2000);
  });

  resetBtn.addEventListener('click', () => {
    if (!confirm('Restore all content to original defaults?')) return;
    const skillsDefaults = cloneDefaultSkills();
    saveSkillsState(skillsDefaults);
    renderSkillsFromState(skillsDefaults);

    const aboutDefaults = { ...DEFAULT_ABOUT };
    saveAboutState(aboutDefaults);
    renderAboutFromState(aboutDefaults);

    const projDefaults = DEFAULT_PROJECTS.map(p => ({ ...p }));
    saveProjectsState(projDefaults);
    renderProjectsFromState(projDefaults);

    const resumeDefaults = { ...DEFAULT_RESUME };
    saveResumeState(resumeDefaults);
    renderResumeFromState();

    const expDefaults = JSON.parse(JSON.stringify(DEFAULT_EXPERIENCE));
    saveExperienceState(expDefaults);
    renderExperienceFromState(expDefaults);

    const contactDefaults = { ...DEFAULT_CONTACT };
    saveContactState(contactDefaults);
    renderContactFromState(contactDefaults);

    buildSkillsEditorForm(skillsForm);
    buildAboutEditorForm(aboutForm);
    if (projectsForm) buildProjectsEditorForm(projectsForm);
    if (experienceForm) buildExperienceEditorForm(experienceForm);
    if (homeForm) buildHomeEditorForm(homeForm);
    if (contactForm) buildContactEditorForm(contactForm);
  });

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) { closeAll(); return; }
    if (e.target.closest('[data-close-admin]')) closeAll();
  });
}

/* ── Main init ───────────────────────────────────────────────────── */
function initAll() {
  renderResumeFromState();
  renderSkillsFromState(loadSkillsState());
  renderAboutFromState(loadAboutState());
  renderProjectsFromState(loadProjectsState());
  renderExperienceFromState(loadExperienceState());
  renderContactFromState(loadContactState());

  // Sync from Supabase cloud after DOM render functions are ready
  syncFromSupabase();

  /* Restore saved tool names */
  try {
    const savedTools = JSON.parse(localStorage.getItem('portfolio-exp-tools') || 'null');
    if (savedTools && Array.isArray(savedTools)) {
      const expSec = document.getElementById('experience');
      if (expSec) {
        const toolEls = expSec.querySelectorAll('.exp-tool-name');
        savedTools.forEach((name, i) => { if (toolEls[i]) toolEls[i].textContent = name; });
      }
    }
  } catch {}

  initAdminPanel();

  /* Navbar scroll */
  const navbar = document.getElementById('navbar');
  if (navbar) window.addEventListener('scroll', () => navbar.classList.toggle('scrolled', window.scrollY > 30));

  /* Active nav on scroll */
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${id}`));
      }
    });
  }, { root: null, rootMargin: '-40% 0px -40% 0px', threshold: 0 });
  sections.forEach(s => sectionObserver.observe(s));

  /* Hamburger */
  const hamburger = document.getElementById('hamburger');
  const navLinksContainer = document.querySelector('.nav-links');
  if (hamburger && navLinksContainer) {
    hamburger.addEventListener('click', () => {
      const isOpen = navLinksContainer.classList.toggle('mobile-open');
      hamburger.setAttribute('aria-expanded', isOpen);
    });
  }

  /* Floating cards */
  const cardMap = { 'card-about': '#about', 'card-projects': '#projects', 'card-skills': '#skills', 'card-contact': '#contact' };
  Object.entries(cardMap).forEach(([id, href]) => {
    const card = document.getElementById(id);
    if (card) card.addEventListener('click', () => document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' }));
  });
  const certCard = document.getElementById('card-certifications');
  if (certCard) certCard.addEventListener('click', () => { window.location.href = 'certifications.html'; });

  /* Scroll down btn */
  const scrollDownBtn = document.getElementById('scroll-down');
  if (scrollDownBtn) scrollDownBtn.addEventListener('click', () => document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' }));

  /* Let's Talk */
  const letsTalkBtn = document.getElementById('lets-talk-btn');
  if (letsTalkBtn) letsTalkBtn.addEventListener('click', () => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' }));

  /* Contact Form submission — Formspree */
  const mainContactForm = document.getElementById('main-contact-form');
  const contactSubmitBtn = document.getElementById('contact-submit-btn');
  if (mainContactForm && contactSubmitBtn) {
    mainContactForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      /* Button: sending state */
      const origHTML = contactSubmitBtn.innerHTML;
      contactSubmitBtn.disabled = true;
      contactSubmitBtn.innerHTML = `
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="animation:spin 0.8s linear infinite"><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="4.93" y1="4.93" x2="7.76" y2="7.76"/><line x1="16.24" y1="16.24" x2="19.07" y2="19.07"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/><line x1="4.93" y1="19.07" x2="7.76" y2="16.24"/><line x1="16.24" y1="7.76" x2="19.07" y2="4.93"/></svg>
        <span>Sending…</span>`;

      try {
        const formData = new FormData(mainContactForm);
        const response = await fetch('https://formspree.io/f/mrenrgdo', {
          method: 'POST',
          body: formData,
          headers: { 'Accept': 'application/json' }
        });

        if (response.ok) {
          /* Success */
          contactSubmitBtn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg> <span>Message Sent! ✓</span>`;
          contactSubmitBtn.style.background = 'linear-gradient(135deg, #059669 0%, #10b981 100%)';
          mainContactForm.reset();
          setTimeout(() => {
            contactSubmitBtn.innerHTML = origHTML;
            contactSubmitBtn.style.background = '';
            contactSubmitBtn.disabled = false;
          }, 4000);
        } else {
          /* Formspree error */
          contactSubmitBtn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg> <span>Failed. Try Again.</span>`;
          contactSubmitBtn.style.background = 'linear-gradient(135deg, #dc2626 0%, #ef4444 100%)';
          setTimeout(() => {
            contactSubmitBtn.innerHTML = origHTML;
            contactSubmitBtn.style.background = '';
            contactSubmitBtn.disabled = false;
          }, 3500);
        }
      } catch {
        /* Network error */
        contactSubmitBtn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg> <span>Network Error. Retry.</span>`;
        contactSubmitBtn.style.background = 'linear-gradient(135deg, #dc2626 0%, #ef4444 100%)';
        setTimeout(() => {
          contactSubmitBtn.innerHTML = origHTML;
          contactSubmitBtn.style.background = '';
          contactSubmitBtn.disabled = false;
        }, 3500);
      }
    });
  }

  /* Hero 3D tilt */
  const heroSection = document.getElementById('home');
  const heroBg = document.querySelector('.hero-bg');
  const heroContent = document.querySelector('.hero-content');
  const floatingCardsContainer = document.querySelector('.floating-cards-container');
  if (heroSection && heroBg && heroContent) {
    const noMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dq = window.matchMedia('(min-width: 901px)');
    const resetHero = () => {
      heroBg.style.transform = 'scale(1.04) translate(0px,0px) rotateX(0deg) rotateY(0deg)';
      heroSection.style.setProperty('--hero-light-x', '50%');
      heroSection.style.setProperty('--hero-light-y', '42%');
      heroContent.style.transform = '';
      if (floatingCardsContainer) floatingCardsContainer.style.transform = 'translateY(-50%)';
    };
    const onHeroMove = (e) => {
      const r = heroSection.getBoundingClientRect();
      const cx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
      const cy = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
      heroBg.style.transform = `scale(1.04) translate(${(cx*14).toFixed(2)}px,${(cy*10).toFixed(2)}px) rotateX(${(cy*-2.2).toFixed(2)}deg) rotateY(${(cx*3.2).toFixed(2)}deg)`;
      heroSection.style.setProperty('--hero-light-x', `${(50+cx*16).toFixed(2)}%`);
      heroSection.style.setProperty('--hero-light-y', `${(42+cy*10).toFixed(2)}%`);
      if (noMotion || !dq.matches) return;
      heroContent.style.transform = `translate3d(${(cx*8).toFixed(2)}px,${(cy*6).toFixed(2)}px,48px) rotateX(${(-cy*4.5).toFixed(2)}deg) rotateY(${(cx*7).toFixed(2)}deg)`;
      if (floatingCardsContainer) floatingCardsContainer.style.transform = `translateY(-50%) translate3d(${(-cx*14).toFixed(2)}px,${(-cy*10).toFixed(2)}px,84px) rotateX(${(-cy*4).toFixed(2)}deg) rotateY(${(-cx*8).toFixed(2)}deg)`;
    };
    heroSection.addEventListener('mousemove', onHeroMove);
    heroSection.addEventListener('mouseleave', resetHero);
    dq.addEventListener('change', (e) => { if (!e.matches) resetHero(); });
  }

  /* Typing animation */
  function typeWriter(el, texts, speed = 100, pause = 2500) {
    let ti = 0, ci = texts[0].length, del = false;
    function tick() {
      const t = texts[ti];
      el.textContent = del ? t.substring(0, ci - 1) : t.substring(0, ci + 1);
      if (!del && ci === t.length) { setTimeout(() => { del = true; tick(); }, pause); return; }
      if (del && ci === 0) { del = false; ti = (ti + 1) % texts.length; }
      ci = del ? ci - 1 : ci + 1;
      setTimeout(tick, del ? speed / 2 : speed);
    }
    el.textContent = texts[0];
    setTimeout(tick, pause);
  }
  const heroTitle = document.querySelector('.hero-title');
  if (heroTitle) typeWriter(heroTitle, ['Full Stack Developer', 'Mobile App Developer', 'Problem Solver', 'Software Developer'], 85, 2500);

  /* Cursor glow */
  const cursorGlow = document.createElement('div');
  cursorGlow.style.cssText = 'position:fixed;width:300px;height:300px;border-radius:50%;pointer-events:none;background:radial-gradient(circle,rgba(180, 106, 85,0.06) 0%,transparent 70%);transform:translate(-50%,-50%);z-index:1;transition:opacity 0.3s;';
  document.body.appendChild(cursorGlow);
  window.addEventListener('mousemove', (e) => { cursorGlow.style.left = e.clientX + 'px'; cursorGlow.style.top = e.clientY + 'px'; });

  /* Skills 3D tilt */
  const skillsSection = document.getElementById('skills');
  const circuitContainer = document.querySelector('.circuit-container');
  if (skillsSection && circuitContainer) {
    const noMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dq = window.matchMedia('(min-width: 1025px)');
    const resetTilt = () => {
      circuitContainer.style.setProperty('--tilt-x', '0deg');
      circuitContainer.style.setProperty('--tilt-y', '0deg');
      skillsSection.style.setProperty('--glow-x', '0px');
      skillsSection.style.setProperty('--glow-y', '0px');
    };
    skillsSection.addEventListener('mousemove', (e) => {
      if (noMotion || !dq.matches) return;
      const r = skillsSection.getBoundingClientRect();
      const cx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
      const cy = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
      circuitContainer.style.setProperty('--tilt-x', `${(-cy*5).toFixed(2)}deg`);
      circuitContainer.style.setProperty('--tilt-y', `${(cx*7).toFixed(2)}deg`);
      skillsSection.style.setProperty('--glow-x', `${(cx*44).toFixed(0)}px`);
      skillsSection.style.setProperty('--glow-y', `${(cy*24).toFixed(0)}px`);
    });
    skillsSection.addEventListener('mouseleave', resetTilt);
    dq.addEventListener('change', (e) => { if (!e.matches) resetTilt(); });
  }

  console.log('%c Portfolio loaded! 🚀', 'color: #B46A55; font-size: 16px; font-weight: bold;');
}


if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAll);
} else {
  initAll();
}

/* ==============================
   PROJECTS FILTER
   ============================== */
(function initProjectsFilter() {
  const filterBtns = document.querySelectorAll('.proj-filter-btn');
  const cards = document.querySelectorAll('.proj-card');

  if (!filterBtns.length) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;

      cards.forEach(card => {
        if (filter === 'all' || card.dataset.category === filter) {
          card.classList.remove('hidden');
          card.style.animation = 'projCardIn 0.35s ease forwards';
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });
})();


/* ==============================
   EDITORIAL 3D TILT & SCROLL REVEAL
   ============================== */
(function initEditorial3DEffects() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const tiltConfigs = [
    { selector: '.hex-scene', maxTilt: 14, scale: 1.03, perspective: 900 },
    { selector: '.tech-box', maxTilt: 7, scale: 1.015, perspective: 1100 },
    { selector: '.about-card', maxTilt: 8, scale: 1.02, perspective: 1000 },
    { selector: '.hex-badge', maxTilt: 12, scale: 1.04, perspective: 800 },
    { selector: '.proj-card', maxTilt: 9, scale: 1.025, perspective: 1000 },
    { selector: '.cert-card', maxTilt: 9, scale: 1.025, perspective: 1000 },
    { selector: '.exp-timeline-card', maxTilt: 6, scale: 1.015, perspective: 1100 },
    { selector: '.exp-stat-card', maxTilt: 10, scale: 1.03, perspective: 900 },
    { selector: '.contact-form-box', maxTilt: 4, scale: 1.01, perspective: 1200 },
  ];

  function bindTilt(el, maxTilt, scale, perspective) {
    if (el.dataset.tiltBound === '1') return;
    el.dataset.tiltBound = '1';
    el.classList.add('tilt-3d-target');

    el.addEventListener('mousemove', (e) => {
      if (window.innerWidth < 900) return;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const rx = (0.5 - py) * (maxTilt * 2);
      const ry = (px - 0.5) * (maxTilt * 2);

      el.classList.add('is-tilting');
      el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
      el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
      el.style.transform = `perspective(${perspective}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale3d(${scale}, ${scale}, ${scale})`;
    });

    el.addEventListener('mouseleave', () => {
      el.classList.remove('is-tilting');
      el.style.transform = '';
    });
  }

  function scanAndBindTilts() {
    tiltConfigs.forEach(({ selector, maxTilt, scale, perspective }) => {
      document.querySelectorAll(selector).forEach((el) => bindTilt(el, maxTilt, scale, perspective));
    });
  }

  scanAndBindTilts();

  // Re-bind dynamically rendered project/cert/experience cards
  const observer = new MutationObserver(() => scanAndBindTilts());
  observer.observe(document.body, { childList: true, subtree: true });

  // 3D Scroll Reveal for cards and section titles
  const revealTargets = document.querySelectorAll(
    '.about-card, .tech-box, .proj-card, .cert-card, .exp-timeline-card, .exp-stat-card, .contact-form-box'
  );

  if ('IntersectionObserver' in window) {
    const revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed-3d');
            revealObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    revealTargets.forEach((el) => {
      el.classList.add('reveal-3d');
      revealObs.observe(el);
    });
  }
})();

// ================================
// WEB DEVELOPMENT TRACKER
// STATE MANAGEMENT
// ================================
let appState = {
    days: [],
    projects: [],
    notes: [],
    stats: {
        daysCompleted: 0,
        projectsCompleted: 0,
        hoursStudied: 0,
        currentStreak: 0,
        technologiesLearned: 0,
        lastStudyDate: null
    }
};

// ================================
// INITIALIZATION
// ================================
document.addEventListener('DOMContentLoaded', () => {
    loadFromLocalStorage();
    initializeDays();
    setupEventListeners();
    renderDashboard();
    renderDays();
    renderProjects();
    renderNotes();
    updateAllStats();
});

// ================================
// LOCAL STORAGE
// ================================
function loadFromLocalStorage() {
    const saved = localStorage.getItem('webDevTrackerData');
    if (saved) {
        const data = JSON.parse(saved);
        appState = { ...appState, ...data };
    }
}

function saveToLocalStorage() {
    localStorage.setItem('webDevTrackerData', JSON.stringify(appState));
}

// ================================
// INITIALIZE DAYS
// ================================
function initializeDays() {
    if (appState.days.length === 0) {
        appState.days = learningPlanData.map(day => ({
            ...day,
            completed: false,
            dateCompleted: null,
            hoursSpent: 0,
            notes: ''
        }));
        saveToLocalStorage();
    }
}

// ================================
// EVENT LISTENERS
// ================================
function setupEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const section = link.dataset.section;
            switchSection(section);
        });
    });

    // Theme toggle
    document.getElementById('themeToggle').addEventListener('click', toggleTheme);

    // Filters
    document.getElementById('phaseFilter')?.addEventListener('change', renderDays);
    document.getElementById('statusFilter')?.addEventListener('change', renderDays);
    document.getElementById('daySearch')?.addEventListener('input', renderDays);
    document.getElementById('noteTopicFilter')?.addEventListener('change', renderNotes);
    document.getElementById('noteSearch')?.addEventListener('input', renderNotes);

    // Import file
    document.getElementById('importFile')?.addEventListener('change', handleImportFile);
}

// ================================
// THEME TOGGLE
// ================================
function toggleTheme() {
    document.body.classList.toggle('dark-theme');
    localStorage.setItem('theme', document.body.classList.contains('dark-theme') ? 'dark' : 'light');
}

// Load theme preference
const savedTheme = localStorage.getItem('theme');
if (savedTheme === 'dark') {
    document.body.classList.add('dark-theme');
}

// ================================
// NAVIGATION
// ================================
function switchSection(sectionId) {
    // Update nav links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.dataset.section === sectionId) {
            link.classList.add('active');
        }
    });

    // Update sections
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(sectionId).classList.add('active');
}

// ================================
// DASHBOARD
// ================================
function renderDashboard() {
    updateAllStats();
    renderPhaseProgress();
    renderRecentActivity();
}

function updateAllStats() {
    const stats = calculateStats();
    
    document.getElementById('daysCompleted').textContent = stats.daysCompleted;
    document.getElementById('projectsCompleted').textContent = stats.projectsCompleted;
    document.getElementById('hoursStudied').textContent = stats.hoursStudied;
    document.getElementById('currentStreak').textContent = stats.currentStreak;
    document.getElementById('technologiesLearned').textContent = stats.technologiesLearned;
    document.getElementById('currentPhase').textContent = getPhaseNameShort(stats.currentPhase);
    document.getElementById('phaseProgress').textContent = `Phase ${stats.currentPhase} of 4`;

    // Update progress bar
    const progressPercent = (stats.daysCompleted / 168) * 100;
    document.getElementById('daysProgress').style.width = `${progressPercent}%`;
}

function calculateStats() {
    const daysCompleted = appState.days.filter(d => d.completed).length;
    const projectsCompleted = appState.projects.filter(p => p.status === 'Completed').length;
    const hoursStudied = appState.days.reduce((sum, day) => sum + (day.hoursSpent || 0), 0);
    
    let currentPhase = 1;
    if (daysCompleted > 112) currentPhase = 4;
    else if (daysCompleted > 70) currentPhase = 3;
    else if (daysCompleted > 28) currentPhase = 2;
    
    const currentStreak = calculateStreak();
    
    // Calculate technologies learned based on days completed
    let technologiesLearned = 0;
    if (daysCompleted >= 1) technologiesLearned++; // HTML
    if (daysCompleted >= 8) technologiesLearned++; // CSS
    if (daysCompleted >= 15) technologiesLearned++; // Flexbox
    if (daysCompleted >= 17) technologiesLearned++; // Grid
    if (daysCompleted >= 25) technologiesLearned++; // SASS
    if (daysCompleted >= 29) technologiesLearned++; // JavaScript
    if (daysCompleted >= 71) technologiesLearned++; // React
    if (daysCompleted >= 113) technologiesLearned++; // Node.js
    if (daysCompleted >= 127) technologiesLearned++; // MongoDB

    return {
        daysCompleted,
        projectsCompleted,
        hoursStudied,
        currentPhase,
        currentStreak,
        technologiesLearned
    };
}

function getPhaseNameShort(phase) {
    const names = {
        1: 'HTML & CSS',
        2: 'JavaScript',
        3: 'React',
        4: 'Full-Stack'
    };
    return names[phase] || 'Foundation';
}

function calculateStreak() {
    const completedDays = appState.days
        .filter(d => d.completed && d.dateCompleted)
        .sort((a, b) => new Date(b.dateCompleted) - new Date(a.dateCompleted));
    
    if (completedDays.length === 0) return 0;
    
    let streak = 1;
    for (let i = 0; i < completedDays.length - 1; i++) {
        const current = new Date(completedDays[i].dateCompleted);
        const next = new Date(completedDays[i + 1].dateCompleted);
        const diffDays = Math.floor((current - next) / (1000 * 60 * 60 * 24));
        
        if (diffDays === 1) {
            streak++;
        } else {
            break;
        }
    }
    
    return streak;
}

function renderPhaseProgress() {
    const phases = [
        { id: 1, total: 28, start: 1, end: 28 },
        { id: 2, total: 42, start: 29, end: 70 },
        { id: 3, total: 42, start: 71, end: 112 },
        { id: 4, total: 56, start: 113, end: 168 }
    ];

    phases.forEach(phase => {
        const completed = appState.days.filter(d => 
            d.completed && d.day >= phase.start && d.day <= phase.end
        ).length;
        
        const percent = (completed / phase.total) * 100;
        
        document.getElementById(`phase${phase.id}Progress`).textContent = `${completed}/${phase.total}`;
        document.getElementById(`phase${phase.id}Bar`).style.width = `${percent}%`;
    });
}

function renderRecentActivity() {
    const container = document.getElementById('recentActivity');
    const recentItems = [];

    // Get recently completed days
    const recentDays = appState.days
        .filter(d => d.completed && d.dateCompleted)
        .sort((a, b) => new Date(b.dateCompleted) - new Date(a.dateCompleted))
        .slice(0, 5);

    recentDays.forEach(day => {
        recentItems.push({
            date: day.dateCompleted,
            text: `Completed Day ${day.day}: ${day.title}`,
            type: 'day'
        });
    });

    // Get recently completed projects
    const recentProjects = appState.projects
        .filter(p => p.status === 'Completed' && p.dateCompleted)
        .sort((a, b) => new Date(b.dateCompleted) - new Date(a.dateCompleted))
        .slice(0, 2);

    recentProjects.forEach(project => {
        recentItems.push({
            date: project.dateCompleted,
            text: `Completed Project: ${project.name}`,
            type: 'project'
        });
    });

    // Sort by date
    recentItems.sort((a, b) => new Date(b.date) - new Date(a.date));

    if (recentItems.length === 0) {
        container.innerHTML = '<p class="empty-state">Start your journey to see recent activity!</p>';
        return;
    }

    container.innerHTML = recentItems.slice(0, 5).map(item => `
        <div class="activity-item">
            <div class="activity-date">${formatDate(item.date)}</div>
            <div class="activity-text">${item.text}</div>
        </div>
    `).join('');
}

// ================================
// DAYS RENDERING
// ================================
function renderDays() {
    const container = document.getElementById('daysContainer');
    const phaseFilter = document.getElementById('phaseFilter').value;
    const statusFilter = document.getElementById('statusFilter').value;
    const searchQuery = document.getElementById('daySearch').value.toLowerCase();

    let filteredDays = appState.days.filter(day => {
        if (phaseFilter !== 'all' && day.phase !== parseInt(phaseFilter)) return false;
        if (statusFilter === 'completed' && !day.completed) return false;
        if (statusFilter === 'not-started' && day.completed) return false;
        if (searchQuery && !day.title.toLowerCase().includes(searchQuery)) return false;
        return true;
    });

    if (filteredDays.length === 0) {
        container.innerHTML = '<p class="empty-state">No days found matching your filters.</p>';
        return;
    }

    container.innerHTML = filteredDays.map(day => `
        <div class="day-card ${day.completed ? 'completed' : ''}" onclick="showDayDetails(${day.day})">
            <input type="checkbox" 
                   class="day-checkbox" 
                   ${day.completed ? 'checked' : ''} 
                   onclick="toggleDayComplete(event, ${day.day})">
            <div class="day-content">
                <div class="day-header">
                    <span class="day-number">Day ${day.day}</span>
                    <span class="day-title">${day.title}</span>
                    <span class="day-phase">Phase ${day.phase}</span>
                </div>
                <div class="day-meta">
                    <span>Week ${day.week}</span>
                    ${day.completed ? `<span>✓ Completed ${day.dateCompleted ? formatDate(day.dateCompleted) : ''}</span>` : ''}
                    ${day.hoursSpent > 0 ? `<span>⏱️ ${day.hoursSpent}h</span>` : ''}
                </div>
            </div>
            <svg class="day-expand-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
        </div>
    `).join('');
}

function toggleDayComplete(event, dayNumber) {
    event.stopPropagation();
    const day = appState.days.find(d => d.day === dayNumber);
    if (day) {
        day.completed = !day.completed;
        day.dateCompleted = day.completed ? new Date().toISOString().split('T')[0] : null;
        saveToLocalStorage();
        renderDays();
        renderDashboard();
    }
}

function showDayDetails(dayNumber) {
    const day = appState.days.find(d => d.day === dayNumber);
    if (!day) return;

    const modal = document.getElementById('dayModal');
    document.getElementById('modalDayTitle').textContent = `Day ${day.day}: ${day.title}`;
    
    document.getElementById('modalDayContent').innerHTML = `
        <div style="margin-bottom: 2rem;">
            <p><strong>Week:</strong> ${day.week} | <strong>Phase:</strong> ${day.phase}</p>
            ${day.completed ? `<p><strong>Completed:</strong> ${formatDate(day.dateCompleted)}</p>` : ''}
        </div>

        ${!day.restDay ? `
        <div style="margin-bottom: 2rem;">
            <h3 style="color: var(--accent-primary); margin-bottom: 1rem;">Topics to Learn</h3>
            <ul style="margin-left: 1.5rem; line-height: 2;">
                ${day.javaTopics.map(topic => `<li>${topic}</li>`).join('')}
            </ul>
        </div>

        <div style="margin-bottom: 2rem;">
            <h3 style="color: var(--accent-primary); margin-bottom: 1rem;">Concepts to Understand</h3>
            <ul style="margin-left: 1.5rem; line-height: 2;">
                ${day.dsaTopics.map(topic => `<li>${topic}</li>`).join('')}
            </ul>
        </div>

        <div style="margin-bottom: 2rem;">
            <h3 style="color: var(--accent-primary); margin-bottom: 1rem;">Practice Problems</h3>
            <ul style="margin-left: 1.5rem; line-height: 2;">
                ${day.practiceProblems.map(problem => `<li>${problem}</li>`).join('')}
            </ul>
        </div>
        ` : '<p><em>This is a rest day. Use this time to review concepts, build projects, and consolidate your learning!</em></p>'}

        <div style="margin-bottom: 2rem;">
            <h3 style="color: var(--accent-primary); margin-bottom: 1rem;">Your Progress</h3>
            <div class="form-group">
                <label>Hours Spent</label>
                <input type="number" id="dayHours" value="${day.hoursSpent || 0}" min="0" step="0.5" style="max-width: 200px;">
            </div>
            <div class="form-group">
                <label>Notes</label>
                <textarea id="dayNotes" rows="5">${day.notes || ''}</textarea>
            </div>
            <button class="btn btn-primary" onclick="saveDayProgress(${day.day})">Save Progress</button>
        </div>
    `;

    modal.classList.add('active');
}

function closeDayModal() {
    document.getElementById('dayModal').classList.remove('active');
}

function saveDayProgress(dayNumber) {
    const day = appState.days.find(d => d.day === dayNumber);
    if (day) {
        day.hoursSpent = parseFloat(document.getElementById('dayHours').value) || 0;
        day.notes = document.getElementById('dayNotes').value;
        saveToLocalStorage();
        closeDayModal();
        renderDays();
        renderDashboard();
    }
}

// ================================
// PROJECTS
// ================================
function renderProjects() {
    const container = document.getElementById('projectsContainer');

    if (appState.projects.length === 0) {
        container.innerHTML = '<p class="empty-state">No projects yet. Click "Add Project" to start building!</p>';
        return;
    }

    container.innerHTML = appState.projects.map((project, index) => `
        <div class="project-card">
            <div class="project-header">
                <div>
                    <h3 class="project-name">${project.name}</h3>
                </div>
                <span class="project-status ${project.status.replace(' ', '-')}">${project.status}</span>
            </div>
            <p class="project-description">${project.description}</p>
            ${project.technologies ? `
                <div class="project-tech">
                    ${project.technologies.split(',').map(tech => `
                        <span class="tech-tag">${tech.trim()}</span>
                    `).join('')}
                </div>
            ` : ''}
            <div class="project-links">
                ${project.github ? `<a href="${project.github}" target="_blank" class="project-link">GitHub</a>` : ''}
                ${project.demo ? `<a href="${project.demo}" target="_blank" class="project-link">Live Demo</a>` : ''}
                <button class="project-delete" onclick="deleteProject(${index})">Delete</button>
            </div>
        </div>
    `).join('');
}

function showAddProjectModal() {
    document.getElementById('addProjectModal').classList.add('active');
}

function closeAddProjectModal() {
    document.getElementById('addProjectModal').classList.remove('active');
    document.getElementById('addProjectForm').reset();
}

function addProject(event) {
    event.preventDefault();
    const project = {
        name: document.getElementById('projectName').value,
        description: document.getElementById('projectDescription').value,
        technologies: document.getElementById('projectTech').value,
        github: document.getElementById('projectGithub').value,
        demo: document.getElementById('projectDemo').value,
        status: document.getElementById('projectStatus').value,
        dateAdded: new Date().toISOString().split('T')[0],
        dateCompleted: document.getElementById('projectStatus').value === 'Completed' ? 
            new Date().toISOString().split('T')[0] : null
    };

    appState.projects.push(project);
    saveToLocalStorage();
    closeAddProjectModal();
    renderProjects();
    renderDashboard();
}

function deleteProject(index) {
    if (confirm('Are you sure you want to delete this project?')) {
        appState.projects.splice(index, 1);
        saveToLocalStorage();
        renderProjects();
        renderDashboard();
    }
}

// ================================
// NOTES
// ================================
function renderNotes() {
    const container = document.getElementById('notesContainer');
    const topicFilter = document.getElementById('noteTopicFilter').value;
    const searchQuery = document.getElementById('noteSearch').value.toLowerCase();

    let filteredNotes = appState.notes.filter(note => {
        if (topicFilter !== 'all' && note.topic !== topicFilter) return false;
        if (searchQuery && !note.title.toLowerCase().includes(searchQuery) && 
            !note.content.toLowerCase().includes(searchQuery)) return false;
        return true;
    });

    if (filteredNotes.length === 0) {
        container.innerHTML = '<p class="empty-state">No notes yet. Click "Add Note" to start documenting!</p>';
        return;
    }

    container.innerHTML = filteredNotes.map((note, index) => `
        <div class="note-card">
            <div class="note-header">
                <h3 class="note-title">${note.title}</h3>
                <span class="note-topic">${note.topic}</span>
            </div>
            <p class="note-content">${note.content}</p>
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <span class="note-date">${formatDate(note.dateAdded)}</span>
                <button class="note-delete" onclick="deleteNote(${index})">Delete</button>
            </div>
        </div>
    `).join('');
}

function showAddNoteModal() {
    document.getElementById('addNoteModal').classList.add('active');
}

function closeAddNoteModal() {
    document.getElementById('addNoteModal').classList.remove('active');
    document.getElementById('addNoteForm').reset();
}

function addNote(event) {
    event.preventDefault();
    const note = {
        title: document.getElementById('noteTitle').value,
        topic: document.getElementById('noteTopic').value,
        content: document.getElementById('noteContent').value,
        dateAdded: new Date().toISOString().split('T')[0]
    };

    appState.notes.push(note);
    saveToLocalStorage();
    closeAddNoteModal();
    renderNotes();
}

function deleteNote(index) {
    if (confirm('Are you sure you want to delete this note?')) {
        appState.notes.splice(index, 1);
        saveToLocalStorage();
        renderNotes();
    }
}

// ================================
// EXPORT/IMPORT
// ================================
function exportData() {
    const dataStr = JSON.stringify(appState, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `webdev-tracker-backup-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
}

function importData() {
    document.getElementById('importFile').click();
}

function handleImportFile(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const imported = JSON.parse(e.target.result);
            if (confirm('This will replace all your current data. Are you sure?')) {
                appState = imported;
                saveToLocalStorage();
                location.reload();
            }
        } catch (error) {
            alert('Error importing file. Please check the file format.');
        }
    };
    reader.readAsText(file);
}

// ================================
// UTILITIES
// ================================
function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        if (event.target === modal) {
            modal.classList.remove('active');
        }
    });
}
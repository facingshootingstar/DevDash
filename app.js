// DevDash — GitHub Profile Visualizer
const LANG_COLORS = {
    JavaScript: '#f1e05a', TypeScript: '#3178c6', Python: '#3572A5', HTML: '#e34c26',
    CSS: '#563d7c', Java: '#b07219', Go: '#00ADD8', Rust: '#dea584',
    'C++': '#f34b7d', C: '#555555', Shell: '#89e051', Ruby: '#701516',
    PHP: '#4F5D95', Swift: '#F05138', Kotlin: '#A97BFF', Dart: '#00B4AB',
    Vue: '#41b883', Svelte: '#ff3e00', Jupyter: '#DA5B0B', null: '#555568',
};

async function loadProfile() {
    const username = document.getElementById('username-input').value.trim();
    if (!username) return;

    const dashboard = document.getElementById('dashboard');
    dashboard.style.display = 'block';
    dashboard.innerHTML = '<div class="loading">⏳ Loading profile...</div>';

    try {
        const [user, repos] = await Promise.all([
            fetch(`https://api.github.com/users/${username}`).then(r => r.json()),
            fetch(`https://api.github.com/users/${username}/repos?per_page=100&sort=updated`).then(r => r.json()),
        ]);

        if (user.message === 'Not Found') {
            dashboard.innerHTML = '<div class="loading">❌ User not found</div>';
            return;
        }

        renderDashboard(user, repos);
    } catch (e) {
        dashboard.innerHTML = `<div class="loading">❌ Error: ${e.message}</div>`;
    }
}

function renderDashboard(user, repos) {
    const dashboard = document.getElementById('dashboard');

    // Compute stats
    const totalStars = repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
    const totalForks = repos.reduce((sum, r) => sum + (r.forks_count || 0), 0);
    const languages = {};
    repos.forEach(r => { if (r.language) languages[r.language] = (languages[r.language] || 0) + 1; });
    const sortedLangs = Object.entries(languages).sort((a, b) => b[1] - a[1]);
    const totalLangCount = sortedLangs.reduce((s, [, c]) => s + c, 0);

    dashboard.innerHTML = `
        <!-- Profile -->
        <section class="profile-card">
            <img src="${user.avatar_url}" alt="${user.login}" class="profile-avatar">
            <div class="profile-info">
                <div class="profile-name">${user.name || user.login}</div>
                <div class="profile-login">@${user.login}</div>
                ${user.bio ? `<div class="profile-bio">${user.bio}</div>` : ''}
                <div class="profile-meta">
                    <span><b>${user.followers}</b> followers</span>
                    <span><b>${user.following}</b> following</span>
                    ${user.location ? `<span>📍 ${user.location}</span>` : ''}
                    ${user.blog ? `<span>🔗 <a href="${user.blog.startsWith('http') ? user.blog : 'https://'+user.blog}" target="_blank">${user.blog}</a></span>` : ''}
                </div>
            </div>
        </section>

        <!-- Stats -->
        <section class="stats-grid">
            <div class="stat-card"><div class="stat-value" style="color:var(--accent)">${repos.length}</div><div class="stat-label">Repositories</div></div>
            <div class="stat-card"><div class="stat-value" style="color:#f59e0b">⭐ ${totalStars}</div><div class="stat-label">Total Stars</div></div>
            <div class="stat-card"><div class="stat-value" style="color:#3b82f6">🔱 ${totalForks}</div><div class="stat-label">Total Forks</div></div>
            <div class="stat-card"><div class="stat-value" style="color:#a78bfa">${sortedLangs.length}</div><div class="stat-label">Languages</div></div>
        </section>

        <!-- Charts Row -->
        <section class="card-row">
            <div class="card card-flex">
                <h3 class="card-title">🎨 Language Distribution</h3>
                <div class="lang-bar">${sortedLangs.map(([lang, count]) => {
                    const pct = (count / totalLangCount * 100).toFixed(1);
                    return `<div class="lang-segment" style="width:${pct}%;background:${LANG_COLORS[lang] || '#555'}" title="${lang}: ${pct}%"></div>`;
                }).join('')}</div>
                <div class="lang-legend">${sortedLangs.slice(0, 8).map(([lang, count]) => `
                    <div class="lang-item">
                        <span class="lang-dot" style="background:${LANG_COLORS[lang] || '#555'}"></span>
                        ${lang} (${((count/totalLangCount)*100).toFixed(0)}%)
                    </div>
                `).join('')}</div>
            </div>
            <div class="card card-flex">
                <h3 class="card-title">📅 Recent Activity</h3>
                <div class="timeline">${repos.slice(0, 12).map(r => `
                    <div class="timeline-item">
                        <span class="timeline-dot"></span>
                        <span class="timeline-date">${new Date(r.updated_at).toLocaleDateString()}</span>
                        <span class="timeline-name">${r.name}</span>
                    </div>
                `).join('')}</div>
            </div>
        </section>

        <!-- Repos -->
        <section class="section">
            <h2 class="section-title">📂 Repositories <span class="count">(${repos.length})</span></h2>
            <div class="repo-grid">${repos.map(r => `
                <a href="${r.html_url}" target="_blank" class="repo-card" style="text-decoration:none">
                    <div class="repo-name">${r.name}</div>
                    <div class="repo-desc">${r.description || 'No description'}</div>
                    <div class="repo-footer">
                        ${r.language ? `<span class="repo-lang"><span class="lang-dot" style="background:${LANG_COLORS[r.language] || '#555'}"></span>${r.language}</span>` : ''}
                        <span>⭐ ${r.stargazers_count}</span>
                        <span>🔱 ${r.forks_count}</span>
                        <span>${new Date(r.updated_at).toLocaleDateString()}</span>
                    </div>
                </a>
            `).join('')}</div>
        </section>
    `;
}

// Auto-load on Enter
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('username-input').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') loadProfile();
    });
});

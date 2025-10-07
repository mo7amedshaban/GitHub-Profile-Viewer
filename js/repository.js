import { API_BASE_URL } from './config.js';

const loadingSpinner = document.getElementById('loadingSpinner');
const repositoryContent = document.getElementById('repositoryContent');
const errorMessage = document.getElementById('errorMessage');

// Get owner and repo from URL parameters
const urlParams = new URLSearchParams(window.location.search);
const owner = urlParams.get('owner');
const repo = urlParams.get('repo');

if (!owner || !repo) {
    window.location.href = 'index.html';
} else {
    document.getElementById('backToRepos').href = `repositories.html?username=${owner}`;
    loadRepository(owner, repo);
}

async function loadRepository(owner, repo) {
    try {
        loadingSpinner.classList.remove('d-none');
        repositoryContent.classList.add('d-none');
        errorMessage.classList.add('d-none');

        // Fetch repository data
        const response = await fetch(`${API_BASE_URL}/repos/${owner}/${repo}`);
        
        if (!response.ok) {
            throw new Error('Repository not found');
        }

        const repoData = await response.json();
        
        // Fetch languages data
        const languagesResponse = await fetch(`${API_BASE_URL}/repos/${owner}/${repo}/languages`);
        const languagesData = languagesResponse.ok ? await languagesResponse.json() : {};
        
        displayRepository(repoData, languagesData);
        
        loadingSpinner.classList.add('d-none');
        repositoryContent.classList.remove('d-none');

    } catch (error) {
        console.error('Error:', error);
        loadingSpinner.classList.add('d-none');
        errorMessage.textContent = 'Failed to load repository details. Please try again.';
        errorMessage.classList.remove('d-none');
    }
}

function displayRepository(repo, languages) {
    // Header
    document.getElementById('repoName').textContent = repo.name;
    document.getElementById('ownerLink').textContent = repo.owner.login;
    document.getElementById('ownerLink').href = `profile.html?username=${repo.owner.login}`;
    document.getElementById('githubLink').href = repo.html_url;
    document.getElementById('repoDescription').textContent = repo.description || 'No description available';

    // Topics
    const topicsContainer = document.getElementById('repoTopics');
    if (repo.topics && repo.topics.length > 0) {
        repo.topics.forEach(topic => {
            const badge = document.createElement('span');
            badge.className = 'badge bg-info';
            badge.textContent = topic;
            topicsContainer.appendChild(badge);
        });
    }

    // Language and metadata
    if (repo.language) {
        const languageBadge = document.getElementById('repoLanguage');
        languageBadge.textContent = repo.language;
        languageBadge.style.backgroundColor = getLanguageColor(repo.language);
    }

    if (repo.license) {
        document.getElementById('repoLicense').innerHTML = `<i class="bi bi-file-text"></i> ${repo.license.name}`;
    }

    const updatedDate = new Date(repo.updated_at).toLocaleDateString();
    document.getElementById('repoUpdated').innerHTML = `<i class="bi bi-clock"></i> Updated ${updatedDate}`;

    // Stats
    document.getElementById('starsCount').textContent = repo.stargazers_count;
    document.getElementById('forksCount').textContent = repo.forks_count;
    document.getElementById('watchersCount').textContent = repo.watchers_count;
    document.getElementById('issuesCount').textContent = repo.open_issues_count;

    // Repository Information
    document.getElementById('defaultBranch').textContent = repo.default_branch;
    document.getElementById('createdDate').textContent = new Date(repo.created_at).toLocaleDateString();
    document.getElementById('updatedDate').textContent = new Date(repo.updated_at).toLocaleDateString();
    document.getElementById('repoSize').textContent = `${(repo.size / 1024).toFixed(2)} MB`;

    if (repo.homepage) {
        document.getElementById('homepageContainer').classList.remove('d-none');
        document.getElementById('homepage').href = repo.homepage;
        document.getElementById('homepage').textContent = repo.homepage;
    }

    // Repository Settings
    document.getElementById('visibilityIcon').className = `bi ${repo.private ? 'bi-lock-fill' : 'bi-unlock-fill'}`;
    document.getElementById('visibility').textContent = repo.private ? 'Private Repository' : 'Public Repository';

    if (repo.fork && repo.parent) {
        document.getElementById('forkInfo').classList.remove('d-none');
        document.getElementById('parentRepo').href = repo.parent.html_url;
        document.getElementById('parentRepo').textContent = repo.parent.full_name;
    }

    document.getElementById('hasIssuesIcon').className = `bi ${repo.has_issues ? 'bi-check-circle-fill text-success' : 'bi-x-circle-fill text-danger'}`;
    document.getElementById('hasIssues').textContent = repo.has_issues ? 'Issues Enabled' : 'Issues Disabled';

    document.getElementById('hasWikiIcon').className = `bi ${repo.has_wiki ? 'bi-check-circle-fill text-success' : 'bi-x-circle-fill text-danger'}`;
    document.getElementById('hasWiki').textContent = repo.has_wiki ? 'Wiki Enabled' : 'Wiki Disabled';

    document.getElementById('hasDownloadsIcon').className = `bi ${repo.has_downloads ? 'bi-check-circle-fill text-success' : 'bi-x-circle-fill text-danger'}`;
    document.getElementById('hasDownloads').textContent = repo.has_downloads ? 'Downloads Enabled' : 'Downloads Disabled';

    // Languages
    displayLanguages(languages);
}

function displayLanguages(languages) {
    const languagesList = document.getElementById('languagesList');
    
    if (Object.keys(languages).length === 0) {
        languagesList.innerHTML = '<p class="text-muted mb-0">No language data available</p>';
        return;
    }

    // Calculate total bytes
    const totalBytes = Object.values(languages).reduce((sum, bytes) => sum + bytes, 0);

    // Create language bars
    Object.entries(languages)
        .sort((a, b) => b[1] - a[1])
        .forEach(([language, bytes]) => {
            const percentage = ((bytes / totalBytes) * 100).toFixed(1);
            const color = getLanguageColor(language);

            const languageDiv = document.createElement('div');
            languageDiv.className = 'mb-3';
            languageDiv.innerHTML = `
                <div class="d-flex justify-content-between mb-1">
                    <span><strong>${language}</strong></span>
                    <span>${percentage}%</span>
                </div>
                <div class="progress" style="height: 20px;">
                    <div class="progress-bar" role="progressbar" style="width: ${percentage}%; background-color: ${color};" 
                         aria-valuenow="${percentage}" aria-valuemin="0" aria-valuemax="100">
                    </div>
                </div>
            `;
            languagesList.appendChild(languageDiv);
        });
}

function getLanguageColor(language) {
    const colors = {
        'JavaScript': '#f1e05a',
        'Python': '#3572A5',
        'Java': '#b07219',
        'TypeScript': '#2b7489',
        'C++': '#f34b7d',
        'C': '#555555',
        'C#': '#178600',
        'PHP': '#4F5D95',
        'Ruby': '#701516',
        'Go': '#00ADD8',
        'Swift': '#ffac45',
        'Kotlin': '#F18E33',
        'Rust': '#dea584',
        'HTML': '#e34c26',
        'CSS': '#563d7c',
        'Shell': '#89e051',
        'Dart': '#00B4AB',
        'Vue': '#41b883',
        'React': '#61dafb'
    };
    return colors[language] || '#6c757d';
}

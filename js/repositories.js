import { API_BASE_URL } from './config.js';

const loadingSpinner = document.getElementById('loadingSpinner');
const repositoriesContent = document.getElementById('repositoriesContent');
const repositoriesList = document.getElementById('repositoriesList');
const errorMessage = document.getElementById('errorMessage');
const noResults = document.getElementById('noResults');
const searchInput = document.getElementById('searchInput');
const sortSelect = document.getElementById('sortSelect');

let allRepositories = [];
let filteredRepositories = [];

// Get username from URL parameters
const urlParams = new URLSearchParams(window.location.search);
const username = urlParams.get('username');

if (!username) {
    window.location.href = 'index.html';
} else {
    document.getElementById('username').textContent = username;
    document.getElementById('backToProfile').href = `profile.html?username=${username}`;
    loadRepositories(username);
}

// Event listeners
searchInput.addEventListener('input', filterAndDisplayRepositories);
sortSelect.addEventListener('change', filterAndDisplayRepositories);

async function loadRepositories(username) {
    try {
        loadingSpinner.classList.remove('d-none');
        repositoriesContent.classList.add('d-none');
        errorMessage.classList.add('d-none');

        // Fetch all repositories (handle pagination if needed)
        const response = await fetch(`${API_BASE_URL}/users/${username}/repos?per_page=100&sort=updated`);
        
        if (!response.ok) {
            throw new Error('Failed to load repositories');
        }

        allRepositories = await response.json();
        filteredRepositories = [...allRepositories];
        
        displayRepositories(filteredRepositories);
        
        loadingSpinner.classList.add('d-none');
        repositoriesContent.classList.remove('d-none');

    } catch (error) {
        console.error('Error:', error);
        loadingSpinner.classList.add('d-none');
        errorMessage.textContent = 'Failed to load repositories. Please try again.';
        errorMessage.classList.remove('d-none');
    }
}

function filterAndDisplayRepositories() {
    const searchTerm = searchInput.value.toLowerCase();
    const sortBy = sortSelect.value;

    // Filter repositories
    filteredRepositories = allRepositories.filter(repo => 
        repo.name.toLowerCase().includes(searchTerm) || 
        (repo.description && repo.description.toLowerCase().includes(searchTerm))
    );

    // Sort repositories
    filteredRepositories.sort((a, b) => {
        switch (sortBy) {
            case 'stars':
                return b.stargazers_count - a.stargazers_count;
            case 'forks':
                return b.forks_count - a.forks_count;
            case 'name':
                return a.name.localeCompare(b.name);
            case 'updated':
            default:
                return new Date(b.updated_at) - new Date(a.updated_at);
        }
    });

    displayRepositories(filteredRepositories);
}

function displayRepositories(repositories) {
    repositoriesList.innerHTML = '';

    if (repositories.length === 0) {
        noResults.classList.remove('d-none');
        return;
    }

    noResults.classList.add('d-none');

    repositories.forEach(repo => {
        const repoCard = createRepositoryCard(repo);
        repositoriesList.appendChild(repoCard);
    });
}

function createRepositoryCard(repo) {
    const col = document.createElement('div');
    col.className = 'col-md-6 col-lg-4 mb-4';

    const languageColor = getLanguageColor(repo.language);
    const updatedDate = new Date(repo.updated_at).toLocaleDateString();

    col.innerHTML = `
        <div class="card h-100 shadow-sm repo-card">
            <div class="card-body">
                <h5 class="card-title">
                    <a href="repository.html?owner=${repo.owner.login}&repo=${repo.name}" class="text-decoration-none">
                        <i class="bi bi-book"></i> ${repo.name}
                    </a>
                </h5>
                <p class="card-text text-muted small">${repo.description || 'No description available'}</p>
                
                <div class="d-flex flex-wrap gap-2 mb-2">
                    ${repo.language ? `
                        <span class="badge" style="background-color: ${languageColor};">
                            ${repo.language}
                        </span>
                    ` : ''}
                    ${repo.fork ? '<span class="badge bg-secondary"><i class="bi bi-bezier2"></i> Fork</span>' : ''}
                </div>

                <div class="d-flex justify-content-between align-items-center">
                    <div class="d-flex gap-3 small text-muted">
                        <span><i class="bi bi-star-fill text-warning"></i> ${repo.stargazers_count}</span>
                        <span><i class="bi bi-bezier2"></i> ${repo.forks_count}</span>
                    </div>
                    <small class="text-muted">Updated: ${updatedDate}</small>
                </div>
            </div>
            <div class="card-footer bg-transparent">
                <a href="${repo.html_url}" target="_blank" class="btn btn-sm btn-outline-primary w-100">
                    <i class="bi bi-github"></i> View on GitHub
                </a>
            </div>
        </div>
    `;

    return col;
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

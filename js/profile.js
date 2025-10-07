import { API_BASE_URL } from './config.js';

const loadingSpinner = document.getElementById('loadingSpinner');
const profileContent = document.getElementById('profileContent');
const errorMessage = document.getElementById('errorMessage');

// Get username from URL parameters
const urlParams = new URLSearchParams(window.location.search);
const username = urlParams.get('username');

if (!username) {
    window.location.href = 'index.html';
} else {
    loadUserProfile(username);
}

async function loadUserProfile(username) {
    try {
        loadingSpinner.classList.remove('d-none');
        profileContent.classList.add('d-none');
        errorMessage.classList.add('d-none');

        const response = await fetch(`${API_BASE_URL}/users/${username}`);
        
        if (!response.ok) {
            throw new Error('User not found');
        }

        const userData = await response.json();
        displayUserProfile(userData);

    } catch (error) {
        console.error('Error:', error);
        loadingSpinner.classList.add('d-none');
        errorMessage.textContent = 'Failed to load user profile. Please try again.';
        errorMessage.classList.remove('d-none');
    }
}

function displayUserProfile(user) {
    // Profile Header
    document.getElementById('userAvatar').src = user.avatar_url;
    document.getElementById('userName').textContent = user.name || user.login;
    document.getElementById('userLogin').textContent = `@${user.login}`;
    document.getElementById('userBio').textContent = user.bio || 'No bio available';

    // User Details
    if (user.location) {
        document.getElementById('userLocation').innerHTML = `<i class="bi bi-geo-alt-fill"></i> ${user.location}`;
    }
    if (user.email) {
        document.getElementById('userEmail').innerHTML = `<i class="bi bi-envelope-fill"></i> ${user.email}`;
    }
    if (user.blog) {
        document.getElementById('userBlog').innerHTML = `<i class="bi bi-link-45deg"></i> <a href="${user.blog}" target="_blank">${user.blog}</a>`;
    }
    if (user.twitter_username) {
        document.getElementById('userTwitter').innerHTML = `<i class="bi bi-twitter"></i> @${user.twitter_username}`;
    }

    // Counts
    document.getElementById('followersCount').textContent = user.followers;
    document.getElementById('followingCount').textContent = user.following;
    document.getElementById('reposCount').textContent = user.public_repos;

    // Stats with Progress Bars
    document.getElementById('statsRepos').textContent = user.public_repos;
    document.getElementById('statsFollowers').textContent = user.followers;
    document.getElementById('statsGists').textContent = user.public_gists;

    // Calculate progress bar widths (relative to max values)
    const maxRepos = Math.max(user.public_repos, 100);
    const maxFollowers = Math.max(user.followers, 100);
    const maxGists = Math.max(user.public_gists, 50);

    document.getElementById('reposProgress').style.width = `${(user.public_repos / maxRepos) * 100}%`;
    document.getElementById('followersProgress').style.width = `${(user.followers / maxFollowers) * 100}%`;
    document.getElementById('gistsProgress').style.width = `${(user.public_gists / maxGists) * 100}%`;

    // Navigation Links
    document.getElementById('reposLink').href = `repositories.html?username=${user.login}`;
    document.getElementById('followersLink').href = `followers.html?username=${user.login}`;
    document.getElementById('githubLink').href = user.html_url;

    // Show profile content
    loadingSpinner.classList.add('d-none');
    profileContent.classList.remove('d-none');
}

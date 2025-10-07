import { API_BASE_URL, ITEMS_PER_PAGE } from './config.js';

const loadingSpinner = document.getElementById('loadingSpinner');
const followersContent = document.getElementById('followersContent');
const followersList = document.getElementById('followersList');
const errorMessage = document.getElementById('errorMessage');
const noResults = document.getElementById('noResults');
const paginationNav = document.getElementById('paginationNav');
const pagination = document.getElementById('pagination');

let allFollowers = [];
let currentPage = 1;
let totalPages = 1;

// Get username from URL parameters
const urlParams = new URLSearchParams(window.location.search);
const username = urlParams.get('username');

if (!username) {
    window.location.href = 'index.html';
} else {
    document.getElementById('username').textContent = username;
    document.getElementById('backToProfile').href = `profile.html?username=${username}`;
    loadFollowers(username);
}

async function loadFollowers(username) {
    try {
        loadingSpinner.classList.remove('d-none');
        followersContent.classList.add('d-none');
        errorMessage.classList.add('d-none');

        // First, get user data to know total followers count
        const userResponse = await fetch(`${API_BASE_URL}/users/${username}`);
        if (!userResponse.ok) {
            throw new Error('Failed to load user data');
        }
        const userData = await userResponse.json();
        document.getElementById('totalFollowers').textContent = userData.followers;

        // Fetch all followers (handle pagination)
        allFollowers = [];
        let page = 1;
        let hasMore = true;

        while (hasMore) {
            const response = await fetch(`${API_BASE_URL}/users/${username}/followers?per_page=100&page=${page}`);
            
            if (!response.ok) {
                throw new Error('Failed to load followers');
            }

            const followers = await response.json();
            
            if (followers.length === 0) {
                hasMore = false;
            } else {
                allFollowers = allFollowers.concat(followers);
                page++;
                
                // Limit to prevent too many requests
                if (page > 10) {
                    hasMore = false;
                }
            }
        }

        totalPages = Math.ceil(allFollowers.length / ITEMS_PER_PAGE);
        
        displayFollowers();
        setupPagination();
        
        loadingSpinner.classList.add('d-none');
        followersContent.classList.remove('d-none');

    } catch (error) {
        console.error('Error:', error);
        loadingSpinner.classList.add('d-none');
        errorMessage.textContent = 'Failed to load followers. Please try again.';
        errorMessage.classList.remove('d-none');
    }
}

function displayFollowers() {
    followersList.innerHTML = '';

    if (allFollowers.length === 0) {
        noResults.classList.remove('d-none');
        paginationNav.classList.add('d-none');
        return;
    }

    noResults.classList.add('d-none');

    // Calculate start and end indices for current page
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = Math.min(startIndex + ITEMS_PER_PAGE, allFollowers.length);
    const followersToDisplay = allFollowers.slice(startIndex, endIndex);

    followersToDisplay.forEach(follower => {
        const followerCard = createFollowerCard(follower);
        followersList.appendChild(followerCard);
    });
}

function createFollowerCard(follower) {
    const col = document.createElement('div');
    col.className = 'col-md-6 col-lg-4 col-xl-3 mb-4';

    col.innerHTML = `
        <div class="card h-100 shadow-sm follower-card text-center">
            <div class="card-body">
                <img src="${follower.avatar_url}" alt="${follower.login}" class="rounded-circle mb-3" style="width: 100px; height: 100px;">
                <h5 class="card-title">
                    <a href="profile.html?username=${follower.login}" class="text-decoration-none">
                        ${follower.login}
                    </a>
                </h5>
                <p class="text-muted small mb-2">
                    <i class="bi bi-person-badge"></i> ${follower.type}
                </p>
                <div class="d-grid gap-2">
                    <a href="profile.html?username=${follower.login}" class="btn btn-sm btn-primary">
                        <i class="bi bi-eye"></i> View Profile
                    </a>
                    <a href="${follower.html_url}" target="_blank" class="btn btn-sm btn-outline-secondary">
                        <i class="bi bi-github"></i> GitHub
                    </a>
                </div>
            </div>
        </div>
    `;

    return col;
}

function setupPagination() {
    if (totalPages <= 1) {
        paginationNav.classList.add('d-none');
        return;
    }

    paginationNav.classList.remove('d-none');
    pagination.innerHTML = '';

    // Previous button
    const prevLi = document.createElement('li');
    prevLi.className = `page-item ${currentPage === 1 ? 'disabled' : ''}`;
    prevLi.innerHTML = `
        <a class="page-link" href="#" data-page="${currentPage - 1}">
            <i class="bi bi-chevron-left"></i> Previous
        </a>
    `;
    pagination.appendChild(prevLi);

    // Page numbers
    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage < maxVisiblePages - 1) {
        startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    if (startPage > 1) {
        const firstLi = document.createElement('li');
        firstLi.className = 'page-item';
        firstLi.innerHTML = `<a class="page-link" href="#" data-page="1">1</a>`;
        pagination.appendChild(firstLi);

        if (startPage > 2) {
            const ellipsisLi = document.createElement('li');
            ellipsisLi.className = 'page-item disabled';
            ellipsisLi.innerHTML = `<span class="page-link">...</span>`;
            pagination.appendChild(ellipsisLi);
        }
    }

    for (let i = startPage; i <= endPage; i++) {
        const pageLi = document.createElement('li');
        pageLi.className = `page-item ${i === currentPage ? 'active' : ''}`;
        pageLi.innerHTML = `<a class="page-link" href="#" data-page="${i}">${i}</a>`;
        pagination.appendChild(pageLi);
    }

    if (endPage < totalPages) {
        if (endPage < totalPages - 1) {
            const ellipsisLi = document.createElement('li');
            ellipsisLi.className = 'page-item disabled';
            ellipsisLi.innerHTML = `<span class="page-link">...</span>`;
            pagination.appendChild(ellipsisLi);
        }

        const lastLi = document.createElement('li');
        lastLi.className = 'page-item';
        lastLi.innerHTML = `<a class="page-link" href="#" data-page="${totalPages}">${totalPages}</a>`;
        pagination.appendChild(lastLi);
    }

    // Next button
    const nextLi = document.createElement('li');
    nextLi.className = `page-item ${currentPage === totalPages ? 'disabled' : ''}`;
    nextLi.innerHTML = `
        <a class="page-link" href="#" data-page="${currentPage + 1}">
            Next <i class="bi bi-chevron-right"></i>
        </a>
    `;
    pagination.appendChild(nextLi);

    // Add click event listeners
    pagination.querySelectorAll('a.page-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const page = parseInt(e.currentTarget.dataset.page);
            if (page && page !== currentPage && page >= 1 && page <= totalPages) {
                currentPage = page;
                displayFollowers();
                setupPagination();
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        });
    });
}

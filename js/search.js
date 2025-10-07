import { API_BASE_URL } from './config.js';

const searchForm = document.getElementById('searchForm');
const usernameInput = document.getElementById('username');
const errorMessage = document.getElementById('errorMessage');

searchForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const username = usernameInput.value.trim();
    
    if (!username) {
        showError('Please enter a username');
        return;
    }

    try {
        // Hide previous errors
        errorMessage.classList.add('d-none');
        
        // Fetch user data from GitHub API
        const response = await fetch(`${API_BASE_URL}/users/${username}`);
        
        if (!response.ok) {
            if (response.status === 404) {
                showError('User not found. Please check the username and try again.');
            } else {
                showError('An error occurred. Please try again later.');
            }
            return;
        }
        
        const userData = await response.json();
        
        // Store user data in sessionStorage
        sessionStorage.setItem('currentUser', JSON.stringify(userData));
        
        // Redirect to profile page
        window.location.href = `profile.html?username=${username}`;
        
    } catch (error) {
        console.error('Error:', error);
        showError('Network error. Please check your connection and try again.');
    }
});

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.remove('d-none');
}

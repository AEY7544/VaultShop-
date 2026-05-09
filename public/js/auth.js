// Authentication utilities
class Auth {
    constructor() {
        this.baseURL = '/api';
        this.csrfToken = null;
        this.user = null;
        this.ready = this.initialize();
    }

    async initialize() {
        await this.checkAuthStatus();
        return this.user;
    }

    // Check if user is logged in
    async checkAuthStatus() {
        try {
            const response = await fetch(`${this.baseURL}/auth/profile`, {
                credentials: 'include'
            });

            if (response.ok) {
                const data = await response.json();
                this.user = data.user;
            } else {
                this.user = null;
            }
        } catch (error) {
            console.error('Auth check failed:', error);
            this.user = null;
        }

        this.updateUI();
    }

    // Update UI based on auth status
    updateUI() {
        const authLinks = document.getElementById('auth-links');
        const adminLink = document.getElementById('admin-link');

        if (!authLinks) return;

        if (this.user) {
            authLinks.innerHTML = `
                <span class="nav-user">Welcome, ${this.user.username}</span>
                <button id="logout-btn" class="btn logout-btn">Logout</button>
            `;
            const logoutBtn = document.getElementById('logout-btn');
            if (logoutBtn) {
                logoutBtn.addEventListener('click', () => this.logout());
            }
            if (adminLink) {
                adminLink.style.display = this.user.role === 'admin' ? 'block' : 'none';
            }
        } else {
            authLinks.innerHTML = `
                <a href="/login">Login</a>
                <a href="/register">Register</a>
            `;
            if (adminLink) {
                adminLink.style.display = 'none';
            }
        }
    }

    // Logout
    async logout() {
        try {
            const csrfToken = await this.getCsrfToken();
            await fetch(`${this.baseURL}/auth/logout`, {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'CSRF-Token': csrfToken
                }
            });
            this.user = null;
            this.updateUI();
            window.location.href = '/';
        } catch (error) {
            console.error('Logout failed:', error);
        }
    }

    // Get CSRF token
    async getCsrfToken() {
        if (this.csrfToken) {
            return this.csrfToken;
        }

        try {
            const response = await fetch(`${this.baseURL}/csrf-token`, {
                credentials: 'include'
            });

            if (!response.ok) {
                throw new Error('Unable to retrieve CSRF token');
            }

            const data = await response.json();
            this.csrfToken = data.csrfToken;
            return data.csrfToken;
        } catch (error) {
            console.error('Failed to get CSRF token:', error);
            throw error;
        }
    }
}

// Global auth instance
const auth = new Auth();
window.auth = auth;
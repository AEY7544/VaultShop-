// Login functionality
document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const messageDiv = document.getElementById('message');
    
    try {
        const csrfToken = await auth.getCsrfToken();
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'CSRF-Token': csrfToken
            },
            credentials: 'include',
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            messageDiv.innerHTML = '<div class="message success">Login successful! Redirecting...</div>';
            setTimeout(() => {
                window.location.href = '/';
            }, 1000);
        } else {
            const detail = data.errors ? data.errors.map(e => e.msg).join('<br>') : data.message;
            messageDiv.innerHTML = `<div class="message error">${detail}</div>`;
        }
    } catch (error) {
        console.error('Login error:', error);
        messageDiv.innerHTML = '<div class="message error">Login failed. Please try again.</div>';
    }
});
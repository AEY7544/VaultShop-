// Register functionality
document.getElementById('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const messageDiv = document.getElementById('message');
    
    try {
        const csrfToken = await auth.getCsrfToken();
        const response = await fetch('/api/auth/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'CSRF-Token': csrfToken
            },
            credentials: 'include',
            body: JSON.stringify({ username, email, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            messageDiv.innerHTML = '<div class="message success">Registration successful! Redirecting to login...</div>';
            setTimeout(() => {
                window.location.href = '/login';
            }, 1000);
        } else {
            const detail = data.errors ? data.errors.map(e => e.msg).join('<br>') : data.message;
            messageDiv.innerHTML = `<div class="message error">${detail}</div>`;
        }
    } catch (error) {
        console.error('Registration error:', error);
        messageDiv.innerHTML = '<div class="message error">Registration failed. Please try again.</div>';
    }
});
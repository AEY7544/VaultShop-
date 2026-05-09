// Orders page functionality
document.addEventListener('DOMContentLoaded', async () => {
    await auth.ready;
    if (!auth.user) {
        window.location.href = '/login';
        return;
    }
    loadOrders();
});

async function loadOrders() {
    const loading = document.getElementById('loading');
    const error = document.getElementById('error');
    const ordersList = document.getElementById('orders-list');
    
    try {
        loading.style.display = 'block';
        error.style.display = 'none';
        
        const response = await fetch('/api/orders', {
            credentials: 'include'
        });
        const data = await response.json();
        
        if (response.ok) {
            displayOrders(data.orders);
        } else {
            throw new Error(data.message);
        }
    } catch (err) {
        console.error('Failed to load orders:', err);
        error.textContent = 'Failed to load orders. Please try again.';
        error.style.display = 'block';
    } finally {
        loading.style.display = 'none';
    }
}

function displayOrders(orders) {
    const ordersList = document.getElementById('orders-list');
    
    if (orders.length === 0) {
        ordersList.innerHTML = '<p>You have no orders yet.</p>';
        return;
    }
    
    ordersList.innerHTML = orders.map(order => `
        <div class="order-card">
            <div class="order-header">
                <h3>Order #${order._id.slice(-8)}</h3>
                <span class="order-status status-${order.status}">${order.status}</span>
            </div>
            <div class="order-items">
                ${order.products.map(item => `
                    <div class="order-item">
                        <span>${escapeHtml(item.product.name)} (x${item.quantity})</span>
                        <span>$${item.price.toFixed(2)} each</span>
                    </div>
                `).join('')}
            </div>
            <div class="order-total">
                <strong>Total: $${order.totalAmount.toFixed(2)}</strong>
            </div>
            <div class="order-date">
                Ordered on: ${new Date(order.createdAt).toLocaleDateString()}
            </div>
        </div>
    `).join('');
}

// Utility function to escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
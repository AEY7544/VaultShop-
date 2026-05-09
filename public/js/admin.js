// Admin panel functionality
document.addEventListener('DOMContentLoaded', async () => {
    await auth.ready;
    if (!auth.user || auth.user.role !== 'admin') {
        window.location.href = '/';
        return;
    }
    
    loadProducts();
    loadOrders();
    
    // Modal functionality
    const modal = document.getElementById('product-modal');
    const closeBtn = document.querySelector('.close');
    
    document.getElementById('add-product-btn').addEventListener('click', () => {
        document.getElementById('modal-title').textContent = 'Add Product';
        document.getElementById('product-form').reset();
        document.getElementById('product-id').value = '';
        modal.style.display = 'block';
    });
    
    closeBtn.addEventListener('click', () => {
        modal.style.display = 'none';
    });
    
    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });
    
    // Product form submission
    document.getElementById('product-form').addEventListener('submit', saveProduct);
});

function showTab(tabName, event) {
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.style.display = 'none';
    });
    
    // Remove active class from all buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected tab
    document.getElementById(tabName + '-tab').style.display = 'block';
    if (event && event.target) {
        event.target.classList.add('active');
    }
}

async function loadProducts() {
    try {
        const response = await fetch('/api/products', {
            credentials: 'include'
        });
        const data = await response.json();
        
        if (response.ok) {
            displayAdminProducts(data.products);
        }
    } catch (error) {
        console.error('Failed to load products:', error);
    }
}

function displayAdminProducts(products) {
    const productsList = document.getElementById('products-list');
    
    productsList.innerHTML = products.map(product => `
        <div class="admin-product-item">
            <div>
                <h4>${escapeHtml(product.name)}</h4>
                <p>$${product.price.toFixed(2)} - Stock: ${product.stock}</p>
            </div>
            <div>
                <button class="btn" onclick="editProduct('${product._id}')">Edit</button>
                <button class="btn" onclick="deleteProduct('${product._id}')">Delete</button>
            </div>
        </div>
    `).join('');
}

async function loadOrders() {
    try {
        const response = await fetch('/api/orders', {
            credentials: 'include'
        });
        const data = await response.json();
        
        if (response.ok) {
            displayAdminOrders(data.orders);
        }
    } catch (error) {
        console.error('Failed to load orders:', error);
    }
}

function displayAdminOrders(orders) {
    const ordersList = document.getElementById('orders-list');
    
    ordersList.innerHTML = orders.map(order => `
        <div class="order-card">
            <div class="order-header">
                <h3>Order #${order._id.slice(-8)} - ${order.user.username || 'User'}</h3>
                <select onchange="updateOrderStatus('${order._id}', this.value)">
                    <option value="pending" ${order.status === 'pending' ? 'selected' : ''}>Pending</option>
                    <option value="processing" ${order.status === 'processing' ? 'selected' : ''}>Processing</option>
                    <option value="shipped" ${order.status === 'shipped' ? 'selected' : ''}>Shipped</option>
                    <option value="delivered" ${order.status === 'delivered' ? 'selected' : ''}>Delivered</option>
                    <option value="cancelled" ${order.status === 'cancelled' ? 'selected' : ''}>Cancelled</option>
                </select>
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
        </div>
    `).join('');
}

async function editProduct(productId) {
    try {
        const response = await fetch(`/api/products/${productId}`, {
            credentials: 'include'
        });
        const data = await response.json();
        
        if (response.ok) {
            const product = data.product;
            document.getElementById('modal-title').textContent = 'Edit Product';
            document.getElementById('product-id').value = product._id;
            document.getElementById('product-name').value = product.name;
            document.getElementById('product-description').value = product.description;
            document.getElementById('product-price').value = product.price;
            document.getElementById('product-category').value = product.category;
            document.getElementById('product-stock').value = product.stock;
            document.getElementById('product-modal').style.display = 'block';
        }
    } catch (error) {
        console.error('Failed to load product:', error);
    }
}

async function saveProduct(e) {
    e.preventDefault();
    
    const productId = document.getElementById('product-id').value;
    const productData = {
        name: document.getElementById('product-name').value,
        description: document.getElementById('product-description').value,
        price: parseFloat(document.getElementById('product-price').value),
        category: document.getElementById('product-category').value,
        stock: parseInt(document.getElementById('product-stock').value)
    };
    
    try {
        const csrfToken = await auth.getCsrfToken();
        const url = productId ? `/api/products/${productId}` : '/api/products';
        const method = productId ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method,
            headers: {
                'Content-Type': 'application/json',
                'CSRF-Token': csrfToken
            },
            credentials: 'include',
            body: JSON.stringify(productData)
        });
        
        if (response.ok) {
            document.getElementById('product-modal').style.display = 'none';
            loadProducts();
        } else {
            const data = await response.json();
            alert(data.message);
        }
    } catch (error) {
        console.error('Save product error:', error);
        alert('Failed to save product.');
    }
}

async function deleteProduct(productId) {
    if (!confirm('Are you sure you want to delete this product?')) return;
    
    try {
        const csrfToken = await auth.getCsrfToken();
        const response = await fetch(`/api/products/${productId}`, {
            method: 'DELETE',
            headers: {
                'CSRF-Token': csrfToken
            },
            credentials: 'include'
        });
        
        if (response.ok) {
            loadProducts();
        } else {
            const data = await response.json();
            alert(data.message);
        }
    } catch (error) {
        console.error('Delete product error:', error);
        alert('Failed to delete product.');
    }
}

async function updateOrderStatus(orderId, status) {
    try {
        const csrfToken = await auth.getCsrfToken();
        const response = await fetch(`/api/orders/${orderId}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'CSRF-Token': csrfToken
            },
            credentials: 'include',
            body: JSON.stringify({ status })
        });
        
        if (!response.ok) {
            const data = await response.json();
            alert(data.message);
            loadOrders(); // Reload to revert select
        }
    } catch (error) {
        console.error('Update order status error:', error);
        alert('Failed to update order status.');
        loadOrders();
    }
}

// Utility function to escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
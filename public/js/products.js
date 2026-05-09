// Products page functionality
document.addEventListener('DOMContentLoaded', () => {
    loadProducts();
});

async function loadProducts() {
    const loading = document.getElementById('loading');
    const error = document.getElementById('error');
    const productsGrid = document.getElementById('products-grid');
    
    try {
        loading.style.display = 'block';
        error.style.display = 'none';
        
        const response = await fetch('/api/products');
        const data = await response.json();
        
        if (response.ok) {
            displayProducts(data.products);
        } else {
            throw new Error(data.message);
        }
    } catch (err) {
        console.error('Failed to load products:', err);
        error.textContent = 'Failed to load products. Please try again.';
        error.style.display = 'block';
    } finally {
        loading.style.display = 'none';
    }
}

function displayProducts(products) {
    const productsGrid = document.getElementById('products-grid');
    
    if (products.length === 0) {
        productsGrid.innerHTML = '<p>No products available.</p>';
        return;
    }
    
    productsGrid.innerHTML = products.map(product => `
        <div class="product-card">
            <img src="${product.imageUrl || '/images/placeholder.jpg'}" alt="${product.name}">
            <div class="product-info">
                <h3>${escapeHtml(product.name)}</h3>
                <p>${escapeHtml(product.description)}</p>
                <div class="product-price">$${product.price.toFixed(2)}</div>
                <div class="product-actions">
                    <button class="btn" onclick="addToCart('${product._id}')">Add to Cart</button>
                </div>
            </div>
        </div>
    `).join('');
}

async function addToCart(productId) {
    if (!auth.user) {
        window.location.href = '/login';
        return;
    }
    
    try {
        const csrfToken = await auth.getCsrfToken();
        const response = await fetch('/api/cart/add', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'CSRF-Token': csrfToken
            },
            credentials: 'include',
            body: JSON.stringify({ productId })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            alert('Product added to cart!');
        } else {
            alert(data.message);
        }
    } catch (error) {
        console.error('Add to cart error:', error);
        alert('Failed to add product to cart.');
    }
}

// Utility function to escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
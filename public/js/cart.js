// Cart page functionality
document.addEventListener('DOMContentLoaded', async () => {
    await auth.ready;
    if (!auth.user) {
        window.location.href = '/login';
        return;
    }
    loadCart();
});

async function loadCart() {
    const loading = document.getElementById('loading');
    const error = document.getElementById('error');
    const cartItems = document.getElementById('cart-items');
    const cartTotal = document.getElementById('cart-total');
    const emptyCart = document.getElementById('empty-cart');
    
    try {
        loading.style.display = 'block';
        error.style.display = 'none';
        
        const response = await fetch('/api/cart', {
            credentials: 'include'
        });
        const data = await response.json();
        
        if (response.ok) {
            displayCart(data.cart);
        } else {
            throw new Error(data.message);
        }
    } catch (err) {
        console.error('Failed to load cart:', err);
        error.textContent = 'Failed to load cart. Please try again.';
        error.style.display = 'block';
    } finally {
        loading.style.display = 'none';
    }
}

function displayCart(cart) {
    const cartItems = document.getElementById('cart-items');
    const cartTotal = document.getElementById('cart-total');
    const emptyCart = document.getElementById('empty-cart');
    
    if (!cart || cart.items.length === 0) {
        cartItems.innerHTML = '';
        cartTotal.style.display = 'none';
        emptyCart.style.display = 'block';
        return;
    }
    
    emptyCart.style.display = 'none';
    cartTotal.style.display = 'block';
    
    let total = 0;
    cartItems.innerHTML = cart.items.map(item => {
        const itemTotal = item.product.price * item.quantity;
        total += itemTotal;
        return `
            <div class="cart-item">
                <img src="${item.product.imageUrl || '/images/placeholder.jpg'}" alt="${item.product.name}">
                <div class="cart-item-details">
                    <h3>${escapeHtml(item.product.name)}</h3>
                    <p>$${item.product.price.toFixed(2)} each</p>
                    <div class="cart-quantity">
                        <button class="quantity-btn" onclick="updateQuantity('${item.product._id}', ${item.quantity - 1})">-</button>
                        <span>Quantity: ${item.quantity}</span>
                        <button class="quantity-btn" onclick="updateQuantity('${item.product._id}', ${item.quantity + 1})">+</button>
                    </div>
                    <p>Total: $${itemTotal.toFixed(2)}</p>
                    <button class="btn" onclick="removeFromCart('${item.product._id}')">Remove</button>
                </div>
            </div>
        `;
    }).join('');
    
    document.getElementById('total-amount').textContent = total.toFixed(2);
    
    // Add checkout button event listener
    document.getElementById('checkout-btn').addEventListener('click', checkout);
}

async function updateQuantity(productId, newQuantity) {
    if (newQuantity < 1) return;
    
    try {
        const csrfToken = await auth.getCsrfToken();
        const response = await fetch(`/api/cart/item/${productId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'CSRF-Token': csrfToken
            },
            credentials: 'include',
            body: JSON.stringify({ quantity: newQuantity })
        });
        
        if (response.ok) {
            loadCart();
        } else {
            const data = await response.json();
            alert(data.message);
        }
    } catch (error) {
        console.error('Update quantity error:', error);
        alert('Failed to update quantity.');
    }
}

async function removeFromCart(productId) {
    try {
        const csrfToken = await auth.getCsrfToken();
        const response = await fetch(`/api/cart/item/${productId}`, {
            method: 'DELETE',
            headers: {
                'CSRF-Token': csrfToken
            },
            credentials: 'include'
        });
        
        if (response.ok) {
            loadCart();
        } else {
            const data = await response.json();
            alert(data.message);
        }
    } catch (error) {
        console.error('Remove from cart error:', error);
        alert('Failed to remove item from cart.');
    }
}

async function checkout() {
    // Simple checkout - in real app, would have proper checkout flow
    const shippingAddress = {
        street: prompt('Street address:'),
        city: prompt('City:'),
        state: prompt('State:'),
        zipCode: prompt('Zip code:'),
        country: prompt('Country:')
    };
    
    if (!shippingAddress.street || !shippingAddress.city || !shippingAddress.zipCode) {
        alert('Please provide complete shipping address.');
        return;
    }
    
    try {
        const csrfToken = await auth.getCsrfToken();
        const response = await fetch('/api/orders', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'CSRF-Token': csrfToken
            },
            credentials: 'include',
            body: JSON.stringify({ shippingAddress })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            alert('Order placed successfully!');
            window.location.href = '/orders';
        } else {
            alert(data.message);
        }
    } catch (error) {
        console.error('Checkout error:', error);
        alert('Failed to place order.');
    }
}

// Utility function to escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
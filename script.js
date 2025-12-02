// ============================================
// GALAXY DARK MODE TOGGLE
// ============================================
function initThemeToggle() {
  const themeToggle = document.getElementById('theme-toggle');
  const themeIcon = document.getElementById('theme-icon');
  const htmlElement = document.documentElement;
  
  // Check for saved theme preference or default to 'light'
  const currentTheme = localStorage.getItem('theme') || 'light';
  htmlElement.classList.toggle('dark', currentTheme === 'dark');
  updateThemeIcon(currentTheme);
  
  if (themeToggle) {
    themeToggle.addEventListener('click', function() {
      const isDark = htmlElement.classList.toggle('dark');
      const newTheme = isDark ? 'dark' : 'light';
      localStorage.setItem('theme', newTheme);
      updateThemeIcon(newTheme);
      
      // Add a pulse animation
      this.style.transform = 'scale(0.9)';
      setTimeout(() => {
        this.style.transform = 'scale(1)';
      }, 100);
    });
  }
  
  function updateThemeIcon(theme) {
    if (themeIcon) {
      themeIcon.textContent = theme === 'dark' ? 'light_mode' : 'dark_mode';
    }
  }
}

// ============================================
// CART MANAGEMENT SYSTEM
// ============================================
let cart = JSON.parse(localStorage.getItem('cart')) || [];

function updateCartCount() {
  const cartBadges = document.querySelectorAll('.cart-badge');
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  cartBadges.forEach(badge => {
    if (badge) badge.textContent = totalItems;
  });
}

function addToCart(productName, price, image, description = '') {
  const existingItem = cart.find(item => item.name === productName);
  if (existingItem) {
    existingItem.quantity++;
  } else {
    cart.push({
      name: productName,
      price: parseFloat(price),
      image: image,
      description: description,
      quantity: 1
    });
  }
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartCount();
  showNotification('✅ Added to cart!');
}

function removeFromCart(productName) {
  cart = cart.filter(item => item.name !== productName);
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartCount();
  renderCartPage();
  showNotification('Item removed from cart');
}

function updateQuantity(productName, newQuantity) {
  const item = cart.find(item => item.name === productName);
  if (item) {
    if (newQuantity <= 0) {
      removeFromCart(productName);
    } else {
      item.quantity = newQuantity;
      localStorage.setItem('cart', JSON.stringify(cart));
      updateCartCount();
      renderCartPage();
    }
  }
}

function showNotification(message) {
  const notification = document.createElement('div');
  notification.className = 'fixed top-24 right-4 bg-primary text-white px-6 py-3 rounded-xl shadow-lg z-50 animate-fade-in';
  notification.textContent = message;
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.style.opacity = '0';
    notification.style.transition = 'opacity 0.5s';
    setTimeout(() => notification.remove(), 500);
  }, 2000);
}

// ============================================
// CATEGORY FILTERING (PRODUCTS PAGE)
// ============================================
function initCategoryFiltering() {
  const urlParams = new URLSearchParams(window.location.search);
  const selectedCategory = urlParams.get('category');
  
  if (selectedCategory) {
    // Filter products
    const allProducts = document.querySelectorAll('[data-category]');
    allProducts.forEach(product => {
      if (product.dataset.category !== selectedCategory) {
        product.style.display = 'none';
      } else {
        product.style.display = 'flex';
      }
    });
    
    // Update sidebar checkboxes
    const checkboxes = document.querySelectorAll('input[type="checkbox"][data-category]');
    checkboxes.forEach(checkbox => {
      checkbox.checked = checkbox.dataset.category === selectedCategory;
    });
    
    // Update page heading
    const heading = document.querySelector('.text-4xl.font-black');
    if (heading) {
      const categoryNames = {
        'cakes': 'Celebration Cakes',
        'breads': 'Artisan Breads',
        'pastries': 'French Pastries',
        'cookies': 'Delicious Cookies'
      };
      heading.textContent = categoryNames[selectedCategory] || 'Our Baked Goods';
    }
  }
  
  // Add event listeners to checkboxes
  const checkboxes = document.querySelectorAll('input[type="checkbox"][data-category]');
  checkboxes.forEach(checkbox => {
    checkbox.addEventListener('change', function() {
      if (this.checked) {
        // Uncheck others
        checkboxes.forEach(cb => {
          if (cb !== this) cb.checked = false;
        });
        // Navigate to category
        window.location.href = `products.html?category=${this.dataset.category}`;
      } else {
        // Show all products
        window.location.href = 'products.html';
      }
    });
  });
}

// ============================================
// ADD TO CART BUTTON LISTENERS
// ============================================
function initAddToCartButtons() {
  const addToCartButtons = document.querySelectorAll('button');
  addToCartButtons.forEach(button => {
    if (button.textContent.includes('Add to Cart')) {
      button.addEventListener('click', function(e) {
        e.preventDefault();
        
        // Find the product card
        const productCard = this.closest('[data-category]') || this.closest('.flex.w-64') || this.closest('.flex.flex-col');
        
        if (productCard) {
          // Extract product information
          const productName = productCard.querySelector('h4')?.textContent.trim();
          const priceText = productCard.querySelector('.text-xl.font-black')?.textContent.trim();
          const price = priceText ? priceText.replace('$', '') : '0';
          const description = productCard.querySelector('.text-sm.text-text-light-secondary')?.textContent.trim() || '';
          
          const imageElement = productCard.querySelector('img');
          const image = imageElement ? imageElement.src : productCard.querySelector('[style*="background-image"]')?.style.backgroundImage.match(/url\("(.+)"\)/)?.[1] || '';
          
          if (productName && price) {
            addToCart(productName, price, image, description);
          }
        }
      });
    }
  });
}

// ============================================
// CART PAGE RENDERING
// ============================================
function renderCartPage() {
  const cartContainer = document.querySelector('.space-y-4.rounded-xl');
  if (!cartContainer) return;
  
  // Keep the header row
  const headerRow = cartContainer.querySelector('.hidden.grid-cols-6');
  
  if (cart.length === 0) {
    cartContainer.innerHTML = `
      ${headerRow ? headerRow.outerHTML : ''}
      <div class="flex flex-col items-center justify-center py-16 px-4 text-center">
        <span class="material-symbols-outlined text-text-light-secondary dark:text-text-dark-secondary" style="font-size: 80px;">shopping_cart</span>
        <h3 class="text-2xl font-bold text-text-light-primary dark:text-text-dark-primary mt-4">Your cart is empty</h3>
        <p class="text-text-light-secondary dark:text-text-dark-secondary mt-2">Add some delicious baked goods to get started!</p>
        <a href="products.html" class="mt-6 flex h-12 items-center justify-center rounded-xl bg-primary px-8 text-base font-bold text-white hover:bg-opacity-90">Continue Shopping</a>
      </div>
    `;
    updateCartSummary();
    return;
  }
  
  let cartHTML = headerRow ? headerRow.outerHTML : '';
  
  cart.forEach(item => {
    cartHTML += `
      <div class="grid grid-cols-1 sm:grid-cols-6 gap-4 items-center p-4 border border-border-light dark:border-border-dark rounded-xl bg-surface-light dark:bg-surface-dark">
        <div class="sm:col-span-2 flex items-center gap-4">
          <img class="w-20 h-20 rounded-lg object-cover" src="${item.image}" alt="${item.name}">
          <div>
            <h4 class="font-bold text-text-light-primary dark:text-text-dark-primary">${item.name}</h4>
            <p class="text-sm text-text-light-secondary dark:text-text-dark-secondary">${item.description}</p>
          </div>
        </div>
        <div class="text-text-light-primary dark:text-text-dark-primary font-bold">$${item.price.toFixed(2)}</div>
        <div class="flex items-center gap-2">
          <button onclick="updateQuantity('${item.name}', ${item.quantity - 1})" class="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-border-light dark:border-border-dark hover:border-primary">-</button>
          <span class="w-12 text-center font-bold text-text-light-primary dark:text-text-dark-primary">${item.quantity}</span>
          <button onclick="updateQuantity('${item.name}', ${item.quantity + 1})" class="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-border-light dark:border-border-dark hover:border-primary">+</button>
        </div>
        <div class="text-text-light-primary dark:text-text-dark-primary font-bold">$${(item.price * item.quantity).toFixed(2)}</div>
        <button onclick="removeFromCart('${item.name}')" class="flex h-10 w-10 items-center justify-center rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600">
          <span class="material-symbols-outlined">delete</span>
        </button>
      </div>
    `;
  });
  
  cartContainer.innerHTML = cartHTML;
  updateCartSummary();
}

function updateCartSummary() {
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const tax = subtotal * 0.1;
  const total = subtotal + tax;
  
  const subtotalEl = document.getElementById('cart-subtotal');
  const taxEl = document.getElementById('cart-tax');
  const totalEl = document.getElementById('cart-total');
  
  if (subtotalEl) subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
  if (taxEl) taxEl.textContent = `$${tax.toFixed(2)}`;
  if (totalEl) totalEl.textContent = `$${total.toFixed(2)}`;
}

// ============================================
// INITIALIZE ON PAGE LOAD
// ============================================
document.addEventListener('DOMContentLoaded', function() {
  initThemeToggle();
  updateCartCount();
  initCategoryFiltering();
  initAddToCartButtons();
  renderCartPage();
});

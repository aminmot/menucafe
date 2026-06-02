// ===== Main Application =====
const CafeMenuApp = {
    currentCategory: 'all',
    searchQuery: '',
    editingProductId: null,
    currentImageData: '',

    init() {
        this.cacheElements();
        this.bindEvents();
        this.render();
        this.checkAdminSession();
    },

    cacheElements() {
        // Navigation
        this.navbar = document.getElementById('navbar');

        // Hero
        this.menuContainer = document.getElementById('menuContainer');
        this.categoriesContainer = document.getElementById('categoriesContainer');

        // Search
        this.searchInput = document.getElementById('searchInput');
        this.searchClear = document.getElementById('searchClear');

        // Empty state
        this.emptyState = document.getElementById('emptyState');

        // QR toggle
        this.qrToggle = document.getElementById('qrToggle');

        // Admin panel
        this.adminOverlay = document.getElementById('adminOverlay');
        this.adminToggle = document.getElementById('adminToggle');
        this.adminClose = document.getElementById('adminClose');
        this.adminLogin = document.getElementById('adminLogin');
        this.adminDashboard = document.getElementById('adminDashboard');
        this.loginPassword = document.getElementById('loginPassword');
        this.btnLogin = document.getElementById('btnLogin');

        // Product form
        this.productForm = document.getElementById('productForm');
        this.productName = document.getElementById('productName');
        this.productCategory = document.getElementById('productCategory');
        this.productPrice = document.getElementById('productPrice');
        this.productDescription = document.getElementById('productDescription');
        this.productImage = document.getElementById('productImage');
        this.imageUpload = document.getElementById('imageUpload');
        this.imagePreview = document.getElementById('imagePreview');
        this.removeImageBtn = document.getElementById('removeImage');
        this.btnUpdate = document.getElementById('btnUpdate');
        this.btnCancel = document.getElementById('btnCancel');

        // Products list
        this.productsList = document.getElementById('productsList');
        this.btnExport = document.getElementById('btnExport');

        // Toast
        this.toast = document.getElementById('toast');
        this.toastMessage = this.toast.querySelector('.toast-message');
    },

    bindEvents() {
        // Navbar scroll effect
        window.addEventListener('scroll', () => {
            this.navbar.classList.toggle('scrolled', window.scrollY > 10);
        });

        // QR toggle
        this.qrToggle.addEventListener('click', () => this.openQR());

        // Admin panel
        this.adminToggle.addEventListener('click', () => this.openAdmin());
        this.adminClose.addEventListener('click', () => this.closeAdmin());
        this.adminOverlay.addEventListener('click', (e) => {
            if (e.target === this.adminOverlay) this.closeAdmin();
        });

        // Login
        this.btnLogin.addEventListener('click', () => this.handleLogin());
        this.loginPassword.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.handleLogin();
        });

        // Search
        this.searchInput.addEventListener('input', (e) => {
            this.searchQuery = e.target.value.trim();
            this.searchClear.classList.toggle('visible', this.searchQuery.length > 0);
            this.renderMenu();
        });
        this.searchClear.addEventListener('click', () => {
            this.searchInput.value = '';
            this.searchQuery = '';
            this.searchClear.classList.remove('visible');
            this.searchInput.focus();
        });

        // Product form
        this.productForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleSaveProduct();
        });

        this.btnUpdate.addEventListener('click', () => {
            this.handleSaveProduct();
        });

        this.btnCancel.addEventListener('click', () => {
            this.cancelEdit();
        });

        // Image upload
        this.productImage.addEventListener('change', (e) => this.handleImageUpload(e));
        this.removeImageBtn.addEventListener('click', () => this.removeImage());

        // Export
        this.btnExport.addEventListener('click', () => this.exportProducts());
    },

    render() {
        this.renderCategories();
        this.renderMenu();
        this.renderProductsList();
        this.renderStats();
    },

    // ===== Render Stats =====
    renderStats() {
        const products = StorageManager.getProducts();
        const categories = getCategories(products);
        
        const statCategories = document.getElementById('statCategories');
        const statProducts = document.getElementById('statProducts');
        
        if (statCategories) {
            statCategories.textContent = this.toPersianNum(categories.length);
        }
        if (statProducts) {
            statProducts.textContent = this.toPersianNum(products.length);
        }
    },

    toPersianNum(num) {
        const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
        return num.toString().replace(/\d/g, d => persianDigits[d]);
    },

    // ===== Render Categories =====
    renderCategories() {
        const products = StorageManager.getProducts();
        const categories = getCategories(products);

        // Clear existing tabs except "all"
        const existingTabs = this.categoriesContainer.querySelectorAll('.category-tab:not([data-category="all"])');
        existingTabs.forEach(tab => tab.remove());

        categories.forEach(category => {
            const tab = document.createElement('button');
            tab.className = 'category-tab';
            tab.dataset.category = category;
            tab.innerHTML = `<i class="fas ${getCategoryIcon(category)}"></i><span>${category}</span>`;
            tab.addEventListener('click', () => this.handleCategoryChange(category, tab));
            this.categoriesContainer.appendChild(tab);
        });
    },

    handleCategoryChange(category, tab) {
        this.currentCategory = category;

        // Update active state
        document.querySelectorAll('.category-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        this.renderMenu();
    },

    // ===== Render Menu =====
    renderMenu() {
        let products = StorageManager.getProducts();

        // Filter by category
        if (this.currentCategory !== 'all') {
            products = products.filter(p => p.category === this.currentCategory);
        }

        // Filter by search
        if (this.searchQuery) {
            const query = this.searchQuery.toLowerCase();
            products = products.filter(p =>
                p.name.includes(query) ||
                (p.description && p.description.includes(query)) ||
                (p.category && p.category.includes(query))
            );
        }

        // Show/hide empty state
        this.emptyState.style.display = products.length === 0 ? 'block' : 'none';

        // Render cards
        this.menuContainer.innerHTML = products.map((product, index) => this.createProductCard(product, index)).join('');
    },

    createProductCard(product, index) {
        const hasImage = product.image && product.image.trim() !== '';
        const imageHtml = hasImage
            ? `<img src="${product.image}" alt="${product.name}" loading="lazy">`
            : `<div style="display:flex;align-items:center;justify-content:center;height:100%;color:var(--primary-light);font-size:3rem;"><i class="fas ${getCategoryIcon(product.category)}"></i></div>`;

        return `
            <div class="menu-card" style="animation-delay: ${index * 0.05}s">
                <div class="card-image">
                    ${imageHtml}
                    <span class="card-badge">${product.category}</span>
                </div>
                <div class="card-body">
                    <h3 class="card-title">${product.name}</h3>
                    ${product.description ? `<p class="card-description">${product.description}</p>` : ''}
                    <div class="card-footer">
                        <div class="card-price">${formatPrice(product.price)} <span>تومان</span></div>
                        <button class="card-action" title="اشتراک‌گذاری" onclick="generateQRCode(window.location.href)">
                            <i class="fas fa-share-alt"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    },

    // ===== QR Code =====
    openQR() {
        const url = window.location.href;
        generateQRCode(url);
    },

    // ===== Admin Panel =====
    openAdmin() {
        this.adminOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';

        if (StorageManager.isAdminLoggedIn()) {
            this.adminLogin.style.display = 'none';
            this.adminDashboard.style.display = 'block';
        } else {
            this.adminLogin.style.display = 'block';
            this.adminDashboard.style.display = 'none';
        }
    },

    closeAdmin() {
        this.adminOverlay.classList.remove('active');
        document.body.style.overflow = '';
        this.cancelEdit();
    },

    handleLogin() {
        const password = this.loginPassword.value;
        if (password === 'admin') {
            StorageManager.setAdminLoggedIn(true);
            this.adminLogin.style.display = 'none';
            this.adminDashboard.style.display = 'block';
            this.loginPassword.value = '';
            this.renderProductsList();
            showToast('خوش آمدید!');
        } else {
            showToast('رمز عبور اشتباه است', 'error');
            this.loginPassword.style.borderColor = '#e74c3c';
            setTimeout(() => {
                this.loginPassword.style.borderColor = '';
            }, 2000);
        }
    },

    checkAdminSession() {
        // Auto-logout after 30 minutes of inactivity
        let timeout;
        const resetTimeout = () => {
            clearTimeout(timeout);
            timeout = setTimeout(() => {
                if (StorageManager.isAdminLoggedIn()) {
                    StorageManager.clearAdminSession();
                    showToast('جلسه به دلیل عدم فعالیت پایان یافت');
                }
            }, 30 * 60 * 1000);
        };

        ['click', 'keydown', 'scroll', 'touchstart'].forEach(event => {
            document.addEventListener(event, resetTimeout);
        });
        resetTimeout();
    },

    // ===== Product Form =====
    handleSaveProduct() {
        const name = this.productName.value.trim();
        const category = this.productCategory.value;
        const price = parseInt(this.productPrice.value);
        const description = this.productDescription.value.trim();
        const image = this.currentImageData;

        if (!name || !category || !price) {
            showToast('لطفاً فیلدهای ضروری را پر کنید', 'error');
            return;
        }

        const productData = { name, category, price, description, image };

        if (this.editingProductId) {
            StorageManager.updateProduct(this.editingProductId, productData);
            showToast('محصول با موفقیت بروزرسانی شد');
        } else {
            StorageManager.addProduct(productData);
            showToast('محصول با موفقیت اضافه شد');
        }

        this.resetForm();
        this.render();
    },

    editProduct(id) {
        const product = StorageManager.getProduct(id);
        if (!product) return;

        this.editingProductId = id;

        // Fill form
        this.productName.value = product.name;
        this.productCategory.value = product.category;
        this.productPrice.value = product.price;
        this.productDescription.value = product.description || '';

        // Handle image
        if (product.image) {
            this.currentImageData = product.image;
            this.imagePreview.querySelector('img').src = product.image;
            this.imagePreview.style.display = 'block';
            this.imageUpload.style.display = 'none';
        } else {
            this.currentImageData = '';
            this.imagePreview.style.display = 'none';
            this.imageUpload.style.display = 'block';
        }

        // Show update/cancel buttons
        this.productForm.querySelector('.btn-submit').style.display = 'none';
        this.btnUpdate.style.display = 'flex';
        this.btnCancel.style.display = 'flex';

        // Scroll to form
        this.productForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },

    cancelEdit() {
        this.editingProductId = null;
        this.resetForm();
    },

    resetForm() {
        this.productForm.reset();
        this.currentImageData = '';
        this.imagePreview.style.display = 'none';
        this.imageUpload.style.display = 'block';
        this.productForm.querySelector('.btn-submit').style.display = 'flex';
        this.btnUpdate.style.display = 'none';
        this.btnCancel.style.display = 'none';
    },

    // ===== Image Upload =====
    handleImageUpload(event) {
        const file = event.target.files[0];
        if (!file) return;

        // Validate file size (max 2MB for localStorage)
        if (file.size > 2 * 1024 * 1024) {
            showToast('حجم عکس نباید بیشتر از ۲ مگابایت باشد', 'error');
            return;
        }

        // Validate file type
        if (!file.type.startsWith('image/')) {
            showToast('لطفاً یک فایل تصویری انتخاب کنید', 'error');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            // Compress image
            this.compressImage(e.target.result, (compressedData) => {
                this.currentImageData = compressedData;
                this.imagePreview.querySelector('img').src = compressedData;
                this.imagePreview.style.display = 'block';
                this.imageUpload.style.display = 'none';
            });
        };
        reader.readAsDataURL(file);
    },

    compressImage(dataUrl, callback) {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            const MAX_WIDTH = 400;
            const MAX_HEIGHT = 400;
            let width = img.width;
            let height = img.height;

            if (width > MAX_WIDTH || height > MAX_HEIGHT) {
                if (width > height) {
                    height = (height / width) * MAX_WIDTH;
                    width = MAX_WIDTH;
                } else {
                    width = (width / height) * MAX_HEIGHT;
                    height = MAX_HEIGHT;
                }
            }

            canvas.width = width;
            canvas.height = height;

            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);

            // Compress to JPEG with 0.7 quality
            const compressed = canvas.toDataURL('image/jpeg', 0.7);
            callback(compressed);
        };
        img.src = dataUrl;
    },

    removeImage() {
        this.currentImageData = '';
        this.imagePreview.style.display = 'none';
        this.imageUpload.style.display = 'block';
        this.productImage.value = '';
    },

    // ===== Products List (Admin) =====
    renderProductsList() {
        const products = StorageManager.getProducts();

        if (products.length === 0) {
            this.productsList.innerHTML = `
                <div style="text-align: center; padding: 2rem; color: var(--text-light);">
                    <i class="fas fa-inbox" style="font-size: 2rem; margin-bottom: 0.5rem; display: block;"></i>
                    <p>هنوز محصولی اضافه نشده</p>
                </div>
            `;
            return;
        }

        this.productsList.innerHTML = products.map(product => {
            const hasImage = product.image && product.image.trim() !== '';
            const imageHtml = hasImage
                ? `<img src="${product.image}" alt="${product.name}" class="product-item-image">`
                : `<div class="product-item-image placeholder"><i class="fas ${getCategoryIcon(product.category)}"></i></div>`;

            return `
                <div class="product-item">
                    ${imageHtml}
                    <div class="product-item-info">
                        <div class="product-item-name">${product.name}</div>
                        <div class="product-item-meta">${product.category} · ${formatPrice(product.price)} تومان</div>
                    </div>
                    <div class="product-item-actions">
                        <button class="btn-edit" onclick="CafeMenuApp.editProduct('${product.id}')" title="ویرایش">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-delete" onclick="CafeMenuApp.deleteProduct('${product.id}')" title="حذف">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    },

    deleteProduct(id) {
        if (!confirm('آیا از حذف این محصول اطمینان دارید؟')) return;

        StorageManager.deleteProduct(id);
        this.render();

        // If currently editing the deleted product, reset form
        if (this.editingProductId === id) {
            this.cancelEdit();
        }

        showToast('محصول حذف شد');
    },

    // ===== Export =====
    exportProducts() {
        const products = StorageManager.getProducts();
        const dataStr = JSON.stringify(products, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = `cafe-menu-${new Date().toISOString().split('T')[0]}.json`;
        a.click();

        URL.revokeObjectURL(url);
        showToast('فایل خروجی دانلود شد');
    }
};

// ===== Toast Notification =====
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const icon = toast.querySelector('i');
    const msg = toast.querySelector('.toast-message');

    msg.textContent = message;

    if (type === 'error') {
        icon.className = 'fas fa-exclamation-circle';
        toast.style.background = '#e74c3c';
    } else {
        icon.className = 'fas fa-check-circle';
        toast.style.background = '';
    }

    toast.classList.add('show');

    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// ===== Initialize App =====
document.addEventListener('DOMContentLoaded', () => {
    CafeMenuApp.init();
});

// Make functions globally accessible for inline onclick handlers
window.CafeMenuApp = CafeMenuApp;
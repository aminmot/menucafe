// ===== Default Menu Data =====
const DEFAULT_PRODUCTS = [
    {
        id: '1',
        name: 'اسپرسو',
        category: 'قهوه',
        price: 45000,
        description: 'اسپرسو با دانه‌های تازه و با کیفیت عالی',
        image: '',
        createdAt: Date.now() - 86400000
    },
    {
        id: '2',
        name: 'کاپوچینو',
        category: 'قهوه',
        price: 65000,
        description: 'کاپوچینو با فوم شیر ابریشمی و پودر دارچین',
        image: '',
        createdAt: Date.now() - 77760000
    },
    {
        id: '3',
        name: 'لاته',
        category: 'قهوه',
        price: 70000,
        description: 'لاته با شیر تازه و اسپرسو دلپذیر',
        image: '',
        createdAt: Date.now() - 70560000
    },
    {
        id: '4',
        name: 'چای ماسالا',
        category: 'چای',
        price: 55000,
        description: 'چای ماسالا با ادویه‌های مخصوص و شیر گرم',
        image: '',
        createdAt: Date.now() - 63360000
    },
    {
        id: '5',
        name: 'هات چاکلت',
        category: 'نوشیدنی گرم',
        price: 75000,
        description: 'شکلات داغ با شیر تازه و خامه فراوان',
        image: '',
        createdAt: Date.now() - 56160000
    },
    {
        id: '6',
        name: 'آیس لاته',
        category: 'نوشیدنی سرد',
        price: 80000,
        description: 'لاته سرد با یخ و شیر تازه، مناسب تابستان',
        image: '',
        createdAt: Date.now() - 48960000
    },
    {
        id: '7',
        name: 'موهیتو',
        category: 'نوشیدنی سرد',
        price: 85000,
        description: 'موهیتو با نعنا تازه، لیمو و سودا',
        image: '',
        createdAt: Date.now() - 41760000
    },
    {
        id: '8',
        name: 'چیزکیک',
        category: 'دسر',
        price: 95000,
        description: 'چیزکیک نیویورکی با سس توت‌فرنگی',
        image: '',
        createdAt: Date.now() - 34560000
    },
    {
        id: '9',
        name: 'تیرامیسو',
        category: 'دسر',
        price: 100000,
        description: 'تیرامیسو اصیل ایتالیایی با ماسکارپونه',
        image: '',
        createdAt: Date.now() - 27360000
    },
    {
        id: '10',
        name: 'کرواسان',
        category: 'کیک',
        price: 55000,
        description: 'کرواسان تازه با کره فرانسوی',
        image: '',
        createdAt: Date.now() - 20160000
    },
    {
        id: '11',
        name: 'سوپ قارچ',
        category: 'پیش‌غذا',
        price: 65000,
        description: 'سوپ قارچ با خامه و سبزیجات تازه',
        image: '',
        createdAt: Date.now() - 12960000
    },
    {
        id: '12',
        name: 'ساندویچ مرغ',
        category: 'غذای اصلی',
        price: 130000,
        description: 'ساندویچ مرغ گریل شده با سبزیجات و سس مخصوص',
        image: '',
        createdAt: Date.now() - 5760000
    }
];

// ===== Storage Manager =====
const StorageManager = {
    STORAGE_KEY: 'cafe_menu_products',
    ADMIN_KEY: 'cafe_admin_logged_in',

    getProducts() {
        try {
            const data = localStorage.getItem(this.STORAGE_KEY);
            if (data) {
                return JSON.parse(data);
            }
            // Initialize with default products
            this.setProducts(DEFAULT_PRODUCTS);
            return DEFAULT_PRODUCTS;
        } catch (error) {
            console.error('Error getting products:', error);
            return DEFAULT_PRODUCTS;
        }
    },

    setProducts(products) {
        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(products));
        } catch (error) {
            console.error('Error setting products:', error);
        }
    },

    addProduct(product) {
        const products = this.getProducts();
        product.id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
        product.createdAt = Date.now();
        products.unshift(product);
        this.setProducts(products);
        return product;
    },

    updateProduct(id, updates) {
        const products = this.getProducts();
        const index = products.findIndex(p => p.id === id);
        if (index !== -1) {
            products[index] = { ...products[index], ...updates };
            this.setProducts(products);
            return products[index];
        }
        return null;
    },

    deleteProduct(id) {
        const products = this.getProducts();
        const filtered = products.filter(p => p.id !== id);
        this.setProducts(filtered);
        return filtered.length !== products.length;
    },

    getProduct(id) {
        const products = this.getProducts();
        return products.find(p => p.id === id) || null;
    },

    isAdminLoggedIn() {
        return sessionStorage.getItem(this.ADMIN_KEY) === 'true';
    },

    setAdminLoggedIn(value) {
        sessionStorage.setItem(this.ADMIN_KEY, value.toString());
    },

    clearAdminSession() {
        sessionStorage.removeItem(this.ADMIN_KEY);
    }
};

// ===== Format Price =====
function formatPrice(price) {
    return new Intl.NumberFormat('fa-IR').format(price);
}

// ===== Get Categories =====
function getCategories(products) {
    const categories = new Set();
    products.forEach(p => {
        if (p.category) categories.add(p.category);
    });
    return Array.from(categories);
}

// ===== Category Icons =====
function getCategoryIcon(category) {
    const icons = {
        'قهوه': 'fa-coffee',
        'چای': 'fa-mug-saucer',
        'نوشیدنی گرم': 'fa-mug-hot',
        'نوشیدنی سرد': 'fa-glass-water',
        'دسر': 'fa-cheese',
        'پیش‌غذا': 'fa-bowl-food',
        'غذای اصلی': 'fa-utensils',
        'کیک': 'fa-cake-candles'
    };
    return icons[category] || 'fa-utensils';
}

// ===== Generate QR Code =====
function generateQRCode(url) {
    const qrContainer = document.createElement('div');
    qrContainer.className = 'qr-modal';
    qrContainer.innerHTML = `
        <div class="qr-overlay">
            <div class="qr-panel">
                <div class="qr-header">
                    <h3>QR Code منوی کافه</h3>
                    <button class="qr-close"><i class="fas fa-times"></i></button>
                </div>
                <div class="qr-content">
                    <img src="https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(url)}" alt="QR Code">
                    <p>با اسکن این کد، منوی کافه را مشاهده کنید</p>
                    <div class="qr-actions">
                        <button class="btn-copy-url" id="btnCopyUrl">
                            <i class="fas fa-copy"></i> کپی لینک
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(qrContainer);

    // Close handler
    const closeBtn = qrContainer.querySelector('.qr-close');
    closeBtn.addEventListener('click', () => qrContainer.remove());

    qrContainer.querySelector('.qr-overlay').addEventListener('click', (e) => {
        if (e.target === qrContainer.querySelector('.qr-overlay')) {
            qrContainer.remove();
        }
    });

    // Copy URL handler
    const copyBtn = qrContainer.querySelector('#btnCopyUrl');
    copyBtn.addEventListener('click', () => {
        navigator.clipboard.writeText(url).then(() => {
            showToast('لینک کپی شد!');
        });
        qrContainer.remove();
    });
}
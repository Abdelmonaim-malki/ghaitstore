// ========== DONNÉES DES MONTRES ==========
let watches = [];




// ========== PANIER ==========
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// ========== DOM ELEMENTS ==========
const productsContainer = document.getElementById('products-container');
const cartList = document.getElementById('cart-list');
const cartEmpty = document.getElementById('cart-empty');
const cartTotal = document.getElementById('cart-total').querySelector('span');
const cartCount = document.getElementById('cart-count');
const checkoutBtn = document.getElementById('checkout-btn');
const checkoutModal = document.getElementById('checkout-modal');
const closeBtn = document.querySelector('.close');
const orderForm = document.getElementById('order-form');
const filterBtns = document.querySelectorAll('.filter-btn');

// ========== LOAD PRODUCTS FROM API ==========
async function loadProducts() {
    try {
        const response = await fetch("http://localhost:3000/api/products");
        watches = await response.json();
        displayProducts("all");
    } catch (error) {
        console.error("Erreur chargement produits:", error);
    }
}

document.getElementById("admin-secret").addEventListener("click", () => {
  const pass = prompt("🔐 Mot de passe admin:");
  if (pass === "admin123") {
    window.location.href = "admin.html";
  } else {
    alert("❌ Accès refusé");
  }
});



// Product Modal
const productModal = document.getElementById('product-modal');
const productModalClose = productModal.querySelector('.close');
const mainImage = document.getElementById('main-image');
const galleryThumbnails = document.getElementById('gallery-thumbnails');
const modalProductName = document.getElementById('modal-product-name');
const modalProductType = document.getElementById('modal-product-type');
const modalProductDescription = document.getElementById('modal-product-description');
const modalProductPrice = document.getElementById('modal-product-price');
const modalAddToCart = document.getElementById('modal-add-to-cart');

let currentProduct = null;

// WhatsApp Number (votre numéro)
const whatsappNumber = "212634375349"; // Format international sans +

// ========== AFFICHER LES PRODUITS ==========
function displayProducts(filter = 'all') {
    productsContainer.innerHTML = '';
    
    let filteredWatches = watches;
    
    if (filter === 'homme') {
        filteredWatches = watches.filter(w => w.type === 'homme');
    } else if (filter === 'femme') {
        filteredWatches = watches.filter(w => w.type === 'femme');
    }
    
    if (filteredWatches.length === 0) {
        productsContainer.innerHTML = '<p style="grid-column: 1/-1; text-align: center; padding: 30px; color: var(--text-light); font-size: 1rem;">Aucun produit dans cette catégorie.</p>';
        return;
    }
    
    filteredWatches.forEach(watch => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        productCard.innerHTML = `
            <img src="${watch.images[0]}" alt="${watch.name}" class="product-image" loading="lazy">
            <div class="product-info">
                <span class="product-type">${watch.type === 'homme' ? 'Homme' : 'Femme'}</span>
                <h3>${watch.name}</h3>
                <p class="description">${watch.description.substring(0, 60)}...</p>
                <p class="product-price">${watch.price} MAD</p>
                <button class="btn-add">
                    <i class="fas fa-cart-plus"></i> Ajouter au panier
                </button>
            </div>
        `;
        
        // Ajouter l'événement click pour ouvrir le modal
        productCard.addEventListener('click', (e) => {
            if (!e.target.closest('.btn-add')) {
                openProductModal(watch);
            }
        });


        
        // Ajouter l'événement click sur le bouton
        const addToCartBtn = productCard.querySelector('.btn-add');
        addToCartBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            addToCart(watch._id);

        });
        
        productsContainer.appendChild(productCard);
    });
}

// ========== OUVRIR MODAL PRODUIT ==========
function openProductModal(watch) {
    currentProduct = watch;
    
    // Mettre à jour les informations
    modalProductName.textContent = watch.name;
    modalProductType.textContent = watch.type === 'homme' ? 'Homme' : 'Femme';
    modalProductType.style.backgroundColor = watch.type === 'homme' ? '#3498db' : '#e74c3c';
    modalProductDescription.textContent = watch.description;
    modalProductPrice.textContent = `${watch.price} MAD`;
    
    // Mettre à jour la galerie
    updateGallery(watch.images);
    
    // Ouvrir le modal
    productModal.style.display = 'block';
}

// ========== METTRE À JOUR LA GALERIE ==========
function updateGallery(images) {
    // Image principale
    mainImage.src = images[0];
    mainImage.alt = 'Montre';
    
    // Miniatures
    galleryThumbnails.innerHTML = '';
    
    images.forEach((image, index) => {
        const thumbnail = document.createElement('img');
        thumbnail.src = image;
        thumbnail.alt = `Image ${index + 1}`;
        thumbnail.dataset.index = index;
        
        if (index === 0) {
            thumbnail.classList.add('active');
        }
        
        thumbnail.addEventListener('click', () => {
            // Changer l'image principale
            mainImage.src = image;
            
            // Mettre à jour les miniatures actives
            document.querySelectorAll('.gallery-thumbnails img').forEach(img => {
                img.classList.remove('active');
            });
            thumbnail.classList.add('active');
        });
        
        galleryThumbnails.appendChild(thumbnail);
    });
}

// ========== AJOUTER AU PANIER ==========
function addToCart(watchId) {
    const watch = watches.find(w => w._id === watchId);

    
    if (!watch) return;
    
    const existingItem = cart.find(item => item.id === watchId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: watch._id,

            name: watch.name,
            price: watch.price,
            quantity: 1,
            type: watch.type
        });
    }
    
    // Sauvegarder le panier
    localStorage.setItem('cart', JSON.stringify(cart));
    
    updateCart();
    showNotification(`${watch.name} ajoutée au panier !`);
}

// ========== METTRE À JOUR LE PANIER ==========
function updateCart() {
    // Mettre à jour le compteur
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
    
    // Activer/Désactiver le bouton checkout
    checkoutBtn.disabled = cart.length === 0;
    
    // Afficher/Masquer le message panier vide
    if (cart.length === 0) {
        cartEmpty.style.display = 'block';
        cartList.innerHTML = '';
        cartTotal.textContent = '0.00';
        return;
    }
    
    cartEmpty.style.display = 'none';
    
    // Afficher les items du panier
    cartList.innerHTML = '';
    
    cart.forEach(item => {
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <div class="cart-item-info">
                <h4>${item.name}</h4>
                <p>${item.price} MAD × ${item.quantity}</p>
            </div>
            <div class="cart-item-price">${(item.price * item.quantity).toFixed(2)} MAD</div>
        `;
        
        // Ajouter les contrôles de quantité
        const quantityControls = document.createElement('div');
        quantityControls.className = 'cart-item-quantity';
        quantityControls.innerHTML = `
            <button class="btn-quantity" data-id="${item.id}" data-action="decrease">-</button>
            <span>${item.quantity}</span>
            <button class="btn-quantity" data-id="${item.id}" data-action="increase">+</button>
        `;
        cartItem.querySelector('.cart-item-info').appendChild(quantityControls);
        
        cartList.appendChild(cartItem);
    });
    
    // Calculer le total
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotal.textContent = total.toFixed(2);
    
   
}



// ========== NOTIFICATION ==========
function showNotification(message) {
    if (!document.getElementById('notification')) {
        const notification = document.createElement('div');
        notification.id = 'notification';
        notification.textContent = message;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 2000);
    }
}

cartList.addEventListener("click", (e) => {
    const btn = e.target.closest(".btn-quantity");
    if (!btn) return;

    const id = btn.dataset.id;
    const action = btn.dataset.action;

    updateCartItemQuantity(id, action);
});


// ========== FILTRES ==========
filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        // Retirer la classe active de tous les boutons
        filterBtns.forEach(b => b.classList.remove('active'));
        // Ajouter la classe active au bouton cliqué
        btn.classList.add('active');
        // Afficher les produits filtrés
        displayProducts(btn.dataset.filter);
    });
});

// ========== CHECKOUT ==========
checkoutBtn.addEventListener('click', () => {
    checkoutModal.style.display = 'block';
});

closeBtn.addEventListener('click', () => {
    checkoutModal.style.display = 'none';
    productModal.style.display = 'none';
});

window.addEventListener('click', (e) => {
    if (e.target === checkoutModal) {
        checkoutModal.style.display = 'none';
    }
    if (e.target === productModal) {
        productModal.style.display = 'none';
    }
});

// ========== AJOUTER AU PANIER DEPUIS MODAL ==========
modalAddToCart.addEventListener('click', () => {
    if (currentProduct) {
        addToCart(currentProduct._id); 
        productModal.style.display = 'none';
    }
});


// ========== ORDER FORM ==========
orderForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const fullname = document.getElementById('fullname').value;
    const phone = document.getElementById('phone').value;
    const city = document.getElementById('city').value;
    const address = document.getElementById('address').value;

    
    
    // Validation numéro téléphone (format marocain)
    const phoneRegex = /^0[67]\d{8}$/;
    if (!phoneRegex.test(phone)) {
        alert('Veuillez entrer un numéro de téléphone valide (06 ou 07 suivi de 8 chiffres)');
        return;
    }
    
    // Générer le message WhatsApp
    let whatsappMessage = `Bonjour HorizonTime !\n\n`;
    whatsappMessage += `*Nouvelle Commande*\n\n`;
    whatsappMessage += `*Client :* ${fullname}\n`;
    whatsappMessage += `*Téléphone :* ${phone}\n`;
    
    
    
    whatsappMessage += `*Ville :* ${city}\n`;
    whatsappMessage += `*Adresse :* ${address}\n\n`;
    
    whatsappMessage += `*Articles commandés :*\n`;
    cart.forEach(item => {
        whatsappMessage += `• ${item.name} × ${item.quantity} = ${(item.price * item.quantity).toFixed(2)} MAD\n`;
    });
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    whatsappMessage += `\n*Total :* ${total.toFixed(2)} MAD\n\n`;
    
   
    
    const encodedMessage = encodeURIComponent(whatsappMessage);
    const whatsappURL = `https://wa.me/${whatsappNumber}?text=${encodedMessage}`;
    window.open(whatsappURL, '_blank');
    
    // Réinitialiser le panier
    cart = [];
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCart();
    
    // Fermer le modal
    checkoutModal.style.display = 'none';
    orderForm.reset();
    
    showNotification('Commande envoyée sur WhatsApp !');
});

// ========== MENU MOBILE ==========
const menuToggle = document.querySelector('.menu-toggle');
const navMenu = document.querySelector('nav ul');

menuToggle.addEventListener('click', () => {
    navMenu.classList.toggle('active');
    menuToggle.innerHTML = navMenu.classList.contains('active') ? 
        '<i class="fas fa-times"></i>' : '<i class="fas fa-bars"></i>';
});
// ========== CLOSE MENU ON LINK CLICK ==========
const navLinks = document.querySelectorAll('nav ul a');

navLinks.forEach(link => {
    link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        menuToggle.innerHTML = '<i class="fas fa-bars"></i>';
    });
});


function updateCartItemQuantity(id, action) {
    const item = cart.find(item => item.id === id);
    if (!item) return;

    if (action === "increase") {
        item.quantity += 1;
    } else if (action === "decrease") {
        item.quantity -= 1;
        if (item.quantity <= 0) {
            cart = cart.filter(i => i.id !== id);
        }
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    updateCart();
}
document.querySelectorAll('.close').forEach(btn => {
    btn.addEventListener('click', () => {
        checkoutModal.style.display = 'none';
        productModal.style.display = 'none';
    });
});

document.addEventListener("DOMContentLoaded", () => {
  const hasAnimated = localStorage.getItem("productsAnimated");
  const productsGrid = document.querySelector(".products-grid");

  if (!hasAnimated && productsGrid) {
    productsGrid.classList.add("animate-products");
    localStorage.setItem("productsAnimated", "true");
  }
});




// ========== INITIALISATION ==========
loadProducts();

setInterval(loadProducts, 5000);

updateCart();

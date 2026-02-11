const API_URL = "http://localhost:3000/api/products";
let currentEditProductId = null;


/* ================= FETCH PRODUCTS ================= */
async function fetchProducts() {
    try {
        const res = await fetch(API_URL);
        return await res.json();
    } catch (err) {
        console.error("Erreur fetch produits:", err);
        return [];
    }
}

/* ================= TABS ================= */
const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');

tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        tabBtns.forEach(b => b.classList.remove('active'));
        tabContents.forEach(c => c.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById(btn.dataset.tab).classList.add('active');

        if (btn.dataset.tab === "manage") displayAdminProducts();
    });
});

/* ================= IMAGE UPLOAD ================= */
const addProductForm = document.getElementById('add-product-form');
const imageUpload = document.getElementById('image-upload');
const imageUploadInput = document.getElementById('product-images');
const imagePreview = document.getElementById('image-preview');

imageUpload.addEventListener('click', () => imageUploadInput.click());
imageUploadInput.addEventListener('change', () => previewImages(imageUploadInput.files));

function previewImages(files) {
    imagePreview.innerHTML = "";

    if (files.length < 2) {
        showNotification("⚠️ Minimum 2 images");
        imageUploadInput.value = "";
        return;
    }

    Array.from(files).forEach(file => {
        const reader = new FileReader();
        reader.onload = e => {
            const div = document.createElement("div");
            div.className = "image-preview-item";
            div.innerHTML = `<img src="${e.target.result}">`;
            imagePreview.appendChild(div);
        };
        reader.readAsDataURL(file);
    });
}

/* ================= ADD PRODUCT ================= */
addProductForm.addEventListener('submit', async e => {
    e.preventDefault();

    const name = document.getElementById('product-name').value.trim();
    const description = document.getElementById('product-description').value.trim();
    const price = Number(document.getElementById('product-price').value);
    const type = document.getElementById('product-type').value;

    if (!name || !description || !price || !type) {
        showNotification("⚠️ Champs manquants");
        return;
    }

    const images = await Promise.all(
        Array.from(imageUploadInput.files).map(file => {
            return new Promise(resolve => {
                const reader = new FileReader();
                reader.onload = e => resolve(e.target.result);
                reader.readAsDataURL(file);
            });
        })
    );

    await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description, price, type, images })
    });

    addProductForm.reset();
    imagePreview.innerHTML = "";
    showNotification("✅ Produit ajouté");
    displayAdminProducts();
});

/* ================= DISPLAY PRODUCTS ================= */
async function displayAdminProducts() {
    const list = document.getElementById("admin-products-list");
    list.innerHTML = "Chargement...";

    const watches = await fetchProducts();
    list.innerHTML = "";

    if (watches.length === 0) {
        list.innerHTML = "<p>Aucun produit</p>";
        return;
    }

    watches.forEach(watch => {
        const div = document.createElement("div");
        div.className = "product-item";
        div.innerHTML = `
            <img src="${watch.images[0]}">
            <span class="product-type">${watch.type}</span>
            <h3>${watch.name}</h3>
            <p><b>${watch.price} MAD</b></p>
            <div class="product-actions">
            <button class="btn-edit" onclick="openEditModal('${watch._id}')">✏️</button>
            <button class="btn-delete" onclick="deleteProduct('${watch._id}')">🗑️</button>
        </div>

        `;
        list.appendChild(div);
    });
}

/* ================= DELETE PRODUCT ================= */
async function deleteProduct(id) {
  if (!confirm("ARE YOU SURE YOU WANT TO DELET THIS PRODUCT !")) return;

  try {
    await fetch(`http://localhost:3000/api/products/${id}`, {
      method: "DELETE"
    });

    showNotification("✅ Produit supprimé");
    displayAdminProducts();
  } catch (err) {
    console.error(err);
    showNotification("❌ Erreur suppression");
  }
}


/* ================= NOTIFICATION ================= */
function showNotification(message) {
    const n = document.createElement("div");
    n.id = "notification";
    n.textContent = message;
    document.body.appendChild(n);
    setTimeout(() => n.remove(), 2500);
}



const editModal = document.getElementById("edit-modal");
const editProductForm = document.getElementById("edit-product-form");
const editImagePreview = document.getElementById("edit-image-preview");

async function openEditModal(id) {
  const res = await fetch(`http://localhost:3000/api/products`);
  const products = await res.json();
  const watch = products.find(p => p._id === id);

  if (!watch) return;

  currentEditProductId = id;

  document.getElementById("edit-product-name").value = watch.name;
  document.getElementById("edit-product-description").value = watch.description;
  document.getElementById("edit-product-price").value = watch.price;
  document.getElementById("edit-product-type").value = watch.type;

  editImagePreview.innerHTML = "";
  watch.images.forEach(img => {
    editImagePreview.innerHTML += `
  <div class="image-preview-item">
    <img src="${img}">
  </div>
`;

  });

  editModal.style.display = "block";
}

editProductForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const updatedProduct = {
    name: document.getElementById("edit-product-name").value,
    description: document.getElementById("edit-product-description").value,
    price: Number(document.getElementById("edit-product-price").value),
    type: document.getElementById("edit-product-type").value
  };

  try {
    await fetch(`http://localhost:3000/api/products/${currentEditProductId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(updatedProduct)
    });

    showNotification("✅ Produit modifié");
    editModal.style.display = "none";
    displayAdminProducts();
  } catch (err) {
    console.error(err);
    showNotification("❌ Erreur modification");
  }
});


document.getElementById("close-edit-modal").addEventListener("click", () => {
    editModal.style.display = "none";
});

document.getElementById("back-to-site").addEventListener("click", () => {
  window.location.href = "index.html";
});


/* ================= INIT ================= */
displayAdminProducts();

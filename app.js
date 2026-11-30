// Endereço do back-end. No deploy, troque localhost pelo IP público da VM do back.
const API_URL = 'http://35.172.193.98:3000';

const productList = document.querySelector('#products');
const addProductForm = document.querySelector('#add-product-form');
const searchForm = document.querySelector('#search-product-form');
const searchResult = document.querySelector('#search-result');
const updateSection = document.querySelector('#update-section');
const updateProductForm = document.querySelector('#update-product-form');
const updateProductId = document.querySelector('#update-id');
const updateProductName = document.querySelector('#update-name');
const updateProductDescription = document.querySelector('#update-description');
const updateProductPrice = document.querySelector('#update-price');
const cancelUpdateButton = document.querySelector('#cancel-update');

// Formata o preço em reais (ex.: R$ 10,50)
function formatPrice(price) {
  return Number(price).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

// ---------- LISTAR (GET /products) ----------
async function fetchProducts() {
  const response = await fetch(`${API_URL}/products`);
  const products = await response.json();

  productList.innerHTML = '';

  products.forEach(product => {
    const tr = document.createElement('tr');

    // textContent evita que um texto do banco vire HTML na página
    [product.id, product.name, product.description || '-', formatPrice(product.price)]
      .forEach(value => {
        const td = document.createElement('td');
        td.textContent = value;
        tr.appendChild(td);
      });

    const actions = document.createElement('td');

    const updateButton = document.createElement('button');
    updateButton.textContent = 'Editar';
    updateButton.addEventListener('click', () => openUpdateForm(product));
    actions.appendChild(updateButton);

    const deleteButton = document.createElement('button');
    deleteButton.textContent = 'Excluir';
    deleteButton.className = 'danger';
    deleteButton.addEventListener('click', async () => {
      if (!confirm(`Excluir "${product.name}"?`)) return;
      await deleteProduct(product.id);
      await fetchProducts();
    });
    actions.appendChild(deleteButton);

    tr.appendChild(actions);
    productList.appendChild(tr);
  });
}

// ---------- CADASTRAR (POST /products) — melhoria 1: envia a descrição ----------
addProductForm.addEventListener('submit', async event => {
  event.preventDefault();
  const name = addProductForm.elements['name'].value;
  const description = addProductForm.elements['description'].value;
  const price = addProductForm.elements['price'].value;
  await addProduct(name, description, price);
  addProductForm.reset();
  await fetchProducts(); // atualiza a lista sem recarregar a página
});

async function addProduct(name, description, price) {
  // O back responde com texto ("created!!"), por isso usamos text() e não json()
  const response = await fetch(`${API_URL}/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, description, price })
  });
  return response.text();
}

// ---------- ATUALIZAR (PUT /products/:id) — melhoria 2 ----------
function openUpdateForm(product) {
  updateProductId.value = product.id;
  updateProductName.value = product.name;
  updateProductDescription.value = product.description || '';
  updateProductPrice.value = product.price;
  updateSection.hidden = false;
  updateSection.scrollIntoView({ behavior: 'smooth' });
}

function closeUpdateForm() {
  updateProductForm.reset();
  updateSection.hidden = true;
}

updateProductForm.addEventListener('submit', async event => {
  event.preventDefault();
  await updateProduct(
    updateProductId.value,
    updateProductName.value,
    updateProductDescription.value,
    updateProductPrice.value
  );
  closeUpdateForm();
  await fetchProducts();
});

cancelUpdateButton.addEventListener('click', closeUpdateForm);

async function updateProduct(id, name, description, price) {
  const response = await fetch(`${API_URL}/products/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, description, price })
  });
  return response.text();
}

// ---------- EXCLUIR (DELETE /products/:id) ----------
async function deleteProduct(id) {
  const response = await fetch(`${API_URL}/products/${id}`, { method: 'DELETE' });
  return response.text();
}

// ---------- CONSULTAR POR ID (GET /products/:id) — melhoria 3 ----------
searchForm.addEventListener('submit', async event => {
  event.preventDefault();
  const id = searchForm.elements['search-id'].value;
  const response = await fetch(`${API_URL}/products/${id}`);
  const data = await response.json(); // o back devolve uma lista com 0 ou 1 produto

  searchResult.innerHTML = '';
  if (!data || data.length === 0) {
    searchResult.textContent = `Nenhum produto com ID ${id}.`;
    return;
  }

  const product = data[0];
  const lines = [
    `ID: ${product.id}`,
    `Nome: ${product.name}`,
    `Descrição: ${product.description || '-'}`,
    `Preço: ${formatPrice(product.price)}`
  ];
  lines.forEach(text => {
    const p = document.createElement('p');
    p.textContent = text;
    searchResult.appendChild(p);
  });
});

// Carrega a lista quando a página abre
fetchProducts();

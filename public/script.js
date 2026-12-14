// Base URL: https://http-api-1.zavhorodnii.org
// Docs:     https://http-api-1.zavhorodnii.org/doc

const API_URL = "https://http-api-1.zavhorodnii.org"
const catalogListEl = document.getElementById("products");
const [prevBtn, nextBtn] = document.querySelectorAll("#pagination .btn");
const pageInfo = document.querySelector('#pagination .page-info')
const showingInfo = document.querySelector('.container .catalog-header .status')
const LIMIT=3;
let currentPage = 1;
let totalPages = 10;
let totalProducts = 0;
let currentProducts = LIMIT;

async function getCatalog(pageNumber = 1, pageLimit = LIMIT) {
  const url = `${API_URL}/api/products?page=${pageNumber}&limit=${pageLimit}`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Failed to fetch the API!");
  }

  const { data, pagination } = await response.json();
  return { data, pagination };
}

function createCatalogElement(element) {
      // <li class="product featured">
      //   <div class="product-thumb"></div>
      //   <div class="product-info">
      //     <div class="product-top">
      //       <h2 class="product-title">TechPro Laptop Pro</h2>
      //       <span class="label label-featured">Featured</span>
      //     </div>
      //     <p class="product-desc">High-performance laptop with 16GB RAM and 512GB SSD</p>
      //     <dl class="product-specs">
      //       <div><dt>SKU</dt><dd>TP-LP-001</dd></div>
      //       <div><dt>Rating</dt><dd>4.6 / 5 (128)</dd></div>
      //       <div><dt>Weight</dt><dd>4.5 kg</dd></div>
      //     </dl>
      //   </div>
      //   <div class="product-side">
      //     <p class="price">
      //       <span class="sale">$1,199.99</span>
      //       <span class="old-price">$1,299.99</span>
      //     </p>
      //     <p class="stock in-stock">In stock · 25 pcs</p>
      //     <button type="button" class="btn btn-primary">Add to wishlist</button>
      //   </div>
      // </li>
  const productEl = document.createElement('li');
  productEl.className = 'product'

  const productThumb = document.createElement('div');
  productThumb.className = "product-thumb"

  productEl.appendChild(productThumb);


  const productInfo = document.createElement('div');
  productInfo.className = 'product-info';

  productEl.appendChild(productInfo);

  const productTop = document.createElement('div');
  productTop.className = 'product-top'

  productInfo.appendChild(productTop);

  const productTitle = document.createElement('h2');
  productTitle.className = 'product-title';
  productTitle.innerText = element.name;

  productTop.appendChild(productTitle);

  if(element.is_featured) {
    productEl.className = 'product featured'
    const productLabel = document.createElement('span');
    productLabel.className = 'label label-featured';
    productLabel.innerText = "Featured";

    productTop.appendChild(productLabel);
  }
  
  const productDescription = document.createElement('p');
  productDescription.className = 'product-desc'
  productDescription.innerText = element.description;

  productInfo.appendChild(productDescription);

  const productSpecs = document.createElement('dl');
  productSpecs.className = 'product-specs'

  productInfo.appendChild(productSpecs);

  // stocks
  const sku = document.createElement('div');
  const innerSku = document.createElement('dt');
  sku.appendChild(innerSku);
  innerSku.innerText = "SKU";
  const skuValue = document.createElement('dd');
  sku.appendChild(skuValue);
  skuValue.innerText = element.sku;

  const rating = document.createElement('div');
  const innerRating = document.createElement('dt');
  rating.appendChild(innerRating);
  innerRating.innerText = "Rating";
  const ratingValue = document.createElement('dd');
  rating.appendChild(ratingValue);
  ratingValue.innerText = `${element.rating_average} / 5 (${element.rating_count})`;

  const weight = document.createElement('div');
  const innerWeight = document.createElement('dt');
  weight.appendChild(innerWeight);
  innerWeight.innerText = "Weight";
  const weightValue = document.createElement('dd');
  weight.appendChild(weightValue);
  weightValue.innerText = `${element.weight} kg`;

  productSpecs.appendChild(sku);
  productSpecs.appendChild(rating);
  productSpecs.appendChild(weight);
  // stocks end

  const productSide = document.createElement('div');
  productSide.className = 'product-side'

  productEl.appendChild(productSide);

  const priceEl = document.createElement('p');
  priceEl.className = 'price';

  productSide.appendChild(priceEl);

  if(element.sale_price == null) {
    //<p class="price">$249.99</p>
    priceEl.innerText = `$${element.price}`;
  }
  else {
    const sale = document.createElement('span');
    sale.className = 'sale';
    sale.innerText = `$${element.sale_price}`
    priceEl.appendChild(sale);

    const oldPrice = document.createElement('span');
    oldPrice.className = 'old-price';
    oldPrice.innerText = `$${element.price}`
    priceEl.appendChild(oldPrice);
  }

  const stockEl = document.createElement('p');
  stockEl.className = 'stock in-stock';
  productSide.appendChild(stockEl);
  stockEl.innerText = `In stock · ${element.stock_quantity} pcs`

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn btn-primary';
  button.innerText = "Add to wishlist";

  productSide.appendChild(button);

  if(element.stock_quantity <= element.min_stock_level) {
    stockEl.className = 'stock low'
    stockEl.innerText = `Low stock · ${element.stock_quantity} pcs`
    productEl.className = 'product low-stock'
  }

  if(element.sale_price < element.price && element.sale_price != null && !element.is_featured) {
    const discount = Math.round(((element.price - element.sale_price) / element.price)*100)
    
    const discountElement = document.createElement('span');
    discountElement.className = 'label label-sale';
    discountElement.innerText = `-${discount}%`;

    productTop.appendChild(discountElement)
  }


  return productEl;
}

async function onPrevButtonClicked() {
  if(currentPage <= 1) {
    return;
  }
  currentPage--;
  currentProducts-=LIMIT;
  pageInfo.innerText = `${currentPage} / ${totalPages}`
  showingInfo.innerText = `Showing ${currentProducts} of ${totalProducts} products`
  nextBtn.removeAttribute('disabled')
  await loadCatalog();
}
async function onNextButtonClicked() {
  if(currentPage >= totalPages) {
    return;
  }
  currentPage++;
  currentProducts+=LIMIT;
  pageInfo.innerText = `${currentPage} / ${totalPages}`
  showingInfo.innerText = `Showing ${currentProducts} of ${totalProducts} products`
  prevBtn.removeAttribute('disabled')
  await loadCatalog();
}

async function loadCatalog() {
  if(currentPage <= 1) {
    prevBtn.setAttribute('disabled', '')
  }
  if(currentPage >= totalPages) {
    nextBtn.setAttribute('disabled', '')
  }
  const { data, pagination } = await getCatalog(currentPage);

  const fragment = new DocumentFragment();
  for(const item of data) {
    const productEl = createCatalogElement(item);

    fragment.appendChild(productEl);
  }

  totalPages = pagination.totalPages;
  totalProducts = pagination.total;
  pageInfo.innerText = `${currentPage} / ${totalPages}`
  if(currentProducts > totalProducts) {
    showingInfo.innerText = `Shwoing ${totalProducts} of ${totalProducts} products`;
  }
  
  catalogListEl.replaceChildren(fragment);
}

function init() {
  prevBtn.addEventListener('click', onPrevButtonClicked);
  nextBtn.addEventListener('click', onNextButtonClicked);
}

async function main() {
  init();
  loadCatalog();
}
main();
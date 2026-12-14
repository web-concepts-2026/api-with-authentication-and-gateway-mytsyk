const TOKEN_KEY = "auth_token";
const LIMIT = 3;

// views
const loginViewEl = document.getElementById("login-view");
const catalogViewEl = document.getElementById("catalog-view");
const headerActionsEl = document.getElementById("header-actions");
const userGreetingEl = document.getElementById("user-greeting");
const logoutBtn = document.getElementById("logout-btn");

// login
const loginForm = document.getElementById("login-form");
const loginInput = document.getElementById("login-input");
const passwordInput = document.getElementById("password-input");
const loginErrorEl = document.getElementById("login-error");

// catalog
const catalogListEl = document.getElementById("products");
const [prevBtn, nextBtn] = document.querySelectorAll("#pagination .btn");
const pageInfo = document.querySelector("#pagination .page-info");
const showingInfo = document.getElementById("status");

let currentPage = 1;
let totalPages = 1;
let totalProducts = 0;

function decodeJwtPayload(token) {
	try {
		const payloadBase64Url = token.split('.')[1];
		const base64 = payloadBase64Url.replace(/-/g, "+").replace(/_/g, "/");
		const json = atob(base64);
		return JSON.parse(json);
	} catch {
		return null;
	}
}

function showLoginView(errorMessage = "") {
	loginViewEl.hidden = false;
	catalogViewEl.hidden = true;
	headerActionsEl.hidden = true;

	if (errorMessage) {
		loginErrorEl.textContent = errorMessage;
		loginErrorEl.hidden = false;
	} else {
		loginErrorEl.hidden = true;
	}
}

function showCatalogView(loginName) {
	loginViewEl.hidden = true;
    catalogViewEl.hidden = false;
    headerActionsEl.hidden = false;
    userGreetingEl.textContent = `Signed in as ${loginName}`;
}

function logout(reasonMessage = "") {
	localStorage.removeItem(TOKEN_KEY);
	currentPage = 1;
	showLoginView(reasonMessage);
}

async function handleLoginSubmit(event) {
	event.preventDefault();
	loginErrorEl.hidden = true;

	const login = loginInput.value.trim();
	const password = passwordInput.value;

	try {
		const response = await fetch("/auth", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ login, password }),
		});

		if (!response.ok) {
			showLoginView("Invalid login or password.");
			return;
		}

		const { token } = await response.json();
		localStorage.setItem(TOKEN_KEY, token);
		passwordInput.value = "";

		const payload = decodeJwtPayload(token);
		showCatalogView(payload?.login || login);
		await loadCatalog();
	} catch(err) {
		showLoginView(`Unknown error: ${err.message}`);
	}
}

async function getCatalog(pageNumber = 1, pageLimit = LIMIT) {
	const token = localStorage.getItem(TOKEN_KEY);
	const url = `/api/products?page=${pageNumber}&limit=${pageLimit}`;
	
	const response = await fetch(url, {
		headers: {
			Authorization: `Bearer ${token}`,
		},
	});

	if (response.status === 401) {
		logout("Session expired. Please log in again.");
		return null;
	}

	if (!response.ok) {
		throw new Error("Failed to fetch products from gateway.");
	}

	const { data, pagination } = await response.json();
	return { data, pagination };
}

function createCatalogElement(element) {
    const productEl = document.createElement("li");
    productEl.className = "product";

    const productThumb = document.createElement("div");
    productThumb.className = "product-thumb";
    productEl.appendChild(productThumb);

    const productInfo = document.createElement("div");
    productInfo.className = "product-info";
    productEl.appendChild(productInfo);

    const productTop = document.createElement("div");
    productTop.className = "product-top";
    productInfo.appendChild(productTop);

    const productTitle = document.createElement("h2");
    productTitle.className = "product-title";
    productTitle.innerText = element.name;
    productTop.appendChild(productTitle);

    if (element.is_featured) {
        productEl.className = "product featured";
        const productLabel = document.createElement("span");
        productLabel.className = "label label-featured";
        productLabel.innerText = "Featured";
        productTop.appendChild(productLabel);
    }

    const productDescription = document.createElement("p");
    productDescription.className = "product-desc";
    productDescription.innerText = element.description;
    productInfo.appendChild(productDescription);

    const productSpecs = document.createElement("dl");
    productSpecs.className = "product-specs";
    productInfo.appendChild(productSpecs);

    const sku = document.createElement("div");
    const innerSku = document.createElement("dt");
    innerSku.innerText = "SKU";
    const skuValue = document.createElement("dd");
    skuValue.innerText = element.sku;
    sku.append(innerSku, skuValue);

    const rating = document.createElement("div");
    const innerRating = document.createElement("dt");
    innerRating.innerText = "Rating";
    const ratingValue = document.createElement("dd");
    ratingValue.innerText = `${element.rating_average} / 5 (${element.rating_count})`;
    rating.append(innerRating, ratingValue);

    const weight = document.createElement("div");
    const innerWeight = document.createElement("dt");
    innerWeight.innerText = "Weight";
    const weightValue = document.createElement("dd");
    weightValue.innerText = `${element.weight} kg`;
    weight.append(innerWeight, weightValue);

    productSpecs.append(sku, rating, weight);

    const productSide = document.createElement("div");
    productSide.className = "product-side";
    productEl.appendChild(productSide);

    const priceEl = document.createElement("p");
    priceEl.className = "price";
    productSide.appendChild(priceEl);

    if (element.sale_price == null) {
        priceEl.innerText = `$${element.price}`;
    } else {
        const sale = document.createElement("span");
        sale.className = "sale";
        sale.innerText = `$${element.sale_price}`;

        const oldPrice = document.createElement("span");
        oldPrice.className = "old-price";
        oldPrice.innerText = `$${element.price}`;
        priceEl.append(sale, oldPrice);
    }

    const stockEl = document.createElement("p");
    stockEl.className = "stock in-stock";
    stockEl.innerText = `In stock · ${element.stock_quantity} pcs`;
    productSide.appendChild(stockEl);

    const button = document.createElement("button");
    button.type = "button";
    button.className = "btn btn-primary";
    button.innerText = "Add to wishlist";
    productSide.appendChild(button);

    if (element.stock_quantity <= element.min_stock_level) {
        stockEl.className = "stock low";
        stockEl.innerText = `Low stock · ${element.stock_quantity} pcs`;
        productEl.className = "product low-stock";
    }

    if (element.sale_price < element.price && element.sale_price != null && !element.is_featured) {
        const discount = Math.round(((element.price - element.sale_price) / element.price) * 100);
        const discountElement = document.createElement("span");
        discountElement.className = "label label-sale";
        discountElement.innerText = `-${discount}%`;
        productTop.appendChild(discountElement);
    }

    return productEl;
}

async function onPrevButtonClicked() {
    if (currentPage <= 1) return;
    currentPage--;
    await loadCatalog();
}

async function onNextButtonClicked() {
    if (currentPage >= totalPages) return;
    currentPage++;
    await loadCatalog();
}

async function loadCatalog() {
	try {
		const result = await getCatalog(currentPage, LIMIT);
		if (!result) return;

		const { data, pagination } = result;
		const fragment = new DocumentFragment();
		for (const item of data) {
			fragment.appendChild(createCatalogElement(item));
		}

		totalPages = pagination.totalPages;
		totalProducts = pagination.total;

		const shownSoFar = Math.min(currentPage * LIMIT, totalProducts);
		showingInfo.innerText = `Showing ${shownSoFar} of ${totalProducts} products`;
        pageInfo.innerText = `${currentPage} / ${totalPages}`;

        prevBtn.disabled = currentPage <= 1;
        nextBtn.disabled = currentPage >= totalPages;

        catalogListEl.replaceChildren(fragment);
	} catch (err) {
		showingInfo.className = "status error";
		showingInfo.innerText = "Failed to load products.";
	} 
}

function init() {
	loginForm.addEventListener("submit", handleLoginSubmit);
    logoutBtn.addEventListener("click", () => logout());
    prevBtn.addEventListener("click", onPrevButtonClicked);
    nextBtn.addEventListener("click", onNextButtonClicked);
}

async function main() {
    init();

    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
        showLoginView();
        return;
    }

    const payload = decodeJwtPayload(token);
    if (!payload || !payload.login) {
        logout();
        return;
    }

    showCatalogView(payload.login);
    await loadCatalog();
}

main();
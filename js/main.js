'use strict';

const cartButton = document.querySelector('#cart-button');
const modal = document.querySelector('.modal-cart');
const close = document.querySelector('.modal-cart .close');
const modalBody = document.querySelector('.modal-cart .modal-body');
const modalPrice = document.querySelector('.modal-pricetag');
const buttonClearCart = document.querySelector('.clear-cart');

const buttonAuth = document.querySelector('.button-auth');
const modalAuth = document.querySelector('.modal-auth');
const closeAuth = document.querySelector('.close-auth');
const logInForm = document.querySelector('#logInForm');
const loginInput = document.querySelector('#login');
const passwordInput = document.querySelector('#password');
const userName = document.querySelector('.user-name');
const buttonOut = document.querySelector('.button-out');

const cardsRestaurants = document.querySelector('.cards-restaurants');
const containerPromo = document.querySelector('.container-promo');
const restaurants = document.querySelector('.restaurants');
const menu = document.querySelector('.menu');
const logo = document.querySelector('.logo');
const cardsMenu = document.querySelector('.cards-menu');
const restaurantTitle = document.querySelector('.restaurant-title');
const rating = document.querySelector('.menu .rating');
const minPrice = document.querySelector('.menu .price');
const category = document.querySelector('.menu .category');

let login = localStorage.getItem('gloDelivery');

const cart = JSON.parse(localStorage.getItem('gloDeliveryCart')) || [];

function saveCart() {
	localStorage.setItem('gloDeliveryCart', JSON.stringify(cart));
}

const getData = async function (url) {
	const response = await fetch(url);
	if (!response.ok) {
		throw new Error(`Помилка за адресою ${url}, статус помилки ${response.status}`);
	}
	return await response.json();
};

function clearFieldError(input) {
	input.classList.remove('input-error');
	input.style.borderColor = '';
	input.placeholder = '';
}

function clearAuthErrors() {
	clearFieldError(loginInput);
	clearFieldError(passwordInput);
}

function toggleModal() {
	modal.classList.toggle('is-open');

	if (modal.classList.contains('is-open')) {
		disableScroll();
	} else {
		enableScroll();
	}
}

function toggleModalAuth() {
	modalAuth.classList.toggle('is-open');
	clearAuthErrors();

	if (modalAuth.classList.contains('is-open')) {
		disableScroll();
	} else {
		enableScroll();
		logInForm.reset();
	}
}

function returnMain() {
	if (!containerPromo || !restaurants || !menu) return;
	containerPromo.classList.remove('hide');
	restaurants.classList.remove('hide');
	menu.classList.add('hide');
}

function authorized() {
	function logOut() {
		login = null;
		localStorage.removeItem('gloDelivery');
		buttonAuth.style.display = '';
		userName.style.display = '';
		buttonOut.style.display = '';
		cartButton.style.display = '';
		userName.textContent = '';
		logInForm.reset();
		buttonOut.removeEventListener('click', logOut);
		checkAuth();
		returnMain();
	}

	userName.textContent = login;
	buttonAuth.style.display = 'none';
	userName.style.display = 'inline';
	buttonOut.style.display = 'flex';
	cartButton.style.display = 'flex';

	buttonOut.addEventListener('click', logOut);
}

function notAuthorized() {
	function logIn(event) {
		event.preventDefault();

		const enteredLogin = loginInput.value.trim();
		const enteredPassword = passwordInput.value.trim();
		let hasError = false;

		if (!enteredLogin) {
			loginInput.classList.add('input-error');
			loginInput.style.borderColor = '#ff4d4f';
			loginInput.placeholder = 'Введіть логін';
			hasError = true;
		} else {
			clearFieldError(loginInput);
		}

		if (!enteredPassword) {
			passwordInput.classList.add('input-error');
			passwordInput.style.borderColor = '#ff4d4f';
			passwordInput.placeholder = 'Введіть пароль';
			hasError = true;
		} else {
			clearFieldError(passwordInput);
		}

		if (hasError) {
			if (!enteredLogin) {
				loginInput.focus();
			} else {
				passwordInput.focus();
			}
			return;
		}

		login = enteredLogin;
		localStorage.setItem('gloDelivery', login);

		toggleModalAuth();
		buttonAuth.removeEventListener('click', toggleModalAuth);
		closeAuth.removeEventListener('click', toggleModalAuth);
		logInForm.removeEventListener('submit', logIn);
		logInForm.reset();
		checkAuth();
	}

	buttonAuth.addEventListener('click', toggleModalAuth);
	closeAuth.addEventListener('click', toggleModalAuth);
	logInForm.addEventListener('submit', logIn);
}

function checkAuth() {
	if (login) {
		authorized();
	} else {
		notAuthorized();
	}
}

function createCardRestaurant({
	image,
	kitchen,
	name,
	price,
	products,
	stars,
	time_of_delivery: timeOfDelivery,
}) {
	const card = `
		<a class="card card-restaurant"
			data-products="${products}"
			data-name="${name}"
			data-price="${price}"
			data-stars="${stars}"
			data-kitchen="${kitchen}">
			<img src="${image}" alt="${name}" class="card-image" />
			<div class="card-text">
				<div class="card-heading">
					<h3 class="card-title">${name}</h3>
					<span class="card-tag tag">${timeOfDelivery} хв</span>
				</div>
				<div class="card-info">
					<div class="rating">${stars}</div>
					<div class="price">Від ${price} ₴</div>
					<div class="category">${kitchen}</div>
				</div>
			</div>
		</a>
	`;

	cardsRestaurants.insertAdjacentHTML('beforeend', card);
}

function createCardGood({ description, id, image, name, price }) {
	const card = document.createElement('div');
	card.className = 'card';
	card.id = id;

	card.insertAdjacentHTML('beforeend', `
		<img src="${image}" alt="${name}" class="card-image" />
		<div class="card-text">
			<div class="card-heading">
				<h3 class="card-title card-title-reg">${name}</h3>
			</div>
			<div class="card-info">
				<div class="ingredients">${description}</div>
			</div>
			<div class="card-buttons">
				<button class="button button-primary button-add-cart" id="${id}">
					<span class="button-card-text">У кошик</span>
					<span class="button-cart-svg"></span>
				</button>
				<strong class="card-price card-price-bold">${price} ₴</strong>
			</div>
		</div>
	`);

	cardsMenu.insertAdjacentElement('beforeend', card);
}

function openGoods(event) {
	const target = event.target;
	const restaurant = target.closest('.card-restaurant');

	if (restaurant) {
		if (!login) {
			toggleModalAuth();
			return;
		}

		const { products, name, price, stars, kitchen } = restaurant.dataset;

		cardsMenu.textContent = '';
		containerPromo.classList.add('hide');
		restaurants.classList.add('hide');
		menu.classList.remove('hide');

		if (restaurantTitle) restaurantTitle.textContent = name;
		if (rating) rating.textContent = stars;
		if (minPrice) minPrice.textContent = `Від ${price} ₴`;
		if (category) category.textContent = kitchen;

		getData(`./db/${products}`)
			.then(function (data) {
				data.forEach(createCardGood);
			})
			.catch(function (error) {
				console.error(error);
			});
	}
}

function addToCart(event) {
	const target = event.target;
	const buttonAddToCart = target.closest('.button-add-cart');

	if (buttonAddToCart) {
		const card = target.closest('.card');
		const title = card.querySelector('.card-title-reg').textContent;
		const cost = card.querySelector('.card-price').textContent;
		const id = buttonAddToCart.id;

		const food = cart.find(function (item) {
			return item.id === id;
		});

		if (food) {
			food.count += 1;
		} else {
			cart.push({
				id,
				title,
				cost,
				count: 1,
			});
		}

		saveCart();
	}
}

function renderCart() {
	modalBody.textContent = '';

	cart.forEach(function ({ id, title, cost, count }) {
		const itemCart = `
			<div class="food-row">
				<span class="food-name">${title}</span>
				<strong class="food-price">${cost}</strong>
				<div class="food-counter">
					<button class="counter-button counter-minus" data-id="${id}">-</button>
					<span class="counter">${count}</span>
					<button class="counter-button counter-plus" data-id="${id}">+</button>
				</div>
			</div>
		`;

		modalBody.insertAdjacentHTML('afterbegin', itemCart);
	});

	const totalPrice = cart.reduce(function (result, item) {
		return result + parseFloat(item.cost) * item.count;
	}, 0);

	modalPrice.textContent = `${totalPrice} ₴`;
}

function changeCount(event) {
	const target = event.target;

	if (target.classList.contains('counter-button')) {
		const food = cart.find(function (item) {
			return item.id === target.dataset.id;
		});

		if (!food) return;

		if (target.classList.contains('counter-minus')) {
			food.count--;
			if (food.count === 0) {
				cart.splice(cart.indexOf(food), 1);
			}
		}

		if (target.classList.contains('counter-plus')) {
			food.count++;
		}

		saveCart();
		renderCart();
	}
}

function init() {
	loginInput.addEventListener('input', function () {
		clearFieldError(loginInput);
	});

	passwordInput.addEventListener('input', function () {
		clearFieldError(passwordInput);
	});

	modalAuth.addEventListener('click', function (event) {
		if (event.target.classList.contains('is-open')) {
			toggleModalAuth();
		}
	});

	cartButton.addEventListener('click', function () {
		renderCart();
		toggleModal();
	});

	close.addEventListener('click', toggleModal);

	modal.addEventListener('click', function (event) {
		if (event.target.classList.contains('is-open')) {
			toggleModal();
		}
	});

	buttonClearCart.addEventListener('click', function () {
		cart.length = 0;
		saveCart();
		renderCart();
	});

	modalBody.addEventListener('click', changeCount);

	if (cardsMenu) {
		cardsMenu.addEventListener('click', addToCart);
	}

	if (cardsRestaurants) {
		cardsRestaurants.addEventListener('click', openGoods);
		logo.addEventListener('click', returnMain);

		getData('./db/partners.json')
			.then(function (data) {
				data.forEach(createCardRestaurant);
			})
			.catch(function (error) {
				console.error(error);
			});
	}

	checkAuth();
}

init();

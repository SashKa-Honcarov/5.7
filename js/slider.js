'use strict';

(function initPromoSlider() {
	const promoSlider = document.querySelector('.container-promo.swiper');
	if (!promoSlider || typeof Swiper === 'undefined') return;

	new Swiper(promoSlider, {
		loop: true,
		slidesPerView: 1,
		spaceBetween: 20,
		speed: 600,
		grabCursor: true,
		autoplay: {
			delay: 4000,
			disableOnInteraction: false,
		},
		pagination: {
			el: '.swiper-pagination',
			clickable: true,
		},
		navigation: {
			nextEl: '.swiper-button-next',
			prevEl: '.swiper-button-prev',
		},
	});
})();

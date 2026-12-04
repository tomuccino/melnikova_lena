/* =========================================================
   1. КАРУСЕЛЬ СЕРТИФИКАТОВ
   ========================================================= */
(function () {
    const carousel = document.querySelector('[data-carousel]');
    if (!carousel) return;

    const track    = carousel.querySelector('.carousel__track');
    const slides   = Array.from(carousel.querySelectorAll('.carousel__slide'));
    const prevBtn  = carousel.querySelector('.carousel__btn--prev');
    const nextBtn  = carousel.querySelector('.carousel__btn--next');
    const dotsWrap = carousel.querySelector('.carousel__dots');

    let slidesPerView = getSlidesPerView();
    let index = 0;
    let maxIndex = Math.max(0, slides.length - slidesPerView);

    function getSlidesPerView() {
        const w = window.innerWidth;
        if (w <= 576) return 1;
        if (w <= 992) return 2;
        return 3;
    }

    function getGap() {
        return parseFloat(getComputedStyle(track).gap) || 0;
    }

    function getSlideWidth() {
        return slides[0].getBoundingClientRect().width + getGap();
    }

    function buildDots() {
        dotsWrap.innerHTML = '';
        for (let i = 0; i <= maxIndex; i++) {
            const dot = document.createElement('button');
            dot.className = 'carousel__dot';
            dot.type = 'button';
            dot.setAttribute('aria-label', 'Слайд ' + (i + 1));
            dot.addEventListener('click', () => goTo(i));
            dotsWrap.appendChild(dot);
        }
    }

    function updateDots() {
        const dots = dotsWrap.children;
        for (let i = 0; i < dots.length; i++) {
            dots[i].classList.toggle('is-active', i === index);
        }
    }

    function goTo(newIndex) {
        if (newIndex < 0) {
            index = maxIndex;
        } else if (newIndex > maxIndex) {
            index = 0;
        } else {
            index = newIndex;
        }
        const offset = -index * getSlideWidth();
        track.style.transform = 'translateX(' + offset + 'px)';
        updateDots();
    }

    function carouselNext() { goTo(index + 1); }
    function carouselPrev() { goTo(index - 1); }

    prevBtn.addEventListener('click', carouselPrev);
    nextBtn.addEventListener('click', carouselNext);

    carousel.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft')  carouselPrev();
        if (e.key === 'ArrowRight') carouselNext();
    });

    /* Свайп */
    let startX = 0;
    let isDragging = false;

    track.addEventListener('touchstart', (e) => {
        startX = e.touches[0].clientX;
        isDragging = true;
        track.style.transition = 'none';
    }, { passive: true });

    track.addEventListener('touchmove', (e) => {
        if (!isDragging) return;
        const dx = e.touches[0].clientX - startX;
        const offset = -index * getSlideWidth() + dx;
        track.style.transform = 'translateX(' + offset + 'px)';
    }, { passive: true });

    track.addEventListener('touchend', (e) => {
        isDragging = false;
        track.style.transition = '';
        const dx = e.changedTouches[0].clientX - startX;
        if (Math.abs(dx) > 50) {
            dx < 0 ? carouselNext() : carouselPrev();
        } else {
            goTo(index);
        }
    });

    /* Ресайз */
    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            slidesPerView = getSlidesPerView();
            maxIndex = Math.max(0, slides.length - slidesPerView);
            if (index > maxIndex) index = maxIndex;
            buildDots();
            goTo(index);
        }, 150);
    });

    buildDots();
    goTo(0);
})();


/* =========================================================
   2. ЛАЙТБОКС
   ========================================================= */
(function () {
    const lightbox = document.getElementById('lightbox');
    if (!lightbox) return;

    const lbImg    = lightbox.querySelector('.lightbox__img');
    const lbClose  = lightbox.querySelector('.lightbox__close');
    const lbPrev   = lightbox.querySelector('.lightbox__btn--prev');
    const lbNext   = lightbox.querySelector('.lightbox__btn--next');
    const lbCount  = lightbox.querySelector('.lightbox__counter');

    const images = Array.from(document.querySelectorAll('.carousel__slide img'));
    let current = 0;
    let startX = 0;
    let isDown = false;

    function lbOpen(i) {
        current = i;
        lbUpdate();
        lightbox.classList.add('is-open');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }

    function lbCloseFn() {
        lightbox.classList.remove('is-open');
        lightbox.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    function lbUpdate() {
        const img = images[current];
        lbImg.src = img.src;
        lbImg.alt = img.alt;
        lbCount.textContent = (current + 1) + ' / ' + images.length;
    }

    function lbNextFn() {
        current = (current + 1) % images.length;
        lbUpdate();
    }

    function lbPrevFn() {
        current = (current - 1 + images.length) % images.length;
        lbUpdate();
    }

    images.forEach((img, i) => {
        img.addEventListener('click', () => lbOpen(i));
    });

    lbClose.addEventListener('click', lbCloseFn);
    lbNext.addEventListener('click', (e) => { e.stopPropagation(); lbNextFn(); });
    lbPrev.addEventListener('click', (e) => { e.stopPropagation(); lbPrevFn(); });

    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) lbCloseFn();
    });

    document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('is-open')) return;
        if (e.key === 'Escape')     lbCloseFn();
        if (e.key === 'ArrowRight') lbNextFn();
        if (e.key === 'ArrowLeft')  lbPrevFn();
    });

    lightbox.addEventListener('touchstart', (e) => {
        startX = e.touches[0].clientX;
        isDown = true;
    }, { passive: true });

    lightbox.addEventListener('touchend', (e) => {
        if (!isDown) return;
        isDown = false;
        const dx = e.changedTouches[0].clientX - startX;
        if (Math.abs(dx) > 50) {
            dx < 0 ? lbNextFn() : lbPrevFn();
        }
    });
})();


/* =========================================================
   3. ПЕРЕКЛЮЧАТЕЛЬ ТЕМ
   ========================================================= */
document.documentElement.setAttribute('data-theme', 'lavender-light');

document.querySelectorAll('.theme-switcher button').forEach(btn => {
    btn.addEventListener('click', () => {
        document.documentElement.setAttribute('data-theme', btn.dataset.theme);
        document.querySelectorAll('.theme-switcher button').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
    });
});

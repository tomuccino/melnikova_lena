(function () {
        const carousel = document.querySelector('[data-carousel]');
        if (!carousel) return;

        const track = carousel.querySelector('.carousel__track');
        const slides = Array.from(carousel.querySelectorAll('.carousel__slide'));
        const prevBtn = carousel.querySelector('.carousel__btn--prev');
        const nextBtn = carousel.querySelector('.carousel__btn--next');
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
                index = maxIndex;               // зацикливаем назад
            } else if (newIndex > maxIndex) {
                index = 0;                      // зацикливаем вперёд
            } else {
                index = newIndex;
            }
            const offset = -index * getSlideWidth();
            track.style.transform = 'translateX(' + offset + 'px)';
            updateDots();
        }

        function next() { goTo(index + 1); }
        function prev() { goTo(index - 1); }

        /* Кнопки */
        prevBtn.addEventListener('click', prev);
        nextBtn.addEventListener('click', next);

        /* Клавиатура */
        carousel.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') prev();
            if (e.key === 'ArrowRight') next();
        });

        /* Свайп (тач) */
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
                dx < 0 ? next() : prev();
            } else {
                goTo(index); // возврат
            }
        });

        /* Пересчёт при ресайзе */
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

        /* Старт */
        buildDots();
        goTo(0);


    // 
    // lightbox
    // 

    const lightbox = document.getElementById('lightbox');
    if (!lightbox) return;

    const lbImg    = lightbox.querySelector('.lightbox__img');
    const lbClose  = lightbox.querySelector('.lightbox__close');
    const lbPrev   = lightbox.querySelector('.lightbox__btn--prev');
    const lbNext   = lightbox.querySelector('.lightbox__btn--next');
    const lbCount  = lightbox.querySelector('.lightbox__counter');

    // Собираем все картинки сертификатов (в порядке следования)
    const images = Array.from(document.querySelectorAll('.carousel__slide img'));
    let current = 0;

    function open(index) {
        current = index;
        update();
        lightbox.classList.add('is-open');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden'; // блокируем скролл страницы
    }

    function close() {
        lightbox.classList.remove('is-open');
        lightbox.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    function update() {
        const img = images[current];
        lbImg.src = img.src;
        lbImg.alt = img.alt;
        lbCount.textContent = (current + 1) + ' / ' + images.length;
    }

    function next() {
        current = (current + 1) % images.length;
        update();
    }

    function prev() {
        current = (current - 1 + images.length) % images.length;
        update();
    }

    // Клик по картинке в карусели — открыть
    images.forEach((img, i) => {
        img.addEventListener('click', () => open(i));
    });

    // Кнопки лайтбокса
    lbClose.addEventListener('click', close);
    lbNext.addEventListener('click', (e) => { e.stopPropagation(); next(); });
    lbPrev.addEventListener('click', (e) => { e.stopPropagation(); prev(); });

    // Клик по фону (не по картинке и не по кнопкам) — закрыть
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) close();
    });

    // Клавиатура
    document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('is-open')) return;
        if (e.key === 'Escape')     close();
        if (e.key === 'ArrowRight') next();
        if (e.key === 'ArrowLeft')  prev();
    });

    // Свайп на мобильных
    startX = 0, isDown = false;
    lightbox.addEventListener('touchstart', (e) => {
        startX = e.touches[0].clientX;
        isDown = true;
    }, { passive: true });

    lightbox.addEventListener('touchend', (e) => {
        if (!isDown) return;
        isDown = false;
        const dx = e.changedTouches[0].clientX - startX;
        if (Math.abs(dx) > 50) {
            dx < 0 ? next() : prev();
        }
    });
    })();
    document.documentElement.setAttribute('data-theme', 'lavender-light');

    document.querySelectorAll('.theme-switcher button').forEach(btn => {
        btn.addEventListener('click', () => {
            document.documentElement.setAttribute('data-theme', btn.dataset.theme);
            document.querySelectorAll('.theme-switcher button').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });

(() => {
  const COURSES = [
    {
      year: '2020',
      items: [{ title: 'Направленная костная регенерация', author: 'Евгений Барисов' }],
    },
    {
      year: '2021',
      items: [
        {
          title: 'Ошибки и алгоритмы обнаружения дополнительных корневых каналов',
          author: 'Ирина Завьялова',
        },
        { title: 'Особенности изоляции при сильно разрушенных зубах', author: 'Иван Казадаев' },
        { title: 'Керамические реставрации', author: 'Багир Мехтиев' },
        { title: 'Дентальная фотография', author: 'Андрей Швецов' },
        {
          title: 'Важность точного воспроизведения в прямой реставрации фронтальной группы зубов',
          author: 'Мария Бессонова',
        },
        { title: 'Удаление зубов: просто о сложном', author: 'Дадаш Омаров' },
        { title: 'Антисептическая обработка каналов', author: 'Андрей Афанютин' },
      ],
    },
    {
      year: '2022',
      items: [
        {
          title:
            'Современные решения для эффективного выполнения реставрации зубов после эндодонтического лечения',
          author: 'Евгения Дорофеева',
        },
        { title: 'Керамические виниры: от планирования до фиксации', author: 'Артур Лукьяненко' },
        { title: 'Открытый синус-лифтинг без графта', author: 'Роман Юркевич' },
        {
          title: 'Различные методы устранения рецессий десны в области зубов',
          author: 'Максим Лебедев',
        },
        { title: 'Пародонтальная карта', author: 'Раиса Обухова' },
      ],
    },
    {
      year: '2023',
      items: [
        { title: 'Протоколы костных аугментаций', author: 'Татьяна Ковалёва' },
        { title: 'Направленная костная регенерация', author: 'Дильмурат Мирбакиев' },
        { title: 'День INIBSA', author: 'Татьяна Бояркина' },
        { title: 'Цифровая окклюзия и сплит-терапия', author: 'Пулат Кучкаров' },
      ],
    },
    {
      year: '2024',
      items: [
        {
          title: 'Цифровое планирование. От фотографии до примерки mock-up',
          author: 'Bend Stomatology',
        },
        { title: 'Ключи к успешной эндодонтии', author: 'Юлия Матухна' },
        { title: 'Выдвигать или не выдвигать', author: 'Владимир Косолапов' },
        { title: 'День Ivoclar', author: 'Алексей Бошмаков' },
      ],
    },
    {
      year: '2025',
      items: [
        { title: 'Эволюция дизайна препарирования', author: 'Константин Верзилов' },
        { title: 'Базовый курс по имплантации', author: 'Александр Пагалин' },
      ],
    },
  ];
  const GALLERY_GAP = 28;
  const DRAG_THRESHOLD = 6;
  const DOCK_HIDE_AFTER_SCROLL = 200;
  const DOCK_IDLE_MS = 3000;
  const DOCK_TAP_LOCK_MS = 2200;
  const DOCK_SCROLL_LOCK_MS = 1200;
  const DOCK_SECTION_IDS = ['top', 'works', 'education', 'technology', 'contact'];

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
  const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function renderCourses() {
    $('#courses').innerHTML = COURSES.map(
      ({ year, items }) => `
        <div>
          <h4>${year}</h4>
          <ul>${items.map(({ title, author }) => `<li><b>«${title}»</b>${author}</li>`).join('')}</ul>
        </div>`,
    ).join('');
    $('#courses-count').dataset.countTo = COURSES.reduce(
      (total, { items }) => total + items.length,
      0,
    );
  }

  function splitIntoWords() {
    return $$('.word-light').flatMap((element) => {
      element.innerHTML = element.textContent
        .trim()
        .split(/[ \t\r\n]+/)
        .map((word) => `<span class="word">${word}</span>`)
        .join(' ');
      return $$('.word', element);
    });
  }

  function animateCount(element) {
    const target = Number(element.dataset.countTo);
    const duration = 1800;
    const start = performance.now();
    const step = (now) => {
      const progress = clamp((now - start) / duration);
      element.textContent = Math.round(target * (1 - (1 - progress) ** 4));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function initReveal() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
          if (entry.target.dataset.countTo) animateCount(entry.target);
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -6% 0px' },
    );
    $$(
      '[data-reveal], [data-reveal-lines], [data-reveal-slide], .image-frame, [data-count-to]',
    ).forEach((element) => observer.observe(element));
    setTimeout(() => {
      $$('.hero [data-reveal], .hero [data-reveal-lines]').forEach((element) => {
        element.classList.add('is-visible');
        observer.unobserve(element);
      });
    }, 60);
    if (prefersReducedMotion) {
      $$('[data-count-to]').forEach((element) => {
        element.textContent = element.dataset.countTo;
      });
    }
  }

  function initStagesScroller() {
    const scroller = $('#stages-scroller');
    const progressBar = $('#stages-progress');
    const previousButton = $('#stages-prev');
    const nextButton = $('#stages-next');
    let isDragging = false;
    let dragStartX = 0;
    let dragStartScroll = 0;
    let dragDistance = 0;

    const updateControls = () => {
      const maxScroll = scroller.scrollWidth - scroller.clientWidth;
      const visibleShare = (scroller.scrollLeft + scroller.clientWidth) / scroller.scrollWidth;
      progressBar.style.transform = `scaleX(${clamp(visibleShare, 0.08)})`;
      previousButton.disabled = scroller.scrollLeft < 4;
      nextButton.disabled = scroller.scrollLeft > maxScroll - 4;
    };
    const stepWidth = () => $('figure', scroller).offsetWidth + GALLERY_GAP;
    const scrollByStep = (direction) =>
      scroller.scrollBy({ left: direction * stepWidth(), behavior: 'smooth' });

    scroller.addEventListener('scroll', updateControls, { passive: true });
    addEventListener('resize', updateControls);
    addEventListener('load', updateControls);
    previousButton.addEventListener('click', () => scrollByStep(-1));
    nextButton.addEventListener('click', () => scrollByStep(1));

    scroller.addEventListener('pointerdown', (event) => {
      dragDistance = 0;
      if (event.pointerType !== 'mouse' || event.button) return;
      isDragging = true;
      dragStartX = event.clientX;
      dragStartScroll = scroller.scrollLeft;
      scroller.setPointerCapture(event.pointerId);
      scroller.classList.add('is-dragging');
    });
    scroller.addEventListener('pointermove', (event) => {
      if (!isDragging) return;
      dragDistance = Math.max(dragDistance, Math.abs(event.clientX - dragStartX));
      scroller.scrollLeft = dragStartScroll - (event.clientX - dragStartX);
    });
    const stopDragging = () => {
      isDragging = false;
      scroller.classList.remove('is-dragging');
    };
    scroller.addEventListener('pointerup', stopDragging);
    scroller.addEventListener('pointercancel', stopDragging);

    updateControls();
    return { scroller, wasDragged: () => dragDistance > DRAG_THRESHOLD };
  }

  function initLightbox({ scroller, wasDragged }) {
    const lightbox = document.createElement('div');
    lightbox.id = 'lightbox';
    lightbox.setAttribute('role', 'dialog');
    lightbox.setAttribute('aria-modal', 'true');
    lightbox.setAttribute('aria-label', 'Просмотр фотографии');
    lightbox.innerHTML = `
      <button class="lightbox-close" aria-label="Закрыть">×</button>
      <button class="lightbox-prev" aria-label="Назад">←</button>
      <button class="lightbox-next" aria-label="Вперёд">→</button>
      <img alt="">
      <p></p>`;
    document.body.appendChild(lightbox);

    const figures = $$('figure', scroller);
    const picture = $('img', lightbox);
    const caption = $('p', lightbox);
    const buttons = $$('button', lightbox);
    let index = 0;
    let opener = null;

    const isOpen = () => lightbox.classList.contains('is-active');
    const open = (nextIndex) => {
      if (!isOpen()) opener = document.activeElement;
      index = (nextIndex + figures.length) % figures.length;
      const source = $('img', figures[index]);
      picture.src = source.getAttribute('src');
      picture.alt = source.alt;
      caption.textContent = $('figcaption', figures[index]).textContent;
      lightbox.classList.add('is-active');
      document.body.style.overflow = 'hidden';
      if (!lightbox.contains(document.activeElement)) buttons[0].focus({ preventScroll: true });
    };
    const close = () => {
      lightbox.classList.remove('is-active');
      document.body.style.overflow = '';
      opener?.focus({ preventScroll: true });
    };

    figures.forEach((figure, figureIndex) => {
      figure.tabIndex = 0;
      figure.setAttribute('aria-haspopup', 'dialog');
      figure.addEventListener('keydown', (event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        open(figureIndex);
      });
    });

    scroller.addEventListener('click', (event) => {
      if (wasDragged()) return;
      const hit = document.elementFromPoint(event.clientX, event.clientY);
      const figure = hit && hit.closest('figure');
      if (figure && scroller.contains(figure)) open(figures.indexOf(figure));
    });
    lightbox.addEventListener('click', (event) => {
      const { classList } = event.target;
      if (event.target === lightbox || classList.contains('lightbox-close')) close();
      else if (classList.contains('lightbox-prev')) open(index - 1);
      else if (classList.contains('lightbox-next')) open(index + 1);
    });
    addEventListener('keydown', (event) => {
      if (!isOpen()) return;
      if (event.key === 'Tab') {
        event.preventDefault();
        const step = event.shiftKey ? -1 : 1;
        const current = buttons.indexOf(document.activeElement);
        buttons[(current + step + buttons.length) % buttons.length].focus();
      }
      if (event.key === 'Escape') close();
      if (event.key === 'ArrowLeft') open(index - 1);
      if (event.key === 'ArrowRight') open(index + 1);
    });
  }

  function initCompareSliders() {
    $$('.compare').forEach((compare) => {
      const input = $('input', compare);
      const frame = $('.compare-frame', compare);
      let target = Number(input.value);
      let current = target;
      let isAnimating = false;
      let isDragging = false;

      const animate = () => {
        current += (target - current) * 0.16;
        compare.style.setProperty('--progress', (current / 100).toFixed(4));
        if (Math.abs(target - current) > 0.05) requestAnimationFrame(animate);
        else isAnimating = false;
      };
      let demoTimers = [];
      const stopDemo = () => {
        demoTimers.forEach(clearTimeout);
        demoTimers = [];
      };

      const setPosition = (percent) => {
        target = clamp(percent, 0, 100);
        input.value = target;
        if (!isAnimating) {
          isAnimating = true;
          requestAnimationFrame(animate);
        }
      };
      const followPointer = (event) => {
        const box = frame.getBoundingClientRect();
        setPosition(((event.clientX - box.left) / box.width) * 100);
      };

      input.addEventListener('input', () => {
        stopDemo();
        setPosition(Number(input.value));
      });
      input.addEventListener('keydown', (event) => {
        const step = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5 }[event.key];
        if (step === undefined) return;
        event.preventDefault();
        stopDemo();
        setPosition(Number(input.value) + step);
      });
      frame.addEventListener('pointerdown', (event) => {
        stopDemo();
        isDragging = true;
        frame.setPointerCapture(event.pointerId);
        followPointer(event);
      });
      frame.addEventListener('pointermove', (event) => {
        if (isDragging) followPointer(event);
      });
      ['pointerup', 'pointercancel'].forEach((type) =>
        frame.addEventListener(type, () => (isDragging = false)),
      );

      new IntersectionObserver(
        (entries, observer) => {
          if (!entries[0].isIntersecting) return;
          observer.disconnect();
          if (prefersReducedMotion) return;
          demoTimers = [
            setTimeout(() => setPosition(84), 500),
            setTimeout(() => setPosition(18), 1300),
            setTimeout(() => setPosition(50), 2100),
          ];
        },
        { threshold: 0.6 },
      ).observe(frame);
    });
  }

  function initMobileDock() {
    const dock = $('#mobile-dock');
    const links = $$('a', dock);
    const sections = DOCK_SECTION_IDS.map((id) => document.getElementById(id));
    let isLocked = false;
    let lockTimer = 0;
    let idleTimer = 0;

    const setActive = (index) => {
      links.forEach((link, linkIndex) => link.classList.toggle('is-active', linkIndex === index));
      dock.style.setProperty('--index', index);
    };
    const scheduleIdleHide = () => {
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        if (scrollY > DOCK_HIDE_AFTER_SCROLL) dock.classList.add('is-hidden');
      }, DOCK_IDLE_MS);
    };
    const unlock = () => {
      isLocked = false;
      scheduleIdleHide();
    };

    links.forEach((link, index) =>
      link.addEventListener('click', () => {
        isLocked = true;
        setActive(index);
        dock.classList.remove('is-hidden');
        clearTimeout(idleTimer);
        clearTimeout(lockTimer);
        lockTimer = setTimeout(unlock, DOCK_TAP_LOCK_MS);
      }),
    );

    return function update(scrollTop, previousScrollTop) {
      if (isLocked) {
        clearTimeout(lockTimer);
        lockTimer = setTimeout(unlock, DOCK_SCROLL_LOCK_MS);
        return;
      }
      if (scrollTop > previousScrollTop + 3 && scrollTop > DOCK_HIDE_AFTER_SCROLL) {
        dock.classList.add('is-hidden');
      } else if (scrollTop < previousScrollTop - 3 || scrollTop < DOCK_HIDE_AFTER_SCROLL) {
        dock.classList.remove('is-hidden');
        if (scrollTop >= DOCK_HIDE_AFTER_SCROLL) scheduleIdleHide();
      }
      const activeIndex = sections.reduce(
        (found, section, index) =>
          section.getBoundingClientRect().top < innerHeight * 0.45 ? index : found,
        0,
      );
      setActive(activeIndex);
    };
  }

  function initScrollEffects(words) {
    const progressBar = $('#scroll-progress');
    const header = $('#site-header');
    const hero = $('.hero');
    const pinnedStatement = $('.pinned-statement');
    const parallaxElements = $$('[data-parallax]');
    const updateDock = initMobileDock();
    let previousScrollTop = 0;
    let isFramePending = false;

    const updateWordLight = () => {
      const box = pinnedStatement.getBoundingClientRect();
      const progress = clamp(-box.top / (box.height - innerHeight || 1));
      const litCount = Math.round(progress * 1.15 * words.length);
      words.forEach((word, index) => word.classList.toggle('is-active', index < litCount));
    };
    const updateParallax = () => {
      parallaxElements.forEach((element) => {
        const box = element.parentNode.getBoundingClientRect();
        if (box.bottom < -100 || box.top > innerHeight + 100) return;
        const offset = (box.top + box.height / 2 - innerHeight / 2) * -element.dataset.parallax;
        element.style.transform = `translate3d(0, ${offset}px, 0)`;
      });
    };
    const renderFrame = () => {
      isFramePending = false;
      const scrollTop = scrollY;
      const pageHeight = document.documentElement.scrollHeight - innerHeight || 1;
      progressBar.style.transform = `scaleX(${scrollTop / pageHeight})`;
      header.classList.toggle('is-scrolled', scrollTop > 40);
      header.classList.toggle('is-hidden', scrollTop > previousScrollTop && scrollTop > 500);
      if (scrollTop < innerHeight * 1.3) hero.style.setProperty('--scroll-y', scrollTop);
      updateDock(scrollTop, previousScrollTop);
      if (prefersReducedMotion) {
        words.forEach((word) => word.classList.add('is-active'));
      } else {
        updateWordLight();
        updateParallax();
      }
      previousScrollTop = scrollTop;
    };
    const requestFrame = () => {
      if (isFramePending) return;
      isFramePending = true;
      requestAnimationFrame(renderFrame);
    };

    addEventListener('scroll', requestFrame, { passive: true });
    addEventListener('resize', requestFrame);
    renderFrame();
  }

  function initPointerEffects() {
    const glow = $('#cursor-glow');
    const hero = $('.hero');
    let glowX = innerWidth / 2;
    let glowY = innerHeight / 2;
    let targetX = glowX;
    let targetY = glowY;
    let isFollowing = false;

    const followCursor = () => {
      glowX += (targetX - glowX) * 0.08;
      glowY += (targetY - glowY) * 0.08;
      glow.style.transform = `translate3d(${glowX}px, ${glowY}px, 0)`;
      isFollowing = Math.abs(targetX - glowX) + Math.abs(targetY - glowY) > 0.5;
      if (isFollowing) requestAnimationFrame(followCursor);
    };

    addEventListener(
      'pointermove',
      (event) => {
        if (event.pointerType !== 'mouse') return;
        targetX = event.clientX;
        targetY = event.clientY;
        hero.style.setProperty('--mouse-x', (event.clientX / innerWidth - 0.5).toFixed(3));
        if (isFollowing || prefersReducedMotion) return;
        isFollowing = true;
        requestAnimationFrame(followCursor);
      },
      { passive: true },
    );
    if (!prefersReducedMotion) followCursor();

    $$('.magnetic').forEach((button) => {
      button.addEventListener('pointermove', (event) => {
        if (prefersReducedMotion) return;
        const box = button.getBoundingClientRect();
        const dx = (event.clientX - box.left - box.width / 2) * 0.22;
        const dy = (event.clientY - box.top - box.height / 2) * 0.35;
        button.style.transform = `translate(${dx}px, ${dy}px)`;
      });
      button.addEventListener('pointerleave', () => {
        button.style.transform = '';
      });
    });
  }

  renderCourses();
  const words = splitIntoWords();
  initReveal();
  initScrollEffects(words);
  initPointerEffects();
  initCompareSliders();
  initLightbox(initStagesScroller());
})();

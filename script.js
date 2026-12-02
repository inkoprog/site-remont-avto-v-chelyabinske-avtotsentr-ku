(() => {
  'use strict';

  document.documentElement.classList.add('js');

  /* меню */
  const burger = document.getElementById('burger');
  const nav = document.getElementById('nav');

  const setMenu = (open) => {
    if (!burger || !nav) return;
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    nav.classList.toggle('is-open', open);
  };

  if (burger && nav) {
    burger.addEventListener('click', () => {
      setMenu(burger.getAttribute('aria-expanded') !== 'true');
    });
    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenu(false));
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        burger.focus();
      }
    });
    window.matchMedia('(min-width: 1024px)').addEventListener('change', (event) => {
      if (event.matches) setMenu(false);
    });
  }

  /* аккордеон услуг */
  document.querySelectorAll('.acc__btn').forEach((button) => {
    button.addEventListener('click', () => {
      const expanded = button.getAttribute('aria-expanded') === 'true';
      const panel = document.getElementById(button.getAttribute('aria-controls'));
      button.setAttribute('aria-expanded', String(!expanded));
      if (panel) panel.hidden = expanded;
      const item = button.closest('.acc__item');
      if (item) item.classList.toggle('is-open', !expanded);
    });
  });

  /* выбор услуги из прайса */
  const serviceSelect = document.getElementById('f-service');
  const nameInput = document.getElementById('f-name');

  document.querySelectorAll('[data-service]').forEach((link) => {
    link.addEventListener('click', () => {
      const service = link.getAttribute('data-service') || '';
      if (!serviceSelect) return;
      const match = Array.from(serviceSelect.options).find((option) => option.value === service || option.textContent === service);
      serviceSelect.value = match ? (match.value || match.textContent) : '';
      if (!match) serviceSelect.selectedIndex = 0;
      window.setTimeout(() => {
        if (nameInput) nameInput.focus({ preventScroll: true });
      }, 450);
    });
  });

  /* форма заявки */
  const form = document.getElementById('lead-form');
  const status = document.getElementById('form-status');
  const phoneInput = document.getElementById('f-phone');

  const setError = (input, errorId, message) => {
    const holder = input.closest('.field');
    const error = document.getElementById(errorId);
    if (holder) holder.classList.toggle('has-error', Boolean(message));
    if (error) error.textContent = message || '';
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
  };

  if (form) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const name = nameInput.value.trim();
      const phone = phoneInput.value.trim();
      const digits = phone.replace(/\D/g, '');
      let valid = true;

      if (name.length < 2) {
        setError(nameInput, 'err-name', 'Укажите имя');
        valid = false;
      } else {
        setError(nameInput, 'err-name', '');
      }

      if (digits.length < 10) {
        setError(phoneInput, 'err-phone', 'Введите телефон полностью, не меньше 10 цифр');
        valid = false;
      } else {
        setError(phoneInput, 'err-phone', '');
      }

      if (!valid) {
        const firstInvalid = form.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        if (status) status.textContent = '';
        return;
      }

      const service = serviceSelect.value || 'Нужна диагностика';
      const comment = document.getElementById('f-comment').value.trim();
      const body = [
        'Имя: ' + name,
        'Телефон: ' + phone,
        'Услуга: ' + service,
        'Автомобиль и описание: ' + (comment || 'не указано')
      ].join('\n');
      const subject = 'Заявка на ремонт с сайта: ' + service;
      const href = 'mailto:avtogradsky@mail.ru?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);

      if (status) {
        status.textContent = 'Открываем почтовую программу с готовым письмом. Если она не открылась, позвоните: 8 (351) 278-90-35.';
      }
      window.location.href = href;
    });

    [nameInput, phoneInput].forEach((input) => {
      input.addEventListener('input', () => {
        if (input.getAttribute('aria-invalid') === 'true') {
          setError(input, input === nameInput ? 'err-name' : 'err-phone', '');
        }
      });
    });
  }

  /* лайтбокс */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const openers = Array.from(document.querySelectorAll('.gallery__open'));
  let current = -1;
  let lastFocus = null;

  const show = (index) => {
    if (!openers.length) return;
    current = (index + openers.length) % openers.length;
    const source = openers[current];
    lightboxImg.src = source.getAttribute('data-full');
    lightboxImg.alt = source.getAttribute('data-alt') || '';
  };

  const openLightbox = (index) => {
    lastFocus = document.activeElement;
    show(index);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    const closeButton = lightbox.querySelector('.lightbox__close');
    if (closeButton) closeButton.focus();
  };

  const closeLightbox = () => {
    lightbox.hidden = true;
    lightboxImg.src = '';
    document.body.style.overflow = '';
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  };

  if (lightbox && lightboxImg) {
    openers.forEach((button, index) => {
      button.addEventListener('click', () => openLightbox(index));
    });
    lightbox.querySelector('.lightbox__close').addEventListener('click', closeLightbox);
    lightbox.querySelector('.lightbox__prev').addEventListener('click', () => show(current - 1));
    lightbox.querySelector('.lightbox__next').addEventListener('click', () => show(current + 1));
    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', (event) => {
      if (lightbox.hidden) return;
      if (event.key === 'Escape') {
        closeLightbox();
      } else if (event.key === 'ArrowLeft') {
        show(current - 1);
      } else if (event.key === 'ArrowRight') {
        show(current + 1);
      } else if (event.key === 'Tab') {
        const focusable = Array.from(lightbox.querySelectorAll('button'));
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* появление секций */
  const targets = document.querySelectorAll('.section__head, .acc, .about__photo, .theses, .gallery__row, .reviews, .faq, .contacts');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if ('IntersectionObserver' in window && !reduceMotion) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    targets.forEach((target) => {
      target.classList.add('reveal');
      observer.observe(target);
    });
  }
})();

'use strict';

document.addEventListener('DOMContentLoaded', () => {
  // Footer Year
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // =========================================================================
  // 1. Theme Toggle (Light / Dark persisted in localStorage)
  // =========================================================================
  const root = document.documentElement;
  const themeToggle = document.getElementById('theme-toggle');
  const themeIcon = themeToggle ? themeToggle.querySelector('.theme-icon') : null;
  const savedTheme = localStorage.getItem('portfolio_theme') || 'light';

  const applyTheme = (theme) => {
    root.setAttribute('data-theme', theme);
    if (themeIcon) {
      themeIcon.textContent = theme === 'dark' ? '☀' : '☾';
    }
    localStorage.setItem('portfolio_theme', theme);
  };

  applyTheme(savedTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
    });
  }

  // =========================================================================
  // 2. Responsive Mobile Navigation Drawer
  // =========================================================================
  const menuToggle = document.getElementById('menu-toggle');
  const primaryNav = document.getElementById('primary-nav');
  const navLinks = document.querySelectorAll('.nav-link');

  const closeMenu = () => {
    if (!primaryNav || !menuToggle) return;
    primaryNav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  };

  if (menuToggle && primaryNav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = primaryNav.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });
  }

  // =========================================================================
  // 3. Scroll-Reveal & Active Nav Spy via IntersectionObserver
  // =========================================================================
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => revealObserver.observe(el));

    const sections = document.querySelectorAll('main section[id]');
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navLinks.forEach((link) => {
              link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
            });
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    sections.forEach((sec) => navObserver.observe(sec));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // =========================================================================
  // 4. Project Category Filtering
  // =========================================================================
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      projectCards.forEach((card) => {
        const category = card.getAttribute('data-category');
        const show = filter === 'all' || category === filter;
        card.classList.toggle('is-hidden', !show);
      });
    });
  });

  // =========================================================================
  // 5. Project Case Study Modal
  // =========================================================================
  const modal = document.getElementById('project-modal');
  const modalClose = document.getElementById('modal-close');
  const modalTitle = document.getElementById('modal-title');
  const modalCategory = document.getElementById('modal-category');
  const modalSummary = document.getElementById('modal-summary');
  const modalStack = document.getElementById('modal-stack-text');

  const closeModal = () => {
    if (modal) modal.hidden = true;
  };

  document.querySelectorAll('.project-detail-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!modal || !modalTitle || !modalCategory || !modalSummary || !modalStack) return;
      modalTitle.textContent = btn.getAttribute('data-title') || '';
      modalCategory.textContent = btn.getAttribute('data-category') || '';
      modalSummary.textContent = btn.getAttribute('data-summary') || '';
      modalStack.textContent = btn.getAttribute('data-stack') || '';
      modal.hidden = false;
    });
  });

  if (modalClose) {
    modalClose.addEventListener('click', closeModal);
  }
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.hidden) closeModal();
    });
  }

  // =========================================================================
  // 6. Copy Email Helper
  // =========================================================================
  const copyBtn = document.getElementById('copy-email-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText('ahmad.se@example.edu.pk');
        copyBtn.textContent = 'Copied!';
        setTimeout(() => {
          copyBtn.textContent = 'Copy';
        }, 1800);
      } catch {
        copyBtn.textContent = 'Select manually';
      }
    });
  }

  // =========================================================================
  // 7. Client-Side Contact Form Validation
  // =========================================================================
  const contactForm = document.getElementById('contact-form');
  const nameInput = document.getElementById('contact-name');
  const emailInput = document.getElementById('contact-email');
  const subjectInput = document.getElementById('contact-subject');
  const messageInput = document.getElementById('contact-message');
  const charCount = document.getElementById('char-count');
  const formStatus = document.getElementById('form-status');

  const setFieldError = (input, errorId, message) => {
    const errEl = document.getElementById(errorId);
    if (!input || !errEl) return;
    errEl.textContent = message;
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
  };

  const validateName = () => {
    const val = nameInput.value.trim();
    if (!val) {
      setFieldError(nameInput, 'error-name', 'Please enter your full name.');
      return false;
    }
    if (val.length < 2) {
      setFieldError(nameInput, 'error-name', 'Name must be at least 2 characters.');
      return false;
    }
    setFieldError(nameInput, 'error-name', '');
    return true;
  };

  const validateEmail = () => {
    const val = emailInput.value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!val) {
      setFieldError(emailInput, 'error-email', 'Email address is required.');
      return false;
    }
    if (!emailPattern.test(val)) {
      setFieldError(emailInput, 'error-email', 'Please enter a valid email address.');
      return false;
    }
    setFieldError(emailInput, 'error-email', '');
    return true;
  };

  const validateSubject = () => {
    const val = subjectInput.value.trim();
    if (!val) {
      setFieldError(subjectInput, 'error-subject', 'Please include a subject.');
      return false;
    }
    if (val.length < 4) {
      setFieldError(subjectInput, 'error-subject', 'Subject must be at least 4 characters.');
      return false;
    }
    setFieldError(subjectInput, 'error-subject', '');
    return true;
  };

  const validateMessage = () => {
    const val = messageInput.value.trim();
    if (!val) {
      setFieldError(messageInput, 'error-message', 'Please enter a message.');
      return false;
    }
    if (val.length < 15) {
      setFieldError(
        messageInput,
        'error-message',
        'Message should be at least 15 characters long.'
      );
      return false;
    }
    setFieldError(messageInput, 'error-message', '');
    return true;
  };

  if (messageInput && charCount) {
    messageInput.addEventListener('input', () => {
      charCount.textContent = `${messageInput.value.length} / 500`;
      if (messageInput.getAttribute('aria-invalid') === 'true') validateMessage();
    });
  }

  if (nameInput) nameInput.addEventListener('blur', validateName);
  if (emailInput) emailInput.addEventListener('blur', validateEmail);
  if (subjectInput) subjectInput.addEventListener('blur', validateSubject);
  if (messageInput) messageInput.addEventListener('blur', validateMessage);

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const valid =
        validateName() & validateEmail() & validateSubject() & validateMessage();

      if (!formStatus) return;

      if (!valid) {
        formStatus.hidden = false;
        formStatus.className = 'form-status error';
        formStatus.textContent = 'Please fix the highlighted fields above before sending.';
        return;
      }

      const senderName = nameInput.value.trim();
      formStatus.hidden = false;
      formStatus.className = 'form-status success';
      formStatus.textContent = `Thank you, ${senderName}! Your message has been validated and recorded.`;

      contactForm.reset();
      if (charCount) charCount.textContent = '0 / 500';
      [nameInput, emailInput, subjectInput, messageInput].forEach((el) =>
        el.setAttribute('aria-invalid', 'false')
      );
    });
  }
});
// script.js - site behavior: nav toggle, keyboard handling, and simple contact form handler
// Expose a reusable function to toggle the primary navigation.
// It toggles the `open` class on the nav and updates the button's aria-expanded state.
function toggleMenu() {
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('primary-navigation');
  if (!toggle || !nav) return;
  var expanded = toggle.getAttribute('aria-expanded') === 'true';
  toggle.setAttribute('aria-expanded', String(!expanded));
  nav.classList.toggle('open');
}

// Make the function available globally for usage from inline handlers or tests
window.toggleMenu = toggleMenu;

// Filter projects by category. Call with a category string (e.g. 'frontend', 'backend', 'tools')
// or 'all' to show all projects. This function adds/removes the `.hidden` class on project
// cards and updates the `aria-pressed` state of the filter buttons for accessibility.
function filterProjects(category) {
  var selected = String(category || 'all');
  var list = document.querySelectorAll('.project-list .project');
  if (!list) return;
  list.forEach(function (proj) {
    var cat = proj.getAttribute('data-category') || '';
    if (selected === 'all' || cat === selected) {
      proj.classList.remove('hidden');
    } else {
      proj.classList.add('hidden');
    }
  });

  // Update filter buttons' aria-pressed state
  var buttons = document.querySelectorAll('.project-filters .filter-button');
  buttons.forEach(function (btn) {
    var val = btn.getAttribute('data-filter') || btn.textContent.trim().toLowerCase();
    btn.setAttribute('aria-pressed', val === selected ? 'true' : 'false');
  });
}

window.filterProjects = filterProjects;

document.addEventListener('DOMContentLoaded', function () {
  // Navigation toggle (mobile)
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('primary-navigation');
  if (toggle && nav) {
    // Use the reusable toggleMenu function for the click handler
    toggle.addEventListener('click', toggleMenu);

    // Close nav on Escape
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' || ev.key === 'Esc') {
        if (nav.classList.contains('open')) {
          nav.classList.remove('open');
          toggle.setAttribute('aria-expanded', 'false');
          toggle.focus();
        }
      }
    });

    // Close nav when clicking outside
    document.addEventListener('click', function (ev) {
      if (!nav.contains(ev.target) && !toggle.contains(ev.target) && nav.classList.contains('open')) {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Contact form validation and submit handling (client-side only)
  var form = document.querySelector('.contact-form');
  if (form) {
    var nameInput = form.querySelector('#contact-name');
    var emailInput = form.querySelector('#contact-email');
    var subjectInput = form.querySelector('#contact-subject');
    var messageInput = form.querySelector('#contact-message');

    function clearFieldError(field) {
      if (!field) return;
      field.classList.remove('input-error');
      var next = field.nextElementSibling;
      if (next && next.classList && next.classList.contains('error-message')) {
        next.parentNode.removeChild(next);
      }
      field.removeAttribute('aria-describedby');
    }

    function showFieldError(field, message) {
      if (!field) return;
      clearFieldError(field);
      field.classList.add('input-error');
      var err = document.createElement('div');
      err.className = 'error-message';
      err.setAttribute('role', 'alert');
      var id = field.id ? field.id + '-error' : 'err-' + Math.random().toString(36).slice(2, 8);
      err.id = id;
      err.textContent = message;
      field.setAttribute('aria-describedby', id);
      if (field.parentNode) field.parentNode.insertBefore(err, field.nextSibling);
    }

    function validateEmail(value) {
      if (!value) return false;
      // Basic RFC-like check (not exhaustive)
      var re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return re.test(value);
    }

    // Live clearing: remove errors as the user types
    [nameInput, emailInput, messageInput].forEach(function (fld) {
      if (!fld) return;
      fld.addEventListener('input', function () { clearFieldError(fld); });
    });

    // Real-time validation: validate fields as the user types and on blur
    function validateField(field) {
      if (!field) return true;
      var val = (field.value || '').trim();
      // name: required, at least 2 chars
      if (field === nameInput) {
        if (!val) {
          showFieldError(field, 'Name is required.');
          return false;
        }
        if (val.length < 2) {
          showFieldError(field, 'Please enter at least 2 characters for your name.');
          return false;
        }
        clearFieldError(field);
        return true;
      }

      // email: required + basic format
      if (field === emailInput) {
        if (!val) {
          showFieldError(field, 'Email is required.');
          return false;
        }
        if (!validateEmail(val)) {
          showFieldError(field, 'That email address looks invalid.');
          return false;
        }
        clearFieldError(field);
        return true;
      }

      // message: required, min length 6
      if (field === messageInput) {
        if (!val) {
          showFieldError(field, 'Message is required.');
          return false;
        }
        if (val.length < 6) {
          showFieldError(field, 'Please enter at least 6 characters.');
          return false;
        }
        clearFieldError(field);
        return true;
      }

      return true;
    }

    // attach input + blur handlers to validate in real-time
    [nameInput, emailInput, messageInput].forEach(function (fld) {
      if (!fld) return;
      fld.addEventListener('input', function () { validateField(fld); });
      fld.addEventListener('blur', function () { validateField(fld); });
    });

    // message character counter
    if (messageInput) {
      var counter = document.createElement('div');
      counter.className = 'char-count';
      counter.style.fontSize = '.9rem';
      counter.style.color = 'var(--muted)';
      counter.style.marginTop = '.25rem';
      counter.textContent = (messageInput.value || '').length + ' characters';
      messageInput.parentNode.insertBefore(counter, messageInput.nextSibling);
      messageInput.addEventListener('input', function () {
        counter.textContent = messageInput.value.length + ' characters';
      });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = (nameInput || {}).value || '';
      var email = (emailInput || {}).value || '';
      var subject = (subjectInput || {}).value || '';
      var message = (messageInput || {}).value || '';

      // Clear previous errors
      [nameInput, emailInput, messageInput].forEach(clearFieldError);

      var valid = true;
      if (!name.trim()) {
        showFieldError(nameInput, 'Please enter your name.');
        valid = false;
      }
      if (!email.trim()) {
        showFieldError(emailInput, 'Please enter your email address.');
        valid = false;
      } else if (!validateEmail(email.trim())) {
        showFieldError(emailInput, 'Please enter a valid email address.');
        valid = false;
      }
      if (!message.trim()) {
        showFieldError(messageInput, 'Please enter a message.');
        valid = false;
      }

      if (!valid) {
        // Focus the first invalid field for accessibility
        var firstErr = form.querySelector('.input-error');
        if (firstErr) firstErr.focus();
        return;
      }

      // Simulate success for now — replace with network request if needed
      var thanks = 'Thanks, ' + (name.trim() || 'there') + '! Your message has been received (simulation).';
      // Replace alert with a non-blocking status message appended to the form
      var status = form.querySelector('.form-status');
      if (!status) {
        status = document.createElement('div');
        status.className = 'form-status';
        status.setAttribute('role', 'status');
        status.style.marginTop = '.5rem';
        form.appendChild(status);
      }
      status.textContent = thanks;
      // reset form after a short delay so user sees the message
      setTimeout(function () { form.reset(); status.textContent = ''; }, 1800);
    });
  }

  // Initialize project filters (show all by default) and ensure buttons reflect state
  if (document.querySelector('.project-list')) {
    // Ensure filters exist and reflect initial 'all' state
    if (typeof window.filterProjects === 'function') window.filterProjects('all');
  }

  /*
   * Smooth scrolling for same-page anchors
   * - Accounts for a potentially fixed/sticky header by measuring `.site-header` height
   * - Respects users' prefers-reduced-motion setting
   * - Intercepts clicks on anchors with href starting with '#' and updates the URL with pushState
   * - Handles initial load when location.hash is present
   */
  function getHeaderOffset() {
    var header = document.querySelector('.site-header');
    if (!header) return 0;
    var pos = window.getComputedStyle(header).position || '';
    return (pos === 'fixed' || pos === 'sticky') ? header.offsetHeight : 0;
  }

  function smoothScrollToElement(target) {
    if (!target) return;
    var headerOffset = getHeaderOffset();
    var rect = target.getBoundingClientRect();
    var top = window.pageYOffset + rect.top - headerOffset - 8; // small gap
    top = Math.max(0, Math.round(top));

    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      window.scrollTo(0, top);
    } else {
      window.scrollTo({ top: top, behavior: 'smooth' });
    }

    // Ensure the target receives focus for accessibility without causing another scroll
    try {
      if (!target.hasAttribute('tabindex')) {
        target.setAttribute('tabindex', '-1');
        target.addEventListener('blur', function () {
          target.removeAttribute('tabindex');
        }, { once: true });
      }
      target.focus({ preventScroll: true });
    } catch (e) {
      // ignore focus errors in older browsers
    }
  }

  // Delegate clicks on same-page anchor links
  document.addEventListener('click', function (ev) {
    var el = ev.target.closest && ev.target.closest('a[href^="#"]');
    if (!el) return;
    var href = el.getAttribute('href');
    if (!href || href === '#') return; // don't handle no-op anchors
    var id = href.slice(1);
    var target = document.getElementById(id);
    if (!target) return; // let the browser handle it (might be external)

    ev.preventDefault();
    smoothScrollToElement(target);

    // Update the URL hash without jumping
    try {
      if (history && history.pushState) {
        history.pushState(null, '', '#' + id);
      } else {
        location.hash = '#' + id;
      }
    } catch (e) {
      // ignore
    }
  });

  // If page loaded with a hash, scroll to it after a short delay to allow layout to settle
  if (location.hash) {
    var initialId = location.hash.slice(1);
    var initialTarget = document.getElementById(initialId);
    if (initialTarget) {
      // use a tiny timeout so images/layout have a moment to compute sizes
      setTimeout(function () { smoothScrollToElement(initialTarget); }, 50);
    }
  }

  /* Lightbox (modal) for project images
   * - Clicking a project image opens a modal with the larger image and caption
   * - Supports Escape to close, click outside to close, and left/right arrows to navigate
   */
  (function () {
    var lightboxOverlay = null;
    var lightboxImg = null;
    var captionEl = null;
    var currentIndex = -1;
    var gallery = [];

    function createLightboxElements() {
      if (lightboxOverlay) return;
      lightboxOverlay = document.createElement('div');
      lightboxOverlay.className = 'lightbox-overlay';
      lightboxOverlay.setAttribute('role', 'dialog');
      lightboxOverlay.setAttribute('aria-modal', 'true');
      lightboxOverlay.style.display = 'none';

      var container = document.createElement('div');
      container.className = 'lightbox';

      var content = document.createElement('div');
      content.className = 'lightbox-content';

      lightboxImg = document.createElement('img');
      lightboxImg.alt = '';

      var controls = document.createElement('div');
      controls.className = 'controls';

      var closeBtn = document.createElement('button');
      closeBtn.className = 'btn close-btn';
      closeBtn.type = 'button';
      closeBtn.innerText = 'Close';
      closeBtn.addEventListener('click', closeLightbox);

      // Prev / Next buttons
      var prevBtn = document.createElement('button');
      prevBtn.className = 'nav-btn nav-prev';
      prevBtn.type = 'button';
      prevBtn.setAttribute('aria-label', 'Previous image');
      prevBtn.innerText = '◀';
      prevBtn.addEventListener('click', function (e) { e.stopPropagation(); showLightbox(currentIndex - 1); });

      var nextBtn = document.createElement('button');
      nextBtn.className = 'nav-btn nav-next';
      nextBtn.type = 'button';
      nextBtn.setAttribute('aria-label', 'Next image');
      nextBtn.innerText = '▶';
      nextBtn.addEventListener('click', function (e) { e.stopPropagation(); showLightbox(currentIndex + 1); });

      controls.appendChild(closeBtn);
      content.appendChild(prevBtn);
      content.appendChild(lightboxImg);
      content.appendChild(nextBtn);
      container.appendChild(content);

      captionEl = document.createElement('div');
      captionEl.className = 'caption';
      container.appendChild(captionEl);

      container.appendChild(controls);
      lightboxOverlay.appendChild(container);

      // clicking overlay (outside image) closes
      lightboxOverlay.addEventListener('click', function (ev) {
        if (ev.target === lightboxOverlay) closeLightbox();
      });

      document.body.appendChild(lightboxOverlay);
    }

    function openLightbox(index) {
      if (!gallery || gallery.length === 0) return;
      createLightboxElements();
      showLightbox(index);
      lightboxOverlay.style.display = 'flex';
      // trap focus loosely: focus close button first
      var closeBtn = lightboxOverlay.querySelector('.close-btn');
      if (closeBtn) closeBtn.focus();
      document.addEventListener('keydown', onKeyDown);
    }

    function closeLightbox() {
      if (!lightboxOverlay) return;
      lightboxOverlay.style.display = 'none';
      currentIndex = -1;
      document.removeEventListener('keydown', onKeyDown);
    }

    function showLightbox(index) {
      if (!gallery || gallery.length === 0) return;
      if (index < 0) index = gallery.length - 1;
      if (index >= gallery.length) index = 0;
      currentIndex = index;
      var item = gallery[currentIndex];
      if (!item) return;
      lightboxImg.src = item.src;
      lightboxImg.alt = item.alt || '';
      captionEl.textContent = item.caption || '';
    }

    function onKeyDown(e) {
      if (e.key === 'Escape' || e.key === 'Esc') {
        closeLightbox();
        return;
      }
      if (e.key === 'ArrowLeft') {
        showLightbox(currentIndex - 1);
        return;
      }
      if (e.key === 'ArrowRight') {
        showLightbox(currentIndex + 1);
        return;
      }
    }

    // Initialize gallery from project images
    var imgs = document.querySelectorAll('.project-list .project img');
    if (imgs && imgs.length) {
      gallery = Array.prototype.map.call(imgs, function (img) {
        var caption = '';
        // prefer a nearby figcaption if present
        var fig = img.closest('figure');
        if (fig) {
          var fc = fig.querySelector('figcaption');
          if (fc) caption = fc.textContent.trim();
        }
        return { src: img.src, alt: img.alt || '', caption: caption };
      });

      imgs.forEach(function (img, idx) {
        img.style.cursor = 'zoom-in';
        img.addEventListener('click', function (ev) {
          ev.preventDefault();
          openLightbox(idx);
        });
      });
    }

    // Expose for debugging/tests
    window.openLightbox = openLightbox;
    window.closeLightbox = closeLightbox;
  })();
});

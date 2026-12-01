/* Nav highlighting, contact form → mailto, footer year. No dependencies. */
(function () {
  'use strict';

  var links = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="#"]'));

  /* Active section: scroll position beats IntersectionObserver here — simpler to
     reason about, works identically on every browser and with anchor jumps. */
  var sections = links.map(function (link) {
    return document.getElementById(link.getAttribute('href').slice(1));
  }).filter(Boolean);

  function markActive() {
    if (!sections.length) return;
    var line = window.scrollY + window.innerHeight * 0.35;
    var current = null;
    sections.forEach(function (section) {
      if (section.offsetTop <= line) current = section.id;
    });
    /* Bottom of the page: always light up the last section. */
    if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) {
      current = sections[sections.length - 1].id;
    }
    links.forEach(function (link) {
      link.classList.toggle('is-active', link.getAttribute('href') === '#' + current);
    });
  }

  window.addEventListener('scroll', markActive, { passive: true });
  window.addEventListener('resize', markActive);
  markActive();

  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* Contact form: no backend, so compose a mailto with everything filled in. */
  var form = document.getElementById('contactForm');
  var note = document.getElementById('formNote');

  if (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();

      var name = form.elements.name.value.trim();
      var email = form.elements.email.value.trim();
      var message = form.elements.message.value.trim();

      function fail(text) {
        note.textContent = text;
        note.classList.add('is-error');
      }

      note.classList.remove('is-error');

      if (!name || !email || !message) return fail('Fill in all three fields and I’ll get back to you.');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return fail('That email address doesn’t look right.');

      var subject = 'Portfolio enquiry — ' + name;
      var body = message + '\n\n—\n' + name + '\n' + email;
      note.textContent = 'Opening your mail app… If nothing happens, email samuel.ortiz.inq@gmail.com directly.';
      window.location.href = 'mailto:samuel.ortiz.inq@gmail.com'
        + '?subject=' + encodeURIComponent(subject)
        + '&body=' + encodeURIComponent(body);
    });

    Array.prototype.forEach.call(form.querySelectorAll('input, textarea'), function (field) {
      field.addEventListener('input', function () {
        note.classList.remove('is-error');
        note.textContent = 'Opens your mail app with the message ready. Nothing is stored on this site.';
      });
    });
  }
})();

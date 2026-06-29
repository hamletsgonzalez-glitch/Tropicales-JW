// ===== Nav-toggle defensivo para móvil =====
(function() {
  function forceNavToggle() {
    var btn = document.getElementById('navToggle');
    if (btn && window.innerWidth <= 768) {
      btn.style.display = 'block';
    }
  }
  forceNavToggle();
  window.addEventListener('resize', forceNavToggle);
})();

document.addEventListener('DOMContentLoaded', () => {

  // ===== Navegación móvil =====
  const navToggle = document.getElementById('navToggle');
  const nav = document.getElementById('nav');

  if (navToggle && nav) {
    navToggle.addEventListener('click', () => {
      nav.classList.toggle('open');
      navToggle.innerHTML = nav.classList.contains('open')
        ? '<i class="fas fa-times"></i>'
        : '<i class="fas fa-bars"></i>';
    });

    document.querySelectorAll('.nav a').forEach(link => {
      link.addEventListener('click', () => {
        nav.classList.remove('open');
        navToggle.innerHTML = '<i class="fas fa-bars"></i>';
      });
    });
  }

  // ===== Animación de contadores =====
  const counters = document.querySelectorAll('.stat-number');

  if (counters.length > 0) {
    const animateCounters = () => {
      let anyPending = false;
      counters.forEach(counter => {
        const target = parseInt(counter.dataset.target);
        const current = parseInt(counter.textContent);
        const increment = Math.ceil(target / 60);

        if (current < target) {
          counter.textContent = Math.min(current + increment, target);
          anyPending = true;
        } else {
          counter.textContent = target + '+';
        }
      });
      if (anyPending) requestAnimationFrame(animateCounters);
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounters();
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    observer.observe(counters[0].closest('.stats'));
  }

  // ===== Scroll animations =====
  const animElements = document.querySelectorAll('.animate, .animate-left, .animate-right, .animate-scale');
  if (animElements.length > 0) {
    const animObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          animObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    animElements.forEach(el => animObserver.observe(el));
  }

  // ===== Header scroll effect =====
  const header = document.querySelector('.header');
  if (header) {
    window.addEventListener('scroll', function() {
      header.classList.toggle('scrolled', window.scrollY > 50);
    });
  }

  // ===== Poblar selects de provincias =====
  const provincias = ['Pinar del Río','Artemisa','La Habana','Mayabeque','Matanzas','Cienfuegos','Villa Clara','Sancti Spíritus','Ciego de Ávila','Camagüey','Las Tunas','Holguín','Granma','Santiago de Cuba','Guantánamo'];
  ['destino'].forEach(id => {
    const sel = document.getElementById(id);
    if (sel) {
      const customOpts = sel.closest('.custom-select')?.querySelector('.custom-select-options');
      provincias.forEach(p => {
        const opt = document.createElement('option');
        opt.value = p; opt.textContent = p;
        sel.appendChild(opt);
        if (customOpts) {
          const div = document.createElement('div');
          div.className = 'custom-select-option';
          div.dataset.value = p;
          div.textContent = p;
          customOpts.appendChild(div);
        }
      });
    }
  });

  // ===== Selector de canal (Email / WhatsApp / SMS) =====
  document.addEventListener('click', function(e) {
    var opt = e.target.closest('.channel-option');
    if (opt) {
      document.querySelectorAll('.channel-option').forEach(function(o) { o.classList.remove('active'); });
      opt.classList.add('active');
    }
  });

  var smsBtn = document.querySelector('.channel-sms');
  if (smsBtn) {
    var isMobile = /Mobi|Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || ('ontouchstart' in window && window.innerWidth < 1024);
    if (isMobile) smsBtn.classList.add('is-mobile');
  }

  // ===== Formulario de contacto =====
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const btn = contactForm.querySelector('.btn');
      const origText = btn.textContent;
      btn.disabled = true;
      btn.textContent = 'Procesando...';
      btn.style.opacity = '0.7';

      if (document.getElementById('honeypot') && document.getElementById('honeypot').value.trim() !== '') {
        btn.disabled = false;
        btn.textContent = origText;
        btn.style.opacity = '';
        return;
      }

      const nombre = document.getElementById('nombre').value.trim();
      const telefono = document.getElementById('telefono').value.trim();
      const email = document.getElementById('email').value.trim();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (email && !emailRegex.test(email)) {
        mostrarError('Correo electrónico no válido.');
        btn.disabled = false; btn.textContent = origText; btn.style.opacity = '';
        return;
      }
      const servicio = document.getElementById('servicio').value;
      const destino = document.getElementById('destino').value;
      const direccion = document.getElementById('direccion').value.trim();
      const ciudad = document.getElementById('ciudad').value.trim();
      const mercancia = document.getElementById('mercancia').value.trim();
      const tracking = generarTracking();

      document.getElementById('tracking').value = tracking;

      var pedido = {
        id: Date.now(), tracking, nombre, telefono, email: email || '',
        servicio: servicio || '(sin especificar)', origen: 'La Habana',
        destino, direccion, ciudad, mercancia,
        fecha: 'Cargando...', estado: 'Pendiente'
      };
      var pedidos = JSON.parse(localStorage.getItem('scorp_pedidos') || '[]');
      pedidos.push(pedido);
      localStorage.setItem('scorp_pedidos', JSON.stringify(pedidos));

      fetch('https://worldtimeapi.org/api/timezone/America/Havana')
        .then(function(r) { return r.json(); })
        .then(function(d) {
          pedido.fecha = d.datetime;
          var saved = JSON.parse(localStorage.getItem('scorp_pedidos') || '[]');
          var idx = saved.findIndex(function(p) { return p.id === pedido.id; });
          if (idx !== -1) saved[idx].fecha = d.datetime;
          localStorage.setItem('scorp_pedidos', JSON.stringify(saved));
        })
        .catch(function() {
          pedido.fecha = new Date().toLocaleString('es-CU', { timeZone: 'America/Havana' }) + ' (local)';
          var saved = JSON.parse(localStorage.getItem('scorp_pedidos') || '[]');
          var idx = saved.findIndex(function(p) { return p.id === pedido.id; });
          if (idx !== -1) saved[idx].fecha = pedido.fecha;
          localStorage.setItem('scorp_pedidos', JSON.stringify(saved));
        });

      var channelEl = document.querySelector('.channel-option.active');
      var channel = channelEl ? channelEl.dataset.channel : 'email';

      if (channel === 'whatsapp' || channel === 'sms') {
        var msg = 'Hola, soy ' + nombre + '.';
        msg += '\n*Servicio:* ' + (servicio || '(sin especificar)');
        msg += '\n*Origen:* La Habana';
        msg += '\n*Destino:* ' + destino;
        if (direccion) msg += '\n*Direccion:* ' + direccion;
        if (ciudad) msg += '\n*Ciudad:* ' + ciudad;
        if (mercancia) msg += '\n*Mercancia:* ' + mercancia;
        if (telefono) msg += '\n*Telefono:* ' + telefono;
        if (email) msg += '\n*Email:* ' + email;
        msg += '\n*Tracking:* ' + tracking;

        btn.disabled = false;
        btn.textContent = origText;
        btn.style.opacity = '';

        if (channel === 'whatsapp') {
          window.open('https://wa.me/5353216445?text=' + encodeURIComponent(msg), '_blank');
        } else {
          window.open('sms:+5353216445?body=' + encodeURIComponent(msg), '_blank');
        }
        mostrarToast();
        return;
      }

      const formData = new FormData();
      formData.append('_subject', 'Cotizacion Tropicales JW');
      formData.append('Nombre', nombre);
      formData.append('Telefono', telefono);
      formData.append('_replyto', email);
      formData.append('Email', email || '(no especificado)');
      formData.append('Servicio', servicio || '(sin especificar)');
      formData.append('Origen', 'La Habana');
      formData.append('Destino', destino);
      formData.append('Direccion', direccion);
      formData.append('Ciudad', ciudad);
      formData.append('Mercancia', mercancia);
      formData.append('Tracking', tracking);

      fetch('https://formspree.io/f/xdarnoqp', {
        method: 'POST',
        body: formData,
        headers: { 'Accept': 'application/json' }
      }).then(function(response) {
        if (response.ok) {
          mostrarToast();
          contactForm.reset();
        } else {
          mostrarError('Error al enviar. Intenta de nuevo.');
        }
      }).catch(function() {
        mostrarError('Error de conexion. Intenta de nuevo.');
      }).finally(function() {
        btn.disabled = false;
        btn.textContent = origText;
        btn.style.opacity = '';
      });
    });
  }

  // ===== WhatsApp float oculto al ver CTA =====
  const ctaSection = document.querySelector('.cta');
  const whatsappFloat = document.querySelector('.whatsapp-float');
  if (ctaSection && whatsappFloat) {
    const ctaObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        whatsappFloat.classList.toggle('hidden', entry.isIntersecting);
      });
    }, { threshold: 0.3 });
    ctaObserver.observe(ctaSection);
  }

  // ===== Custom Select =====
  document.querySelectorAll('.custom-select').forEach(select => {
    const trigger = select.querySelector('.custom-select-trigger');
    const options = select.querySelector('.custom-select-options');
    const nativeSelect = select.querySelector('select');
    const textSpan = select.querySelector('.custom-select-text');
    const optionItems = select.querySelectorAll('.custom-select-option');

    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      select.classList.toggle('open');
    });

    optionItems.forEach(option => {
      option.addEventListener('click', () => {
        const value = option.dataset.value;
        nativeSelect.value = value;
        textSpan.textContent = option.textContent;
        textSpan.classList.add('selected');
        optionItems.forEach(o => o.classList.remove('selected'));
        option.classList.add('selected');
        select.classList.remove('open');
      });
    });

    document.addEventListener('click', () => {
      select.classList.remove('open');
    });
  });

  // ===== Toast de confirmación =====
  window.mostrarToast = function() {
    const toast = document.getElementById('toastConfirm');
    if (toast) toast.classList.add('show');
  };

  window.mostrarError = function(msg) {
    var el = document.getElementById('errorToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'errorToast';
      el.style.cssText = 'position:fixed;bottom:30px;right:30px;background:#DC2626;color:#fff;padding:14px 22px;border-radius:10px;box-shadow:0 8px 30px rgba(0,0,0,0.3);z-index:9999;font-family:system-ui,sans-serif;font-size:0.9rem;max-width:360px;animation:fadeInUp 0.3s ease;';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.style.display = 'block';
    setTimeout(function() { el.style.display = 'none'; }, 5000);
  };

  document.addEventListener('click', function(e) {
    if (e.target.closest('#toastClose')) {
      const toast = document.getElementById('toastConfirm');
      if (toast) toast.classList.remove('show');
    }
  });

  // ===== Rastreo: botón buscar =====
  document.addEventListener('click', function(e) {
    if (e.target.closest('#btnBuscar')) {
      if (typeof rastrear === 'function') rastrear();
    }
  });

  // ===== Back to Top =====
  const backBtn = document.createElement('button');
  backBtn.className = 'back-to-top';
  backBtn.innerHTML = '<i class="fas fa-chevron-up"></i>';
  backBtn.setAttribute('aria-label', 'Volver arriba');
  document.body.appendChild(backBtn);

  window.addEventListener('scroll', function() {
    backBtn.classList.toggle('show', window.scrollY > 400);
  });

  backBtn.addEventListener('click', function() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // ================================================================
  // UPGRADE 1: Noise / Grain Texture (canvas-based)
  // ================================================================
  (function() {
    if ('ontouchstart' in window) return;
    var overlay = document.getElementById('grain-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'grain-overlay';
      overlay.setAttribute('aria-hidden', 'true');
      document.body.appendChild(overlay);
    }
    var canvas = document.createElement('canvas');
    overlay.appendChild(canvas);
    function resize() {
      canvas.width = window.innerWidth * 0.5;
      canvas.height = window.innerHeight * 0.5;
    }
    resize();
    window.addEventListener('resize', resize);
    var ctx = canvas.getContext('2d');
    function drawNoise() {
      var w = canvas.width, h = canvas.height;
      var imageData = ctx.createImageData(w, h);
      var data = imageData.data;
      for (var i = 0; i < data.length; i += 4) {
        var val = Math.random() * 255;
        data[i] = val;
        data[i+1] = val;
        data[i+2] = val;
        data[i+3] = 255;
      }
      ctx.putImageData(imageData, 0, 0);
    }
    drawNoise();
    setInterval(drawNoise, 300);
  })();

  // ================================================================
  // UPGRADE 2: Scroll Progress Bar
  // ================================================================
  (function() {
    var bar = document.getElementById('scroll-progress');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'scroll-progress';
      document.body.appendChild(bar);
    }
    function update() {
      var scrollTop = window.scrollY;
      var docHeight = document.documentElement.scrollHeight - window.innerHeight;
      var pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      bar.style.width = pct + '%';
    }
    window.addEventListener('scroll', update);
    window.addEventListener('resize', update);
    update();
  })();

  // ================================================================
  // UPGRADE 3: Hero Animated Gradient Mesh (Blobs)
  // ================================================================
  (function() {
    if ('ontouchstart' in window) return;
    var hero = document.querySelector('.hero');
    if (!hero) return;
    if (hero.querySelector('.hero-blob')) return;
    var blobs = [
      document.createElement('div'),
      document.createElement('div'),
      document.createElement('div')
    ];
    blobs[0].className = 'hero-blob hero-blob--1';
    blobs[1].className = 'hero-blob hero-blob--2';
    blobs[2].className = 'hero-blob hero-blob--3';
    blobs.forEach(function(b) { hero.appendChild(b); });
  })();

  // ================================================================
  // UPGRADE 4: Tilt 3D Cards
  // ================================================================
  (function() {
    var cards = document.querySelectorAll('.service-card, .fleet-card');
    cards.forEach(function(card) {
      card.classList.add('tilt-card');
      var glare = document.createElement('div');
      glare.className = 'tilt-card--glare';
      card.appendChild(glare);
      var container = card.closest('.services-grid, .fleet-grid');
      var isTouch = 'ontouchstart' in window;
      if (isTouch) return;
      card.addEventListener('mouseenter', function() {
        card.style.transition = 'none';
      });
      card.addEventListener('mousemove', function(e) {
        var rect = card.getBoundingClientRect();
        var x = e.clientX - rect.left;
        var y = e.clientY - rect.top;
        var centerX = rect.width / 2;
        var centerY = rect.height / 2;
        var rotateX = ((y - centerY) / centerY) * -8;
        var rotateY = ((x - centerX) / centerX) * 8;
        card.style.transform = 'perspective(1000px) rotateX(' + rotateX + 'deg) rotateY(' + rotateY + 'deg) scale3d(1.02,1.02,1.02)';
        var glarePctX = (x / rect.width) * 100;
        var glarePctY = (y / rect.height) * 100;
        glare.style.background = 'radial-gradient(circle at ' + glarePctX + '% ' + glarePctY + '%, rgba(255,255,255,0.08) 0%, transparent 60%)';
      });
      card.addEventListener('mouseleave', function() {
        card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)';
        card.style.transition = 'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)';
        glare.style.background = '';
      });
    });
  })();

  // ================================================================
  // UPGRADE 5: Magnetic Buttons
  // ================================================================
  (function() {
    var btns = document.querySelectorAll('.btn');
    var isTouch = 'ontouchstart' in window;
    if (isTouch) return;
    btns.forEach(function(btn) {
      btn.addEventListener('mousemove', function(e) {
        var rect = btn.getBoundingClientRect();
        var x = e.clientX - rect.left - rect.width / 2;
        var y = e.clientY - rect.top - rect.height / 2;
        var dist = Math.sqrt(x * x + y * y);
        var maxDist = 100;
        var strength = Math.max(0, 1 - dist / maxDist);
        var moveX = x * 0.15 * strength;
        var moveY = y * 0.15 * strength;
        btn.style.transform = 'translate(' + moveX + 'px, ' + moveY + 'px)';
      });
      btn.addEventListener('mouseleave', function() {
        btn.style.transform = '';
      });
    });
  })();

  // ================================================================
  // UPGRADE 6: Scroll Reveals with Parallax
  // ================================================================
  (function() {
    function initParallax() {
      document.querySelectorAll('.about-image img, .service-detail-image img').forEach(function(img) {
        var wrap = img.parentElement;
        if (!wrap.classList.contains('parallax-wrap')) {
          var radius = window.getComputedStyle(img).borderRadius;
          var wrapper = document.createElement('div');
          wrapper.className = 'parallax-wrap';
          wrapper.style.overflow = 'hidden';
          if (radius && radius !== '0px') {
            wrapper.style.borderRadius = radius;
          }
          img.parentNode.insertBefore(wrapper, img);
          wrapper.appendChild(img);
          img.classList.add('parallax-img');
        }
      });
    }
    initParallax();

    var parImgs = document.querySelectorAll('.parallax-img');
    if (parImgs.length > 0) {
      var ticking = false;
      function updateParallax() {
        parImgs.forEach(function(img) {
          var rect = img.closest('.parallax-wrap').getBoundingClientRect();
          var center = rect.top + rect.height / 2;
          var viewCenter = window.innerHeight / 2;
          var offset = (center - viewCenter) * 0.06;
          img.style.transform = 'translateY(' + (-offset) + 'px) scale(1.08)';
        });
        ticking = false;
      }
      function onScroll() {
        if (!ticking) {
          requestAnimationFrame(updateParallax);
          ticking = true;
        }
      }
      window.addEventListener('scroll', onScroll);
      window.addEventListener('resize', onScroll);
      updateParallax();
    }

    // Enhanced scroll reveals with stagger
    var revealEls = document.querySelectorAll('.animate, .animate-left, .animate-right, .animate-scale');
    if (revealEls.length > 0) {
      var revealObserver = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
      revealEls.forEach(function(el) { revealObserver.observe(el); });
    }
  })();

  // ================================================================
  // UPGRADE 7: Navigation Animated Indicator
  // ================================================================
  (function() {
    var nav = document.getElementById('nav');
    if (!nav) return;
    var list = nav.querySelector('ul');
    if (!list) return;
    var indicator = document.createElement('div');
    indicator.className = 'nav-indicator';
    nav.appendChild(indicator);
    function moveIndicator() {
      var active = list.querySelector('a.active');
      if (!active) { indicator.style.width = '0'; return; }
      var listRect = list.getBoundingClientRect();
      var linkRect = active.getBoundingClientRect();
      indicator.style.left = (linkRect.left - listRect.left) + 'px';
      indicator.style.width = linkRect.width + 'px';
    }
    moveIndicator();
    window.addEventListener('resize', moveIndicator);
    var observer = new MutationObserver(moveIndicator);
    observer.observe(list, { attributes: true, subtree: true, attributeFilter: ['class'] });
  })();

});

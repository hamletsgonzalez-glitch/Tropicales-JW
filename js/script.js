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

  // ===== Formulario de contacto -> Email =====
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const btn = contactForm.querySelector('.btn');
      const origText = btn.textContent;
      btn.disabled = true;
      btn.textContent = 'Procesando...';
      btn.style.opacity = '0.7';

      setTimeout(function() { btn.disabled = false; btn.style.opacity = ''; }, 5000);

      const nombre = document.getElementById('nombre').value.trim();

      const telefono = document.getElementById('telefono').value.trim();
      const servicio = document.getElementById('servicio').value;
      const destino = document.getElementById('destino').value;
      const direccion = document.getElementById('direccion').value.trim();
      const ciudad = document.getElementById('ciudad').value.trim();
      const mercancia = document.getElementById('mercancia').value.trim();
      const tracking = generarTracking();

      const asunto = encodeURIComponent('Cotización Tropicales SCORP');
      const body = encodeURIComponent(
        `Hola Tropicales SCORP, solicito una cotización:\n\nNombre: ${nombre}\nTeléfono: ${telefono}\nServicio: ${servicio || '(sin especificar)'}\nOrigen: La Habana\nDestino: ${destino}\nDirección: ${direccion}\nCiudad: ${ciudad}\nMercancía: ${mercancia}\n\nTracking: ${tracking}`
      );

      const mailtoUrl = `mailto:scorpsrloficial@gmail.com?subject=${asunto}&body=${body}`;
      const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=scorpsrloficial@gmail.com&su=${asunto}&body=${body}`;

      if (/Android|iPhone|iPad|iPod|webOS|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)) {
        document.location.href = mailtoUrl;
      } else {
        window.open(gmailUrl, '_blank');
      }

      // Guardar pedido en localStorage
      const pedido = {
        id: Date.now(),
        tracking,
        nombre,
        telefono,
        servicio: servicio || '(sin especificar)',
        origen: 'La Habana',
        destino,
        direccion,
        ciudad,
        mercancia,
        fecha: 'Cargando...',
        estado: 'Pendiente'
      };
      document.getElementById('tracking').value = tracking;
      const pedidos = JSON.parse(localStorage.getItem('scorp_pedidos') || '[]');
      pedidos.push(pedido);
      localStorage.setItem('scorp_pedidos', JSON.stringify(pedidos));

      fetch('https://worldtimeapi.org/api/timezone/America/Havana')
        .then(r => r.json())
        .then(d => {
          pedido.fecha = d.datetime;
          const saved = JSON.parse(localStorage.getItem('scorp_pedidos') || '[]');
          const idx = saved.findIndex(p => p.id === pedido.id);
          if (idx !== -1) saved[idx].fecha = d.datetime;
          localStorage.setItem('scorp_pedidos', JSON.stringify(saved));
        })
        .catch(() => {
          pedido.fecha = new Date().toLocaleString('es-CU', { timeZone: 'America/Havana' }) + ' (local)';
          const saved = JSON.parse(localStorage.getItem('scorp_pedidos') || '[]');
          const idx = saved.findIndex(p => p.id === pedido.id);
          if (idx !== -1) saved[idx].fecha = pedido.fecha;
          localStorage.setItem('scorp_pedidos', JSON.stringify(saved));
        });

      btn.textContent = 'Abrir Gmail';
      btn.style.background = '#0B2545';
      btn.style.borderColor = '#0B2545';

      setTimeout(() => {
        contactForm.reset();
        btn.textContent = origText;
        btn.disabled = false;
        btn.style.opacity = '';
        btn.style.background = '';
        btn.style.borderColor = '';
        mostrarToast();
      }, 4000);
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
  window.cerrarToast = function() {
    const toast = document.getElementById('toastConfirm');
    if (toast) toast.classList.remove('show');
  };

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
});

/* Velocity Wifi — interacciones del sitio */
(function () {
  "use strict";

  var doc = document.documentElement;
  doc.classList.add("js");

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* Encabezado: fondo al desplazarse */
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* Menú móvil */
  var toggle = document.querySelector(".menu-toggle");
  var menu = document.getElementById("mobile-menu");
  if (toggle && menu) {
    var setMenu = function (open) {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
      menu.classList.toggle("is-open", open);
      menu.inert = !open;
      document.body.classList.toggle("menu-open", open);
      if (header) header.classList.toggle("is-scrolled", open || window.scrollY > 8);
    };
    menu.inert = true;
    toggle.addEventListener("click", function () {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("is-open")) {
        setMenu(false);
        toggle.focus();
      }
    });
    window.matchMedia("(min-width: 921px)").addEventListener("change", function (mq) {
      if (mq.matches) setMenu(false);
    });
  }

  /* Planes: las barras de velocidad se llenan una vez al entrar en pantalla */
  var plans = document.querySelector(".plans");
  if (plans) {
    if (!("IntersectionObserver" in window)) {
      plans.classList.add("is-visible");
    } else {
      var plansIO = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              plans.classList.add("is-visible");
              plansIO.disconnect();
            }
          });
        },
        { threshold: 0.35 }
      );
      plansIO.observe(plans);
    }
  }

  /* Cobertura: líneas del nodo central a cada localidad con pulsos de señal */
  var net = document.querySelector(".net");
  if (net) {
    var svg = net.querySelector(".net__svg");
    var hub = net.querySelector(".net__hub");
    var dots = net.querySelectorAll(".net__dot");
    var NS = "http://www.w3.org/2000/svg";

    var draw = function () {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      if (!hub || hub.offsetParent === null) return;
      var box = net.getBoundingClientRect();
      var h = hub.getBoundingClientRect();
      var sx = h.right - box.left - 4;
      var sy = h.top + h.height / 2 - box.top;
      svg.setAttribute("viewBox", "0 0 " + box.width + " " + box.height);

      dots.forEach(function (dot, i) {
        var d = dot.getBoundingClientRect();
        var ex = d.left - box.left;
        var ey = d.top + d.height / 2 - box.top;
        var mid = (ex - sx) * 0.55;
        var path =
          "M" + sx + " " + sy +
          " C" + (sx + mid) + " " + sy + ", " + (ex - mid) + " " + ey + ", " + ex + " " + ey;

        var line = document.createElementNS(NS, "path");
        line.setAttribute("d", path);
        line.setAttribute("class", "net__line");
        svg.appendChild(line);

        var pulse = document.createElementNS(NS, "path");
        pulse.setAttribute("d", path);
        pulse.setAttribute("pathLength", "100");
        pulse.setAttribute("class", "net__pulse");
        pulse.style.setProperty("--i", String(i));
        svg.appendChild(pulse);
      });
    };

    draw();
    var raf;
    window.addEventListener("resize", function () {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(draw);
    });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);

    /* Solo se anima mientras la sección está a la vista */
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          net.classList.toggle("is-live", entry.isIntersecting && !reduceMotion.matches);
        });
      }).observe(net);
    }

    var pause = document.querySelector(".pause-btn");
    if (pause) {
      pause.addEventListener("click", function () {
        var paused = pause.getAttribute("aria-pressed") !== "true";
        pause.setAttribute("aria-pressed", String(paused));
        pause.querySelector(".pause-btn__label").textContent = paused
          ? "Reanudar animación"
          : "Pausar animación";
        net.classList.toggle("is-paused", paused);
      });
    }
  }

  /* Año del pie de página */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });
})();

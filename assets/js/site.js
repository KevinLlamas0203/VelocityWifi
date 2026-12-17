/* Velocity Wifi — interacciones del sitio */
(function () {
  "use strict";

  var WA = "523344510877";
  var doc = document.documentElement;
  doc.classList.add("js");

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function waLink(text) {
    return "https://wa.me/" + WA + "?text=" + encodeURIComponent(text);
  }

  function escapeHTML(str) {
    return str.replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function svg(name) {
    var fill = name === "whatsapp" ? " icon--fill" : "";
    return '<svg class="icon' + fill + '" aria-hidden="true"><use href="#i-' + name + '"/></svg>';
  }

  function normalize(str) {
    return str
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9 ]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function openWhatsApp(text) {
    var url = waLink(text);
    var win = window.open(url, "_blank");
    if (win) {
      win.opener = null;
    } else {
      window.location.href = url;
    }
  }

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
    window.matchMedia("(min-width: 1081px)").addEventListener("change", function (mq) {
      if (mq.matches) setMenu(false);
    });
  }

  /* Localidades con cobertura (de la lista del sitio) */
  var towns = Array.prototype.map.call(
    document.querySelectorAll("#towns-list option"),
    function (o) {
      return o.value;
    }
  );

  /* Formulario de solicitud: preseleccionar localidad o plan */
  var requestForm = document.querySelector(".request-form");
  function prefillRequest(field, value) {
    if (!requestForm) return;
    var el = requestForm.elements[field];
    if (el) el.value = value;
  }

  /* Buscador de cobertura */
  var checker = document.querySelector(".checker");
  if (checker && towns.length) {
    var input = checker.querySelector("input");
    var out = checker.querySelector(".checker__result");

    checker.addEventListener("submit", function (e) {
      e.preventDefault();
      var raw = input.value.trim();
      var q = normalize(raw);

      if (q.length < 3) {
        out.innerHTML =
          '<div class="result result--error"><p>' + svg("alert") +
          "<span>Escribe al menos 3 letras del nombre de tu localidad.</span></p></div>";
        input.focus();
        return;
      }

      var matches = towns.filter(function (t) {
        var n = normalize(t);
        return n === q || n.indexOf(q) !== -1 || q.indexOf(n) !== -1;
      });

      if (matches.length === 1) {
        var town = matches[0];
        out.innerHTML =
          '<div class="result result--ok"><p>' + svg("check") +
          "<span>Sí tenemos cobertura en " + escapeHTML(town) + ".</span></p>" +
          '<a class="btn btn--primary" href="#solicitar" data-town="' + escapeHTML(town) + '">Solicitar instalación</a></div>';
      } else if (matches.length > 1) {
        out.innerHTML =
          '<div class="result result--ok"><p>' + svg("check") +
          "<span>Tenemos cobertura en " + matches.map(escapeHTML).join(", ") + ".</span></p>" +
          '<a class="btn btn--primary" href="#solicitar">Solicitar instalación</a></div>';
      } else {
        out.innerHTML =
          '<div class="result result--no"><p>' + svg("pin") +
          "<span>" + escapeHTML(raw) + " no está en nuestra lista todavía, pero llegamos hasta donde otros no llegan. Pide una cotización especial.</span></p>" +
          '<a class="btn btn--primary" target="_blank" rel="noopener" href="' +
          waLink("Hola, quiero cotizar internet en " + raw) + '">' + svg("whatsapp") + "Cotizar mi zona</a></div>";
      }
    });

    out.addEventListener("click", function (e) {
      var link = e.target.closest("[data-town]");
      if (link) prefillRequest("localidad", link.getAttribute("data-town"));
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

  /* Asistente de plan */
  var planner = document.querySelector(".planner__form");
  if (planner) {
    var plannerOut = document.querySelector(".planner__result");
    var planCards = document.querySelectorAll(".plan[data-plan]");

    planner.addEventListener("change", function () {
      var d = planner.elements.dispositivos.value;
      var u = planner.elements.uso.value;
      if (!d || !u) return;

      var mbps = Math.max(Number(d), Number(u));
      planCards.forEach(function (card) {
        card.classList.toggle("is-recommended", Number(card.getAttribute("data-plan")) === mbps);
      });

      plannerOut.innerHTML =
        '<div class="planner__pick"><p>Te recomendamos</p><strong>' + mbps + " Mbps</strong>" +
        '<div class="actions">' +
        '<a class="btn btn--primary" href="#solicitar" data-plan-pick="' + mbps + '">Solicitar este plan</a>' +
        '<a class="btn btn--ghost-light" target="_blank" rel="noopener" href="' +
        waLink("Hola, quiero información del plan " + mbps + " Mbps") + '">' + svg("whatsapp") + "Preguntar</a>" +
        "</div></div>";
    });

    plannerOut.addEventListener("click", function (e) {
      var link = e.target.closest("[data-plan-pick]");
      if (link) prefillRequest("plan", link.getAttribute("data-plan-pick") + " Mbps");
    });
  }

  /* Formulario de solicitud: valida y abre WhatsApp con los datos */
  if (requestForm) {
    var status = requestForm.querySelector(".request-form__status");

    var setError = function (name, message) {
      var el = requestForm.elements[name];
      var field = el.closest(".field");
      var msg = document.getElementById(el.id + "-error");
      field.classList.toggle("has-error", !!message);
      if (message) {
        el.setAttribute("aria-invalid", "true");
        el.setAttribute("aria-describedby", msg.id);
      } else {
        el.removeAttribute("aria-invalid");
        el.removeAttribute("aria-describedby");
      }
      msg.textContent = message || "";
    };

    var validate = function () {
      var f = requestForm.elements;
      var errors = {};
      if (f.nombre.value.trim().length < 3) errors.nombre = "Escribe tu nombre completo.";
      var digits = f.telefono.value.replace(/\D/g, "");
      if (digits.length < 10) errors.telefono = "Escribe un teléfono de 10 dígitos.";
      if (!f.localidad.value) errors.localidad = "Elige tu localidad.";
      ["nombre", "telefono", "localidad"].forEach(function (n) {
        setError(n, errors[n]);
      });
      return errors;
    };

    ["nombre", "telefono", "localidad"].forEach(function (n) {
      var el = requestForm.elements[n];
      el.addEventListener(n === "localidad" ? "change" : "input", function () {
        if (el.closest(".field").classList.contains("has-error")) validate();
      });
    });

    requestForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var errors = validate();
      var first = Object.keys(errors)[0];
      if (first) {
        requestForm.elements[first].focus();
        status.textContent = "";
        return;
      }

      var f = requestForm.elements;
      var lines = [
        "Hola, quiero solicitar la instalación de internet Velocity Wifi.",
        "",
        "Nombre: " + f.nombre.value.trim(),
        "Teléfono: " + f.telefono.value.trim(),
        "Localidad: " + f.localidad.value,
        "Servicio: " + f.tipo.value,
        "Plan de interés: " + f.plan.value
      ];
      if (f.direccion.value.trim()) lines.push("Dirección: " + f.direccion.value.trim());
      if (f.comentarios.value.trim()) lines.push("Comentarios: " + f.comentarios.value.trim());

      openWhatsApp(lines.join("\n"));
      status.textContent = "Abrimos WhatsApp con tu solicitud. Solo presiona enviar para que la recibamos.";
    });
  }

  /* Cobertura: líneas del nodo central a cada localidad con pulsos de señal */
  var net = document.querySelector(".net");
  if (net) {
    var svgEl = net.querySelector(".net__svg");
    var hub = net.querySelector(".net__hub");
    var dots = net.querySelectorAll(".net__dot");
    var NS = "http://www.w3.org/2000/svg";

    var draw = function () {
      while (svgEl.firstChild) svgEl.removeChild(svgEl.firstChild);
      if (!hub || hub.offsetParent === null) return;
      var box = net.getBoundingClientRect();
      var h = hub.getBoundingClientRect();
      var sx = h.right - box.left - 4;
      var sy = h.top + h.height / 2 - box.top;
      svgEl.setAttribute("viewBox", "0 0 " + box.width + " " + box.height);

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
        svgEl.appendChild(line);

        var pulse = document.createElementNS(NS, "path");
        pulse.setAttribute("d", path);
        pulse.setAttribute("pathLength", "100");
        pulse.setAttribute("class", "net__pulse");
        pulse.style.setProperty("--i", String(i));
        svgEl.appendChild(pulse);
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
  }
})();

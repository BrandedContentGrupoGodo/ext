/* ACCIONA Código Cero: inserta el capítulo 13 en el hub desde el 11/12/2026.
   Este archivo SOLO se ejecuta en el navegador cuando Xalok lo incluye en el hub.
   La URL de prueba con #accionaCap13Preview o ?accionaCap13Preview=1 permite validar la tarjeta antes del 11.
   No sustituye el HTML del hub ni modifica otras tarjetas. */
(function () {
  "use strict";

  // 11 de diciembre de 2026 a las 09:00 en Barcelona (CET, UTC+01:00).
  // Se ha escogido una hora conservadora por no disponer de la hora exacta
  // de publicación del artículo programado en Xalok.
  var SHOW_AT = Date.parse("2026-12-11T09:00:00+01:00");
  var ARTICLE_URL = "https://www.lavanguardia.com/dinero/20261211/11704095/edificios-cero-emisiones-vivienda-eficiencia-energetica-streaming-brl.html";
  var IMAGE_URL = "https://brandedcontentgrupogodo.github.io/ext2026/acciona/cap13/assets/img/arquitectura-detalle.webp";
  var TITLE = "Edificios de cero emisiones, el reto que cambia la vivienda";
  var DESCRIPTION = "Los edificios consumen el 40 % de la energía de la Unión Europea, y los de nueva construcción tendrán que ser de cero emisiones a partir de 2030. El certificado de eficiencia energética y sellos independientes como BREEAM y LEED permiten comprobar qué inmuebles cumplen de verdad";
  // Protección frente a dos cargas accidentales del script (por ejemplo, alias legado + ruta nueva).
  if (window.__accionaHubCap13Scheduled) return;
  window.__accionaHubCap13Scheduled = true;
  // Se aceptan query y fragmento (hash). El hash no se envía al servidor
  // y por tanto resiste las normalizaciones de URL del CMS/CDN.
  function isPreview() {
    return new URLSearchParams(window.location.search).get("accionaCap13Preview") === "1" ||
           window.location.hash.indexOf("accionaCap13Preview") !== -1;
  }
  var preview = isPreview();

  function addToHub() {
    // Comprobar de nuevo la fecha, para no publicar antes por un reintento.
    if (!isPreview() && Date.now() < SHOW_AT) return;

    var container = document.querySelector(".body-acciona .news-container");
    if (!container) return;

    // Si la PM añade la tarjeta en Xalok manualmente, no duplicarla.
    if (container.querySelector('[data-acciona-chapter="cap13"]') ||
        container.querySelector('a[href*="/11704095/"]')) return;

    var original = container.querySelector(".news-article");
    if (!original) return; // No modificar un hub cuya estructura haya cambiado.

    var card = original.cloneNode(true);
    card.removeAttribute("id");
    card.querySelectorAll("[id]").forEach(function (element) {
      element.removeAttribute("id");
    });
    card.setAttribute("data-acciona-chapter", "cap13");

    var heading = card.querySelector(".news-title");
    var description = card.querySelector(".news-subtitle");
    var photoWrapper = card.querySelector(".news-image-wrapper");
    var link = card.querySelector(".news-link");
    if (!heading || !description || !photoWrapper || !link) return;

    heading.textContent = TITLE;
    description.textContent = DESCRIPTION;

    // Nunca heredar imagen, picture/source, srcset, data-src ni lazy loader
    // de la tarjeta clonada: el CMS puede priorizar esos valores sobre img.src.
    var freshPhoto = document.createElement("img");
    freshPhoto.className = "news-image";
    freshPhoto.src = IMAGE_URL;
    freshPhoto.alt = "Detalle arquitectónico de un edificio de ACCIONA";
    freshPhoto.loading = "lazy";
    freshPhoto.decoding = "async";
    photoWrapper.replaceChildren(freshPhoto);
    photoWrapper.style.backgroundImage = "none";

    link.href = ARTICLE_URL;
    link.setAttribute("aria-label", "Seguir leyendo: " + TITLE);

    container.insertBefore(card, original);
  }

  function start() {
    // Si el contenido de Xalok aún no está montado, reintentar cuando aparezca.
    // El observer no altera la página: solo detecta la llegada de las tarjetas.
    var observer;
    function run() {
      if (!isPreview() && Date.now() < SHOW_AT) return;
      var container = document.querySelector(".body-acciona .news-container");
      if (container && container.querySelector(".news-article")) {
        addToHub();
        if (observer) observer.disconnect();
      }
    }

    if (preview || Date.now() >= SHOW_AT) {
      run();
      if (!document.querySelector(".body-acciona .news-container .news-article") &&
          window.MutationObserver) {
        observer = new MutationObserver(run);
        observer.observe(document.documentElement, { childList: true, subtree: true });
        window.setTimeout(function () { observer.disconnect(); }, 30000);
      }
    } else {
      // Si un lector deja el hub abierto, se incorporará cuando llegue la hora.
      var remaining = SHOW_AT - Date.now();
      window.setTimeout(run, Math.min(remaining + 25, 2147483647));
    }

    // El hash puede cambiar en una página abierta sin recarga.
    window.addEventListener("hashchange", run);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();

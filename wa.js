(function () {
  var NOMOR_ADMIN = "6281312401167";

  function buatLinkWA() {
    var h1 = document.querySelector("h1");
    var halaman = (h1 && h1.textContent.trim()) || document.title.split("|")[0].trim();
    var pesan = 'Halo admin Jelajah Bandung, saya sedang melihat halaman "' + halaman + '" dan mau tanya.';
    return "https://api.whatsapp.com/send?phone=" + NOMOR_ADMIN + "&text=" + encodeURIComponent(pesan);
  }

  var a = document.createElement("a");
  a.href = buatLinkWA();
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  a.setAttribute("aria-label", "Chat admin lewat WhatsApp");
  a.className =
    "fixed bottom-5 right-5 z-50 grid size-13 place-items-center rounded-full " +
    "text-white opacity-65 shadow-md backdrop-blur-xs transition-all duration-200 " +
    "hover:scale-105 hover:opacity-100 hover:shadow-lg " +
    "focus-visible:opacity-100 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-langit";
  a.style.backgroundColor = "rgba(18, 140, 126, 0.85)";
  a.innerHTML =
    '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true">' +
    '<path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.2-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.3.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l1.9.9c.3.1.4.2.5.3.1.2.1.8-.1 1.4z"/></svg>';

  a.addEventListener("pointerdown", function () {
    a.href = buatLinkWA();
  });

  document.body.appendChild(a);
})();

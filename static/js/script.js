// Campus Route Finder - basic script (Phase 1)
// This file only checks that the static files load. The request to the
// server and the route display come in the next phases.

document.addEventListener("DOMContentLoaded", function () {
  var status = document.getElementById("status");
  if (status) {
    status.textContent = "Setup OK: Flask, HTML, CSS and JavaScript are connected.";
    status.classList.add("setup-ok");
  }
});

function navigateInSurf(url) {
  window.parent.postMessage({ type: "interstellar:tabs-navigate", value: url }, location.origin);
}

document.getElementById("surf-search").addEventListener("submit", event => {
  event.preventDefault();
  const query = document.getElementById("surf-query").value.trim();
  if (query) navigateInSurf(query);
});

document.querySelectorAll("[data-url]").forEach(button => {
  button.addEventListener("click", () => navigateInSurf(button.dataset.url));
});

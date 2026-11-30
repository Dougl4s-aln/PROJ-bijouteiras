document.addEventListener("DOMContentLoaded", () => {
  const path = window.location.pathname.replace(/\\/g, "/");
  const isSubfolder =
    path.includes("/pagCarrinho/") ||
    path.includes("/pagContato/") ||
    path.includes("/pagItem/") ||
    path.includes("/pagSobreNos/");

  const rootPrefix = isSubfolder ? "../" : "";

  const routes = {
    item: `${rootPrefix}pagItem/pagItem.html`,
    carrinho: `${rootPrefix}pagCarrinho/carrinho.html`,
    sobre: `${rootPrefix}pagSobreNos/sobre.html`,
    contato: `${rootPrefix}pagContato/contato.html`
  };

  const normalize = (str) =>
    (str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();

  document.querySelectorAll("a").forEach((link) => {
    const text = normalize(link.textContent);
    const aria = normalize(link.getAttribute("aria-label"));
    const hasCartCount = Boolean(link.querySelector(".cart-count"));
    const isLogo = link.classList.contains("logo") || link.classList.contains("footer-logo");

    if (
      aria.includes("carrinho") ||
      aria.includes("sacola") ||
      link.classList.contains("cart-btn") ||
      hasCartCount ||
      text === "meus pedidos"
    ) {
      link.setAttribute("href", routes.carrinho);
      return;
    }

    if (text === "sobre nos" || text === "nossos valores") {
      link.setAttribute("href", routes.sobre);
      return;
    }

    if (
      text === "fale com a dream" ||
      text === "formulario de contato" ||
      text === "contato"
    ) {
      link.setAttribute("href", routes.contato);
      return;
    }

    if (
      isLogo ||
      text === "inicio" ||
      text === "aneis" ||
      text === "todas as joias" ||
      text === "todas as joias" ||
      text.includes("encontre sua joia") ||
      text.includes("continuar comprando") ||
      text === "ir ao produto"
    ) {
      link.setAttribute("href", routes.item);
    }
  });

  try {
    const rawCart = localStorage.getItem("dream-cart-session-v2");
    if (rawCart) {
      const items = JSON.parse(rawCart);
      if (Array.isArray(items)) {
        const totalQty = items.reduce((acc, item) => acc + (Number(item.quantity) || 0), 0);
        document.querySelectorAll(".cart-count").forEach((el) => {
          el.textContent = String(totalQty);
        });
      }
    }
  } catch (e) {}
});

"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const caminhoAtual = window.location.pathname.replace(/\\/g, "/");
  const estaEmSubpasta =
    /\/(pagCarrinho|pagContato|pagItem|pagSobreNos|pagInicial|pagHome|home|inicial)\//i.test(caminhoAtual);

  const prefixoRaiz = estaEmSubpasta ? "../" : "";

  const rotas = {
    inicial: `${prefixoRaiz}pagInicial/inicial.html`,
    item: `${prefixoRaiz}pagItem/pagItem.html`,
    carrinho: `${prefixoRaiz}pagCarrinho/carrinho.html`,
    sobre: `${prefixoRaiz}pagSobreNos/sobre.html`,
    contato: `${prefixoRaiz}pagContato/contato.html`
  };

  
  const normalizarTexto = (texto) =>
    String(texto || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();

  const exibirAviso = (mensagem) => {
    let conteiner = document.getElementById("dream-toast-container");
    if (!conteiner) {
      conteiner = document.createElement("div");
      conteiner.id = "dream-toast-container";
      Object.assign(conteiner.style, {
        position: "fixed",
        right: "20px",
        bottom: "20px",
        zIndex: "9999",
        maxWidth: "min(360px, calc(100vw - 40px))"
      });
      document.body.appendChild(conteiner);
    }

    conteiner.replaceChildren();
    const caixa = document.createElement("div");
    caixa.textContent = mensagem;
    Object.assign(caixa.style, {
      background: "#3a3640",
      color: "#fff",
      padding: "14px 18px",
      font: "13px Inter, sans-serif",
      lineHeight: "1.5",
      boxShadow: "0 4px 18px rgba(0,0,0,.16)"
    });
    conteiner.appendChild(caixa);

    window.clearTimeout(exibirAviso.temporizador);
    exibirAviso.temporizador = window.setTimeout(() => caixa.remove(), 2800);
  };

  const linksEmDesenvolvimento = new Set([
    "minha conta",
    "privacidade",
    "joias personalizadas",
    "top 20",
    "casamento",
    "pagamento e envio",
    "whatsapp"
  ]);

  document.querySelectorAll("a").forEach((link) => {
    const texto = normalizarTexto(link.textContent);
    const aria = normalizarTexto(link.getAttribute("aria-label"));
    const temContador = Boolean(link.querySelector(".contador-carrinho, .cart-count"));
    const ehLogo =
      link.classList.contains("marca-logo") ||
      link.classList.contains("logo") ||
      link.classList.contains("footer-logo");

    if (
      aria.includes("carrinho") ||
      aria.includes("sacola") ||
      link.classList.contains("cart-btn") ||
      temContador ||
      texto === "meus pedidos"
    ) {
      link.setAttribute("href", rotas.carrinho);
      return;
    }

    if (texto === "sobre nos" || texto === "nossos valores") {
      link.setAttribute("href", rotas.sobre);
      return;
    }

    if (texto === "trocas e devolucoes" || texto === "garantia") {
      link.setAttribute("href", `${rotas.contato}?assunto=trocas`);
      return;
    }

    if (
      texto === "fale com a dream" ||
      texto === "formulario de contato" ||
      texto === "contato"
    ) {
      link.setAttribute("href", rotas.contato);
      return;
    }

    if (ehLogo || texto === "inicio") {
      link.setAttribute("href", rotas.inicial);
      return;
    }

    if (
      texto === "aneis" ||
      texto === "brincos" ||
      texto === "colares" ||
      texto === "braceletes" ||
      texto === "aliancas" ||
      texto === "presentes" ||
      texto === "lancamentos" ||
      texto === "todas as joias" ||
      texto.includes("encontre sua joia") ||
      texto.includes("continuar comprando") ||
      texto.includes("explorar joias") ||
      texto.includes("explorar todas as joias") ||
      texto.includes("explorar presentes") ||
      texto.includes("ver colecao")
    ) {
      link.setAttribute("href", rotas.inicial);
      return;
    }

    if (aria.includes("favoritos")) {
      link.addEventListener("click", (evento) => {
        evento.preventDefault();
        exibirAviso("Seus favoritos ficam salvos nos corações de cada joia.");
      });
      return;
    }

    if (linksEmDesenvolvimento.has(texto)) {
      link.addEventListener("click", (evento) => {
        evento.preventDefault();
        exibirAviso(`A seção "${link.textContent.trim()}" estará disponível em breve.`);
      });
    }
  });

  const ehPaginaComBuscaLocal =
    /\/(inicial|index|pagItem)\.html$/i.test(caminhoAtual);

  if (!ehPaginaComBuscaLocal) {
    const formularioBusca = document.querySelector(".barra-busca, .search-bar");
    const campoBusca = formularioBusca?.querySelector("input");

    formularioBusca?.addEventListener("submit", (evento) => {
      evento.preventDefault();
      const termo = (campoBusca?.value || "").trim();
      if (!termo) return;
      window.location.href = `${rotas.inicial}?busca=${encodeURIComponent(termo)}`;
    });
  }

  try {
    const sessaoBruta = localStorage.getItem("dream-cart-session-v2");
    if (sessaoBruta) {
      const itens = JSON.parse(sessaoBruta);
      if (Array.isArray(itens)) {
        const quantidadeTotal = itens.reduce(
          (soma, item) => soma + Math.max(0, Number(item.quantity) || 0),
          0
        );
        document.querySelectorAll(".contador-carrinho, .cart-count").forEach((elemento) => {
          elemento.textContent = String(quantidadeTotal);
        });
      }
    }
  } catch {}
});
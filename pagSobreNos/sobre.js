"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const sincronizarSacola = () => {
    try {
      const dadosSalvos = localStorage.getItem("dream-cart-session-v2");
      const itens = dadosSalvos ? JSON.parse(dadosSalvos) : [];
      const quantidadeTotal = Array.isArray(itens)
        ? itens.reduce((soma, item) => soma + Math.max(0, Number(item.quantity) || 0), 0)
        : 0;

      document.querySelectorAll(".contador-carrinho, .cart-count").forEach((elemento) => {
        elemento.textContent = String(quantidadeTotal);
      });
    } catch {}
  };

  sincronizarSacola();
  window.addEventListener("storage", sincronizarSacola);

  const formularioBusca = document.querySelector(".barra-busca, .search-bar");
  const campoBusca = formularioBusca?.querySelector("input");

  formularioBusca?.addEventListener("submit", (evento) => {
    evento.preventDefault();
    const termo = (campoBusca?.value || "").trim();
    if (!termo) return;
    window.location.href = `../pagItem/pagItem.html?busca=${encodeURIComponent(termo)}`;
  });

  const gradePilares = document.querySelector(".pillars-grid");
  const itensPilares = Array.from(document.querySelectorAll(".pillar-item"));

  const descricoesPilares = {
    "Simples": "Navegação direta, escolha rápida do aro e um processo de compra sem etapas desnecessárias.",
    "Intuitiva": "Cada detalhe, medida e prazo de produção apresentado de forma natural enquanto você explora as peças.",
    "Transparente": "Informações claras sobre o teor do ouro 18k, prazos reais de fabricação sob medida e garantia vitalícia."
  };

  if (gradePilares && itensPilares.length > 0) {
    const painelDescricao = document.createElement("p");
    painelDescricao.className = "descricao-pilar-ativo";
    Object.assign(painelDescricao.style, {
      marginTop: "20px",
      fontSize: "13.5px",
      color: "#6e6670",
      lineHeight: "1.65",
      maxWidth: "720px",
      minHeight: "44px",
      transition: "opacity 0.25s ease"
    });
    gradePilares.after(painelDescricao);

    const ativarPilar = (itemSelecionado) => {
      const titulo = itemSelecionado.textContent.trim();

      itensPilares.forEach((item) => {
        const ativo = item === itemSelecionado;
        item.style.borderTopColor = ativo ? "#604661" : "#e5dfe8";
        item.style.borderTopWidth = ativo ? "2px" : "1px";
        item.style.color = ativo ? "#604661" : "#2c252d";
        item.setAttribute("aria-pressed", String(ativo));
      });

      painelDescricao.style.opacity = "0";
      window.setTimeout(() => {
        painelDescricao.textContent = descricoesPilares[titulo] || "";
        painelDescricao.style.opacity = "1";
      }, 120);
    };

    itensPilares.forEach((item, indice) => {
      item.style.cursor = "pointer";
      item.style.transition = "color 0.2s ease, border-color 0.2s ease";
      item.setAttribute("role", "button");
      item.setAttribute("tabindex", "0");

      item.addEventListener("click", () => ativarPilar(item));
      item.addEventListener("keydown", (evento) => {
        if (evento.key === "Enter" || evento.key === " ") {
          evento.preventDefault();
          ativarPilar(item);
        }
      });

      if (indice === 0) {
        ativarPilar(item);
      }
    });
  }

  const secoesAnimadas = document.querySelectorAll(
    ".hero-text, .circle-frame, .story-section .split-grid, .possibilities-media, .possibilities-text, .difference-section .split-grid, .purpose-banner .split-grid"
  );

  if ("IntersectionObserver" in window && secoesAnimadas.length > 0) {
    secoesAnimadas.forEach((bloco) => {
      bloco.style.opacity = "0";
      bloco.style.transform = "translateY(18px)";
      bloco.style.transition = "opacity 0.6s ease, transform 0.6s ease";
    });

    const observador = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((entrada) => {
          if (entrada.isIntersecting) {
            entrada.target.style.opacity = "1";
            entrada.target.style.transform = "translateY(0)";
            observador.unobserve(entrada.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    secoesAnimadas.forEach((bloco) => observador.observe(bloco));
  }
});
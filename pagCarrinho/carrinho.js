"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const chaveSessao = "dream-cart-session-v2";
  const chaveImagensCache = "dream-cart-images-cache-v1";

  const gradeItens = document.querySelector(".itens-grid");
  const subtituloTopo = document.querySelector(".carrinho-titulo p");
  const bannerAviso = document.querySelector(".banner-aviso");
  const resumoLinhas = document.querySelectorAll(".resumo-linha");
  const linhaSubtotal = resumoLinhas[0];
  const linhaFrete = resumoLinhas[1];
  const resumoTotal = document.querySelector(".resumo-total strong");
  const statusCupom = document.querySelector(".cupom-status");
  const botaoFinalizar = document.querySelector(".btn-finalizar");
  const etapasCheckout = document.querySelector(".etapas-checkout");

  const blocosResumo = document.querySelectorAll(".resumo-bloco");
  const campoCep = blocosResumo[0]?.querySelector("input");
  const botaoCep = blocosResumo[0]?.querySelector("button");
  const ajudaCep = blocosResumo[0]?.querySelector(".campo-ajuda");
  const campoCupom = blocosResumo[1]?.querySelector("input");
  const botaoCupom = blocosResumo[1]?.querySelector("button");

  const normalizarTexto = (texto) =>
    (texto || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();

  const resolverCaminhoImagem = (srcBruto) => {
    if (!srcBruto) return "";
    if (/^(https?:|data:|\/)/i.test(srcBruto)) return srcBruto;
    try {
      const urlBase = new URL("../pagItem/pagItem.html", window.location.href);
      return new URL(srcBruto, urlBase).href;
    } catch {
      return `../pagItem/${srcBruto}`;
    }
  };

  let mapaImagensPagItem = {};
  try {
    const cacheSalvo = localStorage.getItem(chaveImagensCache);
    if (cacheSalvo) mapaImagensPagItem = JSON.parse(cacheSalvo) || {};
  } catch {}

  const catalogoProdutos = {
    "anel-ouro": {
      id: "anel-ouro",
      nome: "Anel de Ouro",
      variacaoBase: "Ouro 18k",
      preco: 299.9,
      status: "Produção: 3 a 5 dias úteis",
      sobMedida: true,
      imagemPadrao: "https://hsjoiasbr.vteximg.com.br/arquivos/ids/157026-1000-1000/Anel-de-ouro-amarelo-e-ouro-branco-18K-com-diamantes---Mycollection---A2B193690.jpg?v=636795188564200000"
    },
    "anel-flor": {
      id: "anel-flor",
      nome: "Anel Flor",
      variacaoBase: "",
      preco: 189.9,
      status: "Disponível para compra",
      sobMedida: false,
      imagemPadrao: "https://d1pd9dvp9bv06.cloudfront.net/Custom/Content/Products/27/46/27460_anel-flor-zirconia-branca-crav-acab-rodio-rbl0053w-pr-9727-10650222_z3_639162779418835278.webp"
    },
    "anel-entrelaco": {
      id: "anel-entrelaco",
      nome: "Anel Entrelaço",
      variacaoBase: "",
      preco: 249.9,
      status: "Disponível para compra",
      sobMedida: false,
      imagemPadrao: "https://d2d7stu5fcdz3l.cloudfront.net/Custom/Content/Products/11/74/1174780_anel-entrelacado-de-ouro-amarelo-120915-joias-vip_l1_638917135329386919.jpg"
    }
  };

  const obterImagemProduto = (id, nome) => {
    const chaveId = normalizarTexto(id);
    const chaveNome = normalizarTexto(nome);
    return (
      mapaImagensPagItem[chaveId] ||
      mapaImagensPagItem[chaveNome] ||
      catalogoProdutos[id]?.imagemPadrao ||
      mapaImagensPagItem["principal"] ||
      catalogoProdutos["anel-ouro"].imagemPadrao
    );
  };

  const cuponsDisponiveis = {
    DREAM10: { tipo: "percentual", valor: 0.1, descricao: "Cupom DREAM10 aplicado (10% de desconto)." },
    PRIMEIRACOMPRA: { tipo: "fixo", valor: 30, descricao: "Cupom PRIMEIRACOMPRA aplicado (-R$ 30,00)." }
  };

  const lerSessao = () => {
    try {
      const bruto = localStorage.getItem(chaveSessao);
      if (!bruto) return [];
      const lista = JSON.parse(bruto);
      if (!Array.isArray(lista)) return [];

      return lista
        .filter((item) => item && Number(item.quantity) > 0)
        .map((item) => {
          const ref = catalogoProdutos[item.id] || {};
          const aro = String(item.size || "16");
          const nome = item.name || ref.nome || "Joia Dream";
          const variacaoBase = item.variacaoBase || ref.variacaoBase || "";
          return {
            id: item.id || "anel-ouro",
            nome,
            aro,
            variacao: variacaoBase ? `${variacaoBase} · Aro ${aro}` : `Aro ${aro}`,
            preco: Number(item.price ?? ref.preco ?? 299.9),
            status: item.status || ref.status || "Disponível para compra",
            sobMedida: typeof item.sobMedida === "boolean" ? item.sobMedida : Boolean(ref.sobMedida),
            quantidade: Math.max(1, Math.floor(Number(item.quantity) || 1)),
            imagem: item.image || item.imagem || obterImagemProduto(item.id, nome)
          };
        });
    } catch {
      return [];
    }
  };

  let itensCarrinho = lerSessao();
  let valorFrete = 18.9;
  let cepCalculado = false;
  let cupomAtivo = null;
  let etapaAtual = 1;

  const sincronizarImagensComPagItem = async () => {
    try {
      const resposta = await fetch("../pagItem/pagItem.html", { cache: "no-store" });
      if (!resposta.ok) return;
      const htmlTexto = await resposta.text();
      const parser = new DOMParser();
      const doc = parser.parseFromString(htmlTexto, "text/html");

      const novoMapa = { ...mapaImagensPagItem };

      const imgPrincipal = doc.querySelector("#mainProductImage, .main-image-box img, .product-gallery img");
      const tituloPrincipal = doc.querySelector(".product-title, h1")?.textContent;
      if (imgPrincipal) {
        const srcResolvido = resolverCaminhoImagem(imgPrincipal.getAttribute("src"));
        if (srcResolvido) {
          novoMapa["principal"] = srcResolvido;
          novoMapa["anel-ouro"] = srcResolvido;
          if (tituloPrincipal) {
            novoMapa[normalizarTexto(tituloPrincipal)] = srcResolvido;
          }
        }
      }

      doc.querySelectorAll(".product-card, article").forEach((card) => {
        const tituloCard = card.querySelector("h3, h2")?.textContent;
        const imgCard = card.querySelector("img");
        if (tituloCard && imgCard) {
          const srcCard = resolverCaminhoImagem(imgCard.getAttribute("src"));
          if (srcCard) {
            novoMapa[normalizarTexto(tituloCard)] = srcCard;
          }
        }
      });

      mapaImagensPagItem = novoMapa;
      try {
        localStorage.setItem(chaveImagensCache, JSON.stringify(mapaImagensPagItem));
      } catch {}

      let houveAlteracao = false;
      itensCarrinho = itensCarrinho.map((item) => {
        const imagemAtualizada = obterImagemProduto(item.id, item.nome);
        if (imagemAtualizada && item.imagem !== imagemAtualizada) {
          houveAlteracao = true;
          return { ...item, imagem: imagemAtualizada };
        }
        return item;
      });

      if (houveAlteracao) {
        renderizarItens();
      }
    } catch {}
  };

  const salvarSessao = () => {
    try {
      const formatoSessao = itensCarrinho.map((item) => ({
        id: item.id,
        name: item.nome,
        size: item.aro,
        price: item.preco,
        quantity: item.quantidade,
        image: item.imagem
      }));
      localStorage.setItem(chaveSessao, JSON.stringify(formatoSessao));
    } catch {}
  };

  const formatarMoeda = (valor) =>
    valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  const escreverQuantidadeExtenso = (qtd) => {
    const mapa = ["Nenhuma escolha", "Uma escolha", "Duas escolhas", "Três escolhas", "Quatro escolhas", "Cinco escolhas"];
    return mapa[qtd] || `${qtd} escolhas`;
  };

  const sincronizarContadorTopo = () => {
    const totalUnidades = itensCarrinho.reduce((soma, item) => soma + item.quantidade, 0);
    document.querySelectorAll(".contador-carrinho, .cart-count").forEach((el) => {
      el.textContent = String(totalUnidades);
    });
  };

  const atualizarResumo = () => {
    const totalUnidades = itensCarrinho.reduce((soma, item) => soma + item.quantidade, 0);
    const subtotal = itensCarrinho.reduce((soma, item) => soma + item.preco * item.quantidade, 0);

    if (subtituloTopo) {
      subtituloTopo.textContent =
        totalUnidades > 0
          ? `${escreverQuantidadeExtenso(totalUnidades)} para deixar seus dias mais especiais.`
          : "Sua sacola está vazia no momento.";
    }

    if (bannerAviso) {
      const temSobMedida = itensCarrinho.some((item) => item.sobMedida);
      bannerAviso.style.display = temSobMedida ? "block" : "none";
    }

    if (linhaSubtotal) {
      const textoItens = linhaSubtotal.querySelector("span");
      const valorTexto = linhaSubtotal.querySelector("strong");
      if (textoItens) {
        textoItens.textContent = `Subtotal · ${totalUnidades} ${totalUnidades === 1 ? "item" : "itens"}`;
      }
      if (valorTexto) {
        valorTexto.textContent = formatarMoeda(subtotal);
      }
    }

    const freteAplicado = totalUnidades === 0 ? 0 : valorFrete;

    if (linhaFrete) {
      const valorFreteTexto = linhaFrete.querySelector("strong");
      if (valorFreteTexto) {
        if (totalUnidades === 0) {
          valorFreteTexto.textContent = "R$ 0,00";
        } else if (!cepCalculado) {
          valorFreteTexto.textContent = "A calcular";
        } else {
          valorFreteTexto.textContent = freteAplicado === 0 ? "Grátis" : formatarMoeda(freteAplicado);
        }
      }
    }

    let desconto = 0;
    if (cupomAtivo && subtotal > 0) {
      desconto = cupomAtivo.tipo === "percentual" ? subtotal * cupomAtivo.valor : cupomAtivo.valor;
      desconto = Math.min(desconto, subtotal);
    }

    if (statusCupom) {
      if (cupomAtivo && subtotal > 0) {
        statusCupom.textContent = `${cupomAtivo.descricao} (-${formatarMoeda(desconto)})`;
        statusCupom.style.color = "#2a593c";
      } else {
        statusCupom.textContent = "Sem cupom aplicado.";
        statusCupom.style.color = "#8c8794";
      }
    }

    const freteNoTotal = totalUnidades > 0 && cepCalculado ? freteAplicado : 0;
    const totalFinal = Math.max(0, subtotal - desconto + freteNoTotal);

    if (resumoTotal) {
      resumoTotal.textContent = formatarMoeda(totalFinal);
    }

    if (botaoFinalizar) {
      botaoFinalizar.disabled = totalUnidades === 0;
      botaoFinalizar.style.opacity = totalUnidades === 0 ? "0.5" : "1";
    }

    sincronizarContadorTopo();
    salvarSessao();
  };

  const renderizarItens = () => {
    if (!gradeItens) return;

    if (itensCarrinho.length === 0) {
      gradeItens.style.gridTemplateColumns = "1fr";
      gradeItens.innerHTML = `
        <div class="item-card" style="text-align: center; padding: 48px 24px;">
          <h2 style="font-family: 'Cormorant Garamond', serif; font-size: 26px; font-weight: 400; margin-bottom: 8px;">Sua sacola está vazia</h2>
          <p style="font-size: 12.5px; color: #6b6670; margin-bottom: 20px;">Adicione joias na página do produto ou carregue os itens de demonstração para testar.</p>
          <div style="display: flex; justify-content: center; gap: 12px; flex-wrap: wrap;">
            <a href="../pagItem/pagItem.html" class="btn-finalizar" style="width: auto; padding: 12px 24px; margin: 0;">Explorar joias</a>
            <button type="button" id="botaoRestaurarTeste" style="background: #dfd6e6; border: none; padding: 12px 20px; font-size: 12.5px; cursor: pointer;">Carregar itens de teste</button>
          </div>
        </div>
      `;

      document.getElementById("botaoRestaurarTeste")?.addEventListener("click", () => {
        itensCarrinho = [
          {
            id: "anel-ouro",
            nome: "Anel de Ouro",
            aro: "16",
            variacao: "Ouro 18k · Aro 16",
            preco: 299.9,
            status: "Produção: 3 a 5 dias úteis",
            sobMedida: true,
            quantidade: 1,
            imagem: obterImagemProduto("anel-ouro", "Anel de Ouro")
          },
          {
            id: "anel-flor",
            nome: "Anel Flor",
            aro: "16",
            variacao: "Aro 16",
            preco: 189.9,
            status: "Disponível para compra",
            sobMedida: false,
            quantidade: 1,
            imagem: obterImagemProduto("anel-flor", "Anel Flor")
          },
          {
            id: "anel-entrelaco",
            nome: "Anel Entrelaço",
            aro: "16",
            variacao: "Aro 16",
            preco: 249.9,
            status: "Disponível para compra",
            sobMedida: false,
            quantidade: 1,
            imagem: obterImagemProduto("anel-entrelaco", "Anel Entrelaço")
          }
        ];
        gradeItens.style.gridTemplateColumns = "";
        renderizarItens();
      });

      atualizarResumo();
      return;
    }

    gradeItens.style.gridTemplateColumns = "";
    gradeItens.innerHTML = itensCarrinho
      .map(
        (item, indice) => `
        <article class="item-card" data-indice="${indice}">
          <div class="item-img">
            <img src="${item.imagem}" alt="${item.nome}">
          </div>
          <div class="item-info">
            <h2>${item.nome}</h2>
            <p class="item-variacao">${item.variacao}</p>
            <strong class="item-preco">${formatarMoeda(item.preco)}</strong>
            <span class="item-status">${item.status}</span>
            <div class="item-controles">
              <div class="qtd-seletor">
                <button type="button" class="acao-diminuir" aria-label="Diminuir quantidade">-</button>
                <span>${item.quantidade}</span>
                <button type="button" class="acao-aumentar" aria-label="Aumentar quantidade">+</button>
              </div>
              <button type="button" class="btn-remover">Remover</button>
            </div>
          </div>
        </article>
      `
      )
      .join("");

    gradeItens.querySelectorAll(".item-card").forEach((card) => {
      const indice = Number(card.dataset.indice);

      card.querySelector(".acao-diminuir")?.addEventListener("click", () => {
        if (itensCarrinho[indice].quantidade > 1) {
          itensCarrinho[indice].quantidade -= 1;
        } else {
          itensCarrinho.splice(indice, 1);
        }
        renderizarItens();
      });

      card.querySelector(".acao-aumentar")?.addEventListener("click", () => {
        itensCarrinho[indice].quantidade += 1;
        renderizarItens();
      });

      card.querySelector(".btn-remover")?.addEventListener("click", () => {
        itensCarrinho.splice(indice, 1);
        renderizarItens();
      });
    });

    atualizarResumo();
  };

  if (campoCep && botaoCep) {
    campoCep.value = "";
    campoCep.setAttribute("inputmode", "numeric");
    campoCep.setAttribute("maxlength", "9");
    campoCep.setAttribute("placeholder", "00000-000");

    if (ajudaCep) {
      ajudaCep.textContent = "Informe seu CEP para calcular o frete.";
      ajudaCep.style.color = "#8c8794";
    }

    campoCep.addEventListener("keydown", (evento) => {
      const teclasPermitidas = ["Backspace", "Delete", "ArrowLeft", "ArrowRight", "Tab", "Home", "End", "Enter"];
      if (evento.ctrlKey || evento.metaKey || teclasPermitidas.includes(evento.key)) {
        return;
      }
      if (!/^\d$/.test(evento.key)) {
        evento.preventDefault();
      }
    });

    campoCep.addEventListener("input", () => {
      const apenasNumeros = campoCep.value.replace(/\D/g, "").slice(0, 8);
      campoCep.value = apenasNumeros.length > 5 ? `${apenasNumeros.slice(0, 5)}-${apenasNumeros.slice(5)}` : apenasNumeros;
    });

    botaoCep.addEventListener("click", async () => {
      const cepLimpo = campoCep.value.replace(/\D/g, "");

      if (cepLimpo.length !== 8 || /^(\d)\1{7}$/.test(cepLimpo)) {
        cepCalculado = false;
        if (ajudaCep) {
          ajudaCep.textContent = "CEP inválido. Digite 8 números válidos (ex: 89235-000).";
          ajudaCep.style.color = "#a8384b";
        }
        campoCep.style.borderColor = "#a8384b";
        atualizarResumo();
        return;
      }

      campoCep.style.borderColor = "#e2dfe8";
      botaoCep.disabled = true;
      botaoCep.textContent = "...";

      try {
        const resposta = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);
        if (!resposta.ok) throw new Error("Falha na consulta");
        const dados = await resposta.json();

        if (dados.erro) {
          cepCalculado = false;
          campoCep.style.borderColor = "#a8384b";
          if (ajudaCep) {
            ajudaCep.textContent = "CEP não encontrado. Verifique os números digitados.";
            ajudaCep.style.color = "#a8384b";
          }
          atualizarResumo();
        } else {
          const subtotalAtual = itensCarrinho.reduce((soma, item) => soma + item.preco * item.quantidade, 0);
          valorFrete = subtotalAtual >= 500 ? 0 : dados.uf === "SC" ? 12.9 : 18.9;
          cepCalculado = true;

          if (ajudaCep) {
            ajudaCep.textContent = `Entrega padrão para ${dados.localidade} - ${dados.uf}`;
            ajudaCep.style.color = "#2a593c";
          }
          atualizarResumo();
        }
      } catch {
        cepCalculado = false;
        campoCep.style.borderColor = "#a8384b";
        if (ajudaCep) {
          ajudaCep.textContent = "Não foi possível validar este CEP. Tente novamente.";
          ajudaCep.style.color = "#a8384b";
        }
        atualizarResumo();
      } finally {
        botaoCep.disabled = false;
        botaoCep.textContent = "Calcular";
      }
    });
  }

  if (campoCupom && botaoCupom) {
    botaoCupom.addEventListener("click", () => {
      const codigo = campoCupom.value.trim().toUpperCase();
      if (!codigo) {
        cupomAtivo = null;
        atualizarResumo();
        return;
      }

      if (cuponsDisponiveis[codigo]) {
        cupomAtivo = cuponsDisponiveis[codigo];
        atualizarResumo();
      } else {
        cupomAtivo = null;
        atualizarResumo();
        if (statusCupom) {
          statusCupom.textContent = "Cupom inválido. Teste: DREAM10 ou PRIMEIRACOMPRA.";
          statusCupom.style.color = "#a8384b";
        }
      }
    });
  }

  if (botaoFinalizar && etapasCheckout) {
    const painelPagamento = document.createElement("div");
    painelPagamento.style.display = "none";
    painelPagamento.style.marginTop = "16px";
    painelPagamento.style.padding = "16px";
    painelPagamento.style.backgroundColor = "#f6f4fa";
    painelPagamento.style.border = "1px solid #e2dfe8";
    painelPagamento.style.fontSize = "12px";
    painelPagamento.innerHTML = `
      <strong style="display:block; margin-bottom: 8px; color: #2d2933;">Ambiente de teste · Etapa 02</strong>
      <p style="color: #6b6670; margin-bottom: 12px;">Escolha a forma de pagamento simulada:</p>
      <div style="display:flex; gap:8px; margin-bottom: 12px;">
        <button type="button" id="pagarPixTeste" style="flex:1; padding:10px; background:#604661; color:#fff; border:none; cursor:pointer;">Pix (Aprovação imediata)</button>
        <button type="button" id="pagarCartaoTeste" style="flex:1; padding:10px; background:#fff; color:#2d2933; border:1px solid #e2dfe8; cursor:pointer;">Cartão de Crédito</button>
      </div>
      <p id="mensagemCheckoutTeste" style="color:#2a593c; font-weight:500;"></p>
    `;
    botaoFinalizar.after(painelPagamento);

    botaoFinalizar.addEventListener("click", () => {
      if (itensCarrinho.length === 0) return;

      const etapas = etapasCheckout.querySelectorAll("span:not(.etapa-linha)");
      if (etapaAtual === 1) {
        etapaAtual = 2;
        if (etapas[0]) etapas[0].className = "etapa-inativa";
        if (etapas[1]) etapas[1].className = "etapa-ativa";
        botaoFinalizar.textContent = "← Voltar para o carrinho";
        painelPagamento.style.display = "block";
      } else {
        etapaAtual = 1;
        if (etapas[0]) etapas[0].className = "etapa-ativa";
        if (etapas[1]) etapas[1].className = "etapa-inativa";
        botaoFinalizar.textContent = "Continuar para a compra →";
        painelPagamento.style.display = "none";
      }
    });

    painelPagamento.querySelector("#pagarPixTeste")?.addEventListener("click", () => {
      const msg = painelPagamento.querySelector("#mensagemCheckoutTeste");
      if (msg) msg.textContent = "Pedido simulado via Pix confirmado com sucesso!";
    });

    painelPagamento.querySelector("#pagarCartaoTeste")?.addEventListener("click", () => {
      const msg = painelPagamento.querySelector("#mensagemCheckoutTeste");
      if (msg) msg.textContent = "Pedido simulado no Cartão de Crédito autorizado!";
    });
  }

  window.addEventListener("storage", (evento) => {
    if (evento.key === chaveSessao) {
      itensCarrinho = lerSessao();
      renderizarItens();
    }
  });

  renderizarItens();
  sincronizarImagensComPagItem();
});

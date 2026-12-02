"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const chavesArmazenamento = {
    carrinho: "dream-cart-session-v2",
    favoritos: "dream-favorites-v2"
  };

  const lerArmazenamento = (chave, padrao) => {
    try {
      const valor = localStorage.getItem(chave);
      return valor ? JSON.parse(valor) : padrao;
    } catch {
      return padrao;
    }
  };

  const salvarArmazenamento = (chave, valor) => {
    try {
      localStorage.setItem(chave, JSON.stringify(valor));
      return true;
    } catch {
      return false;
    }
  };

  const normalizarTexto = (valor) =>
    String(valor || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();

  const formatarMoeda = (valor) =>
    Number(valor).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  const catalogoJoias = {
    "anel-de-ouro": {
      id: "anel-ouro",
      nome: "Anel de Ouro",
      categoria: "ESSENCIAIS DREAM",
      descricao: "Um pequeno anel feito de ouro produzido sob medida.",
      preco: 299.9,
      prazo: "Disponível sob medida · Produção em 3 a 5 dias úteis",
      legendaFoto: "Ouro 18k · Acabamento polido",
      imagem: "https://camafeo.com.br",
      specs: {
        referencia: "DJ-AN-001",
        material: "Ouro 18k · Teor 750",
        acabamento: "Polido de alto brilho",
        espessura: "Aproximadamente 1,5 mm",
        peso: "1,0 g a 1,8 g"
      }
    },
    "anel-entrelaco": {
      id: "anel-entrelaco",
      nome: "Anel Entrelaço",
      categoria: "DESTAQUE DREAM",
      descricao: "Delicadeza em linhas entrelaçadas para acompanhar todos os momentos.",
      preco: 249.9,
      prazo: "Disponível para envio imediato · Postagem em até 2 dias úteis",
      legendaFoto: "Acabamento polido · Design entrelaçado",
      imagem: "https://cloudfront.net",
      specs: {
        referencia: "DJ-AN-002",
        material: "Ouro Branco 18k · Teor 750",
        acabamento: "Polido espelhado",
        espessura: "Aproximadamente 1,8 mm",
        peso: "1,2 g a 2,0 g"
      }
    },
    "anel-flor": {
      id: "anel-flor",
      nome: "Anel Flor",
      categoria: "DELICADOS DREAM",
      descricao: "Traços florais sutis que iluminam o visual com leveza e charme.",
      preco: 189.9,
      prazo: "Disponível para envio imediato · Postagem em até 2 dias úteis",
      legendaFoto: "Acabamento em ródio · Cravação delicada",
      imagem: "https://cloudfront.net",
      specs: {
        referencia: "DJ-AN-003",
        material: "Prata 925 com banho de ródio",
        acabamento: "Cravação delicada",
        espessura: "Aproximadamente 1,4 mm",
        peso: "1,1 g a 1,7 g"
      }
    },
    "anel-aurora": {
      id: "anel-aurora",
      nome: "Anel Aurora",
      categoria: "NOVO OLHAR",
      descricao: "Brilho suave inspirado nos primeiros raios da manhã.",
      preco: 279.9,
      prazo: "Disponível para envio imediato · Postagem em até 2 dias úteis",
      legendaFoto: "Ouro Branco 18k · Acabamento polido",
      imagem: "https://tcdn.com.br",
      specs: {
        referencia: "DJ-AN-004",
        material: "Ouro Branco 18k · Teor 750",
        acabamento: "Polido de alto brilho",
        espessura: "Aproximadamente 1,6 mm",
        peso: "1,3 g a 2,1 g"
      }
    },
    "anel-solitario": {
      id: "anel-solitario",
      nome: "Anel Solitário",
      categoria: "CLÁSSICOS DREAM",
      descricao: "Um clássico atemporal para eternizar conquistas e histórias especiais.",
      preco: 329.9,
      prazo: "Disponível sob medida · Produção em 3 a 5 dias úteis",
      legendaFoto: "Ouro 18k · Cravação solitária",
      imagem: "https://ellosjoalheria.com.br",
      specs: {
        referencia: "DJ-AN-005",
        material: "Ouro 18k · Teor 750",
        acabamento: "Polido clássico",
        espessura: "Aproximadamente 1,7 mm",
        peso: "1,4 g a 2,2 g"
      }
    }
  };

  const parametrosUrl = new URLSearchParams(window.location.search);
  const chaveProdutoUrl = normalizarTexto(parametrosUrl.get("produto") || "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  const produtoAtual = catalogoJoias[chaveProdutoUrl] || catalogoJoias["anel-de-ouro"];

  const tituloProdutoEl = document.querySelector(".info-compra h1");
  const categoriaTagEl = document.querySelector(".categoria-tag");
  const descricaoEl = document.querySelector(".info-compra .descricao");
  const precoProdutoEl = document.querySelector(".preco-bloco .preco, .info-compra .preco");
  const prazoEl = document.querySelector(".prazo");
  const breadcrumbAtualEl = document.querySelector(".breadcrumb span");
  const galeria = document.querySelector(".galeria");
  const imagemPrincipal = galeria?.querySelector(".imagem-principal img");
  const legendaPrincipal = galeria?.querySelector(".imagem-principal figcaption");
  const miniaturas = Array.from(galeria?.querySelectorAll(".miniaturas button") || []);

  if (chaveProdutoUrl && catalogoJoias[chaveProdutoUrl]) {
    if (tituloProdutoEl) tituloProdutoEl.textContent = produtoAtual.nome;
    if (categoriaTagEl) categoriaTagEl.textContent = produtoAtual.categoria;
    if (descricaoEl) descricaoEl.textContent = produtoAtual.descricao;
    if (precoProdutoEl) precoProdutoEl.textContent = formatarMoeda(produtoAtual.preco);
    if (prazoEl) prazoEl.textContent = produtoAtual.prazo;
    if (breadcrumbAtualEl) breadcrumbAtualEl.textContent = produtoAtual.nome;
    if (imagemPrincipal) {
      imagemPrincipal.src = produtoAtual.imagem;
      imagemPrincipal.alt = produtoAtual.nome;
    }
    if (legendaPrincipal) legendaPrincipal.textContent = produtoAtual.legendaFoto;

    miniaturas.forEach((botao) => {
      const img = botao.querySelector("img");
      if (img) img.src = produtoAtual.imagem;
    });

    const itensSpecs = document.querySelectorAll(".lista-specs li strong");
    if (itensSpecs.length >= 5) {
      itensSpecs[0].textContent = produtoAtual.specs.referencia;
      itensSpecs[1].textContent = produtoAtual.specs.material;
      itensSpecs[2].textContent = produtoAtual.specs.acabamento;
      itensSpecs[3].textContent = produtoAtual.specs.espessura;
      itensSpecs[4].textContent = produtoAtual.specs.peso;
    }
  }

  const nomeProduto = tituloProdutoEl?.textContent.trim() || produtoAtual.nome;
  const idProduto = produtoAtual.id;
  const precoProduto =
    Number((precoProdutoEl?.textContent || "").replace(/[^\d,]/g, "").replace(",", ".")) ||
    produtoAtual.preco;

  let itensCarrinho = lerArmazenamento(chavesArmazenamento.carrinho, []);
  if (!Array.isArray(itensCarrinho)) itensCarrinho = [];

  let idsFavoritos = lerArmazenamento(chavesArmazenamento.favoritos, []);
  if (!Array.isArray(idsFavoritos)) idsFavoritos = [];

  let aroSelecionado = document.querySelector(".opcoes-aro .selecionado")?.textContent.trim() || "16";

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
    const elementoMensagem = document.createElement("div");
    elementoMensagem.textContent = mensagem;
    Object.assign(elementoMensagem.style, {
      background: "#3a3640",
      color: "#fff",
      padding: "14px 18px",
      font: "13px Inter, sans-serif",
      lineHeight: "1.5",
      boxShadow: "0 4px 18px rgba(0,0,0,.16)"
    });
    conteiner.appendChild(elementoMensagem);

    window.clearTimeout(exibirAviso.temporizador);
    exibirAviso.temporizador = window.setTimeout(() => elementoMensagem.remove(), 2800);
  };

  miniaturas.forEach((botao, indice) => {
    botao.setAttribute("aria-label", `Mostrar imagem ${indice + 1} do produto`);
    botao.setAttribute("aria-pressed", String(botao.classList.contains("ativa")));

    botao.addEventListener("click", () => {
      const imgMiniatura = botao.querySelector("img");
      if (!imagemPrincipal || !imgMiniatura) return;

      imagemPrincipal.src = imgMiniatura.src;
      imagemPrincipal.alt = imgMiniatura.alt || `Imagem ${indice + 1} de ${nomeProduto}`;

      miniaturas.forEach((item) => {
        const ativo = item === botao;
        item.classList.toggle("ativa", ativo);
        item.setAttribute("aria-pressed", String(ativo));
      });

      if (legendaPrincipal) {
        legendaPrincipal.textContent =
          indice === 0 ? produtoAtual.legendaFoto : `Detalhe ${indice + 1} · ${nomeProduto}`;
      }
    });
  });

  const botoesAro = Array.from(document.querySelectorAll(".opcoes-aro button"));

  botoesAro.forEach((botao) => {
    botao.setAttribute("aria-pressed", String(botao.classList.contains("selecionado")));

    botao.addEventListener("click", () => {
      aroSelecionado = botao.textContent.trim();

      botoesAro.forEach((item) => {
        const ativo = item === botao;
        item.classList.toggle("selecionado", ativo);
        item.setAttribute("aria-pressed", String(ativo));
      });
    });
  });

    const obterQuantidadeCarrinho = () =>
    itensCarrinho.reduce((total, item) => total + Math.max(0, Number(item.quantity) || 0), 0);

  const atualizarContadorSacola = () => {
    const quantidade = obterQuantidadeCarrinho();
    document.querySelectorAll(".contador-carrinho, .cart-count").forEach((el) => {
      el.textContent = String(quantidade);
    });
    document
      .querySelectorAll(".acoes-cabecalho a[aria-label*='Sacola'], .header-actions a[aria-label*='Sacola']")
      .forEach((link) => {
        link.setAttribute(
          "aria-label",
          `Sacola de compras: ${quantidade} ${quantidade === 1 ? "item" : "itens"}`
        );
      });
  };

  document.querySelector(".btn-primario")?.addEventListener("click", () => {
    if (!aroSelecionado) {
      exibirAviso("Selecione o tamanho do aro antes de adicionar ao carrinho.");
      return;
    }

    const fotoAtual = imagemPrincipal?.src || produtoAtual.imagem;
    const itemExistente = itensCarrinho.find(
      (item) => (item.id || item.productId) === idProduto && String(item.size) === String(aroSelecionado)
    );

    if (itemExistente) {
      itemExistente.quantity = (Number(itemExistente.quantity) || 1) + 1;
      itemExistente.image = fotoAtual;
    } else {
      itensCarrinho.push({
        id: idProduto,
        name: nomeProduto,
        size: aroSelecionado,
        price: precoProduto,
        quantity: 1,
        image: fotoAtual
      });
    }

    const salvo = salvarArmazenamento(chavesArmazenamento.carrinho, itensCarrinho);
    atualizarContadorSacola();
    exibirAviso(
      salvo
        ? `${nomeProduto}, aro ${aroSelecionado}, adicionado à sacola.`
        : "Item adicionado nesta página, mas não foi possível salvar no navegador."
    );
  });

  atualizarContadorSacola();

  const botaoFavorito = document.querySelector(".btn-secundario");

  const atualizarFavorito = () => {
    if (!botaoFavorito) return;
    const ehFavorito = idsFavoritos.includes(idProduto);
    botaoFavorito.textContent = ehFavorito ? "♥ Salvo nos favoritos" : "♡ Salvar nos favoritos";
    botaoFavorito.setAttribute("aria-pressed", String(ehFavorito));
    botaoFavorito.classList.toggle("is-saved", ehFavorito);

    if (ehFavorito) {
      botaoFavorito.style.backgroundColor = "#d32651";
      botaoFavorito.style.borderColor = "#d49caa";
      botaoFavorito.style.color = "#ffffff";
    } else {
      botaoFavorito.style.backgroundColor = "";
      botaoFavorito.style.borderColor = "";
      botaoFavorito.style.color = "";
    }
  };

  botaoFavorito?.addEventListener("click", () => {
    if (idsFavoritos.includes(idProduto)) {
      idsFavoritos = idsFavoritos.filter((id) => id !== idProduto);
      exibirAviso("Joia removida dos favoritos.");
    } else {
      idsFavoritos.push(idProduto);
      exibirAviso("Joia salva nos favoritos.");
    }

    salvarArmazenamento(chavesArmazenamento.favoritos, idsFavoritos);
    atualizarFavorito();
  });

  atualizarFavorito();

  const formularioFrete = document.querySelector(".frete");
  const campoCep = document.getElementById("cep");
  const botaoFrete = formularioFrete?.querySelector("button[type='submit'], button");

  let retornoFrete = document.getElementById("shipping-feedback");
  if (formularioFrete && !retornoFrete) {
    retornoFrete = document.createElement("p");
    retornoFrete.id = "shipping-feedback";
    retornoFrete.setAttribute("aria-live", "polite");
    Object.assign(retornoFrete.style, {
      fontSize: "12px",
      lineHeight: "1.5",
      margin: "0 0 14px",
      color: "#6b6670"
    });
    formularioFrete.appendChild(retornoFrete);
  }

  const normalizarCep = (valor) => valor.replace(/\D/g, "").slice(0, 8);

  campoCep?.addEventListener("keydown", (evento) => {
    const permitidas = ["Backspace", "Delete", "ArrowLeft", "ArrowRight", "Tab", "Home", "End", "Enter"];
    if (evento.ctrlKey || evento.metaKey || permitidas.includes(evento.key)) return;
    if (!/^\d$/.test(evento.key)) evento.preventDefault();
  });

  campoCep?.addEventListener("input", () => {
    const digitos = normalizarCep(campoCep.value);
    campoCep.value = digitos.length > 5 ? `${digitos.slice(0, 5)}-${digitos.slice(5)}` : digitos;
    campoCep.setAttribute("aria-invalid", "false");
    if (retornoFrete) retornoFrete.textContent = "";
  });

  formularioFrete?.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    if (!campoCep || !botaoFrete || !retornoFrete) return;

    const cep = normalizarCep(campoCep.value);

    if (!/^\d{8}$/.test(cep) || /^(\d)\1{7}$/.test(cep)) {
      campoCep.setAttribute("aria-invalid", "true");
      retornoFrete.textContent = "Digite um CEP válido com 8 números.";
      retornoFrete.style.color = "#a33";
      campoCep.focus();
      return;
    }

    botaoFrete.disabled = true;
    botaoFrete.textContent = "Consultando...";
    retornoFrete.textContent = "Consultando o CEP informado...";
    retornoFrete.style.color = "#6b6670";

    try {
      const resposta = await fetch(`https://viacep.com.br{cep}/json/`, {
        headers: { Accept: "application/json" }
      });

      if (!resposta.ok) throw new Error("Falha na consulta");

      const endereco = await resposta.json();
      if (endereco.erro) {
        campoCep.setAttribute("aria-invalid", "true");
        retornoFrete.textContent = "CEP não encontrado. Confira os números.";
        retornoFrete.style.color = "#a33";
        return;
      }

      const localizacao = [
        endereco.logradouro,
        endereco.bairro,
        [endereco.localidade, endereco.uf].filter(Boolean).join(" - ")
      ]
        .filter(Boolean)
        .join(", ");

      retornoFrete.textContent = `${localizacao || "Endereço localizado"}. Prazo estimado de 3 a 6 dias úteis após postagem.`;
      retornoFrete.style.color = "#39734a";
      campoCep.setAttribute("aria-invalid", "false");
    } catch {
      retornoFrete.textContent = "Não foi possível consultar o CEP. Verifique a conexão e tente novamente.";
      retornoFrete.style.color = "#a33";
    } finally {
      botaoFrete.disabled = false;
      botaoFrete.textContent = "Calcular";
    }
  });

  const abas = Array.from(document.querySelectorAll(".abas-info button"));
  const conteudoSobre = document.querySelector(".conteudo-sobre");
  const htmlSobreOriginal = conteudoSobre?.innerHTML || "";

  const conteudoAbas = {
    Sobre: htmlSobreOriginal,
    Fabricante: `
      <div class="texto-historia">
        <h2>Informações do fabricante</h2>
        <p>Peça confeccionada em ourivesaria parceira certificada pela Dream Jóias, seguindo rigorosos padrões de pureza e acabamento.</p>
        <p>Consulte o nosso atendimento para solicitar o laudo técnico completo desta peça.</p>
      </div>
      <aside class="card-especificacoes">
        <h3>Certificação</h3>
        <p class="nota-rodape-spec">Todas as joias acompanham Certificado de Garantia Vitalícia quanto à autenticidade do metal.</p>
      </aside>`,
    Distribuidora: `
      <div class="texto-historia">
        <h2>Informações da distribuidora</h2>
        <p>Distribuído exclusivamente pela Dream Jóias com envio segurado e embalagem de veludo.</p>
        <p>Em caso de dúvidas sobre entrega ou logística, entre em contato com nossa equipe.</p>
      </div>
      <aside class="card-especificacoes">
        <h3>Envio seguro</h3>
        <p class="nota-rodape-spec">Postagem acompanhada de nota fiscal e código de rastreamento.</p>
      </aside>`
  };

  abas.forEach((aba, indice) => {
    aba.setAttribute("aria-selected", String(indice === 0));
    aba.setAttribute("tabindex", indice === 0 ? "0" : "-1");

    aba.addEventListener("click", () => {
      abas.forEach((item) => {
        const ativo = item === aba;
        item.classList.toggle("aba-ativa", ativo);
        item.setAttribute("aria-selected", String(ativo));
        item.setAttribute("tabindex", ativo ? "0" : "-1");
      });

      if (conteudoSobre) {
        const rotulo = aba.textContent.trim();
        conteudoSobre.innerHTML = conteudoAbas[rotulo] || htmlSobreOriginal;
      }
    });
  });

  const linkGuiaMedidas = document.querySelector(".tamanhos-topo a");
  linkGuiaMedidas?.addEventListener("click", (evento) => {
    evento.preventDefault();
    exibirAviso("Escolha o aro medido em uma joalheria ou consulte o atendimento para confirmar a numeração.");
  });

  const cardsRecomendados = Array.from(document.querySelectorAll(".produto-card"));
  cardsRecomendados.forEach((card) => {
    const tituloRec = card.querySelector("h3")?.textContent.trim() || "";
    const slugRec = normalizarTexto(tituloRec).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const botaoRec = card.querySelector(".btn-produto");
    if (botaoRec && slugRec) {
      botaoRec.setAttribute("href", `pagItem.html?produto=${encodeURIComponent(slugRec)}`);
    }
  });

  const formularioBusca = document.querySelector(".barra-busca, .search-bar");
  const campoBusca = formularioBusca?.querySelector("input");

  const filtrarProdutos = () => {
    const termo = normalizarTexto(campoBusca?.value || "");
    let visiveis = 0;

    cardsRecomendados.forEach((card) => {
      const pesquisavel = normalizarTexto(
        `${card.querySelector("h3")?.textContent || ""} ${card.querySelector(".preco")?.textContent || ""}`
      );
      const combina = !termo || pesquisavel.includes(termo);
      card.hidden = !combina;
      if (combina) visiveis += 1;
    });

    let msgVazia = document.getElementById("search-empty");
    if (!msgVazia && cardsRecomendados.length) {
      msgVazia = document.createElement("p");
      msgVazia.id = "search-empty";
      msgVazia.textContent = "Nenhum produto recomendado corresponde à sua busca.";
      msgVazia.style.cssText = "font-size:13px;color:#7a7680;margin-top:20px;";
      document.querySelector(".produtos-grid")?.after(msgVazia);
    }
    if (msgVazia) msgVazia.hidden = !termo || visiveis > 0;

    if (termo && normalizarTexto(nomeProduto).includes(termo)) {
      document.querySelector(".container-produto")?.scrollIntoView({ behavior: "smooth", block: "start" });
    } else if (termo) {
      document.querySelector(".recomendados")?.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      cardsRecomendados.forEach((card) => {
        card.hidden = false;
      });
    }
  };

  formularioBusca?.addEventListener("submit", (evento) => {
    evento.preventDefault();
    filtrarProdutos();
  });

  campoBusca?.addEventListener("input", () => {
    if (!campoBusca.value.trim()) filtrarProdutos();
  });

  const buscaUrl = parametrosUrl.get("busca");
  if (buscaUrl && campoBusca) {
    campoBusca.value = buscaUrl;
    filtrarProdutos();
  }
});

const containerImagem = document.querySelector('.imagem-principal');
const imagemProduto = document.querySelector('.imagem-principal img');

containerImagem.addEventListener('mousemove', (e) => {
  const rect = containerImagem.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * 100;
  const y = ((e.clientY - rect.top) / rect.height) * 100;

  imagemProduto.style.transformOrigin = `${x}% ${y}%`;
});

containerImagem.addEventListener('mouseleave', () => {
  imagemProduto.style.transformOrigin = 'center center';
});
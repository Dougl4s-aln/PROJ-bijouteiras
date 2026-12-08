if (!window.PRODUTOS) {
  document.querySelectorAll('.carrossel-trilho, #grade').forEach(function (area) {
    area.innerHTML = '<p style="padding:24px;color:#a33;font-size:13px">Não foi possível carregar os produtos. ' +
      'Confira se o arquivo <strong>scripts/produtos.js</strong> existe (mesma pasta do navegacao.js) e abra o F12 > Console.</p>';
  });
  throw new Error('scripts/produtos.js não foi carregado (window.PRODUTOS não existe).');
}



const CATALOGO = '../pagCatalogo/catalogo.html';
const PAGINA_PRODUTO = '../pagItem/pagItem.html';
const LIMITE_POR_FILA = 12;


if (!window.PRODUTOS) {
  console.error('produtos.js não foi carregado. Confira se existe o arquivo scripts/produtos.js (ao lado de navegacao.js).');
  document.querySelectorAll('.carrossel-trilho').forEach(function (t) {
    t.innerHTML = '<p style="font-size:13px;color:#b4475a;padding:24px 0;">Não foi possível carregar os produtos. ' +
      'Confira se o arquivo <strong>produtos.js</strong> está na pasta <strong>scripts</strong>, ao lado de navegacao.js.</p>';
  });
  throw new Error('window.PRODUTOS indefinido');
}


function urlCatalogo(categoria) {
  return categoria === 'todos' ? CATALOGO : CATALOGO + '?categoria=' + categoria;
}


function misturarCategorias(lista) {
  const grupos = {};
  lista.forEach(function (p) { (grupos[p.categoria] = grupos[p.categoria] || []).push(p); });
  const nomes = Object.keys(grupos);
  const resultado = [];
  let rodada = 0;
  while (resultado.length < LIMITE_POR_FILA && nomes.some(function (n) { return grupos[n][rodada]; })) {
    nomes.forEach(function (n) {
      if (grupos[n][rodada] && resultado.length < LIMITE_POR_FILA) resultado.push(grupos[n][rodada]);
    });
    rodada++;
  }
  return resultado;
}

function produtosDaCategoria(categoria) {
  if (categoria === 'todos') return misturarCategorias(window.PRODUTOS);
  return window.PRODUTOS.filter(function (p) { return p.categoria === categoria; }).slice(0, LIMITE_POR_FILA);
}


function cartao(p) {
  const preco = 'R$ ' + p.preco.toFixed(2).replace('.', ',');
  return '<article class="produto-card">' +
    '<div class="produto-img" data-nome="' + p.nome + '">' +
      '<span class="selo">' + p.selo + '</span>' +
       '<button type="button" class="favorito" aria-label="Favoritar" aria-pressed="false">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true">' +
          '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>' +
      '</svg>' +
      '</button>' +
      '<img src="' + p.img + '" alt="' + p.nome + '" referrerpolicy="no-referrer" onerror="this.parentElement.classList.add(\'sem-foto\')">' +
    '</div>' +
    '<h3>' + p.nome + '</h3>' +
    '<p class="descricao">' + p.desc + '</p>' +
    '<p class="preco">' + preco + '</p>' +
    
    '<a href="' + PAGINA_PRODUTO + '?produto=' + p.slug + '" class="card-link" aria-label="Ver ' + p.nome + '"></a>' +
    '<button type="button" class="btn-produto btn-sacola" data-slug="' + p.slug + '">Adicionar à sacola</button>' +
  '</article>';
}


function criarCarrossel(raiz) {
  const trilho = raiz.querySelector('.carrossel-trilho');
  const setaProx = raiz.querySelector('.carrossel-seta-prox');
  const setaAnt = raiz.querySelector('.carrossel-seta-ant');
  const bolinhas = raiz.querySelector('.carrossel-bolinhas');
  const contador = raiz.querySelector('.carrossel-contador');
  let urlFim = CATALOGO;
  let totalCards = 0;

  function passo() {                      
    return trilho.clientWidth + 24;
  }
  function noFim() {
    return trilho.scrollLeft + trilho.clientWidth >= trilho.scrollWidth - 4;
  }
  function totalPaginas() {
    const card = trilho.querySelector('.produto-card');
    if (!card) return 1;
    const porPagina = Math.max(1, Math.round((trilho.clientWidth + 24) / (card.offsetWidth + 24)));
    return Math.max(1, Math.ceil(totalCards / porPagina));
  }

  function atualizar() {
    const card = trilho.querySelector('.produto-card');
    if (card) raiz.style.setProperty('--larg-card', card.offsetWidth + 'px');

    const paginas = totalPaginas();
    const fim = noFim();
    const atual = fim ? paginas - 1 : Math.min(paginas - 1, Math.round(trilho.scrollLeft / passo()));

    raiz.classList.toggle('no-fim', fim);
    setaAnt.hidden = trilho.scrollLeft < 4;
    setaProx.setAttribute('aria-label', fim ? 'Ver todos no catálogo' : 'Ver próximos');
    contador.textContent = (atual + 1) + ' / ' + paginas;

    bolinhas.innerHTML = '';
    for (let i = 0; i < paginas; i++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'carrossel-bolinha' + (i === atual ? ' ativa' : '');
      b.setAttribute('aria-label', 'Ir para a página ' + (i + 1));
      b.addEventListener('click', function () {
        trilho.scrollTo({ left: i * passo(), behavior: 'smooth' });
      });
      bolinhas.appendChild(b);
    }
  }

 
  setaProx.addEventListener('click', function () {
    if (noFim()) { window.location.href = urlFim; return; }
    trilho.scrollBy({ left: passo(), behavior: 'smooth' });
  });
  setaAnt.addEventListener('click', function () {
    trilho.scrollBy({ left: -passo(), behavior: 'smooth' });
  });

  let espera = null;
  trilho.addEventListener('scroll', function () {
    if (espera) return;
    espera = window.requestAnimationFrame(function () { espera = null; atualizar(); });
  });
  window.addEventListener('resize', atualizar);

  
  trilho.addEventListener('click', function (e) {
    const coracao = e.target.closest('.favorito');
    if (!coracao) return;
  
    const ativo = coracao.classList.toggle('ativo');
    coracao.setAttribute('aria-pressed', String(ativo));
  });

  return function mostrar(lista, novaUrlFim) {
    urlFim = novaUrlFim;
    totalCards = lista.length;
    trilho.innerHTML = lista.map(cartao).join('');
    trilho.scrollLeft = 0;
    atualizar();
  };
}


const carrosselProdutos = criarCarrossel(document.getElementById('carrosselProdutos'));
const linkExplorar = document.getElementById('linkExplorar');

document.querySelectorAll('.filtro').forEach(function (botao) {
  botao.addEventListener('click', function () {
    const categoria = botao.dataset.categoria;
    document.querySelectorAll('.filtro').forEach(function (b) { b.classList.remove('ativo'); });
    botao.classList.add('ativo');
    carrosselProdutos(produtosDaCategoria(categoria), urlCatalogo(categoria));
    linkExplorar.href = urlCatalogo(categoria);
  });
});
carrosselProdutos(produtosDaCategoria('todos'), urlCatalogo('todos'));


const carrosselDetalhes = criarCarrossel(document.getElementById('carrosselDetalhes'));
const destaques = ['anel-aurora', 'anel-solitario', 'anel-flor', 'anel-entrelaco',
                   'brinco-perola', 'colar-riviera', 'bracelete-cristal', 'alianca-diamantada'];
carrosselDetalhes(
  destaques.map(function (slug) {
    return window.PRODUTOS.find(function (p) { return p.slug === slug; });
  }).filter(Boolean),
  urlCatalogo('todos')
);
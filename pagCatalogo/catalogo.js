if (!window.PRODUTOS) {
  document.querySelectorAll('.carrossel-trilho, #grade').forEach(function (area) {
    area.innerHTML = '<p style="padding:24px;color:#a33;font-size:13px">Não foi possível carregar os produtos. ' +
      'Confira se o arquivo <strong>scripts/produtos.js</strong> existe (mesma pasta do navegacao.js) e abra o F12 > Console.</p>';
  });
  throw new Error('scripts/produtos.js não foi carregado (window.PRODUTOS não existe).');
}


const produtos = window.PRODUTOS;

const textos = {
  todos:      ['Todas as joias', 'Peças delicadas para o dia a dia.'],
  aneis:      ['Anéis para cada história', 'Do sim mais esperado ao carinho de todos os dias. Encontre o anel que conta a sua história.'],
  brincos:    ['Brincos para cada momento', 'Do toque discreto ao brilho que chama atenção.'],
  colares:    ['Colares que acompanham você', 'Pontos de luz e pingentes para usar todos os dias.'],
  braceletes: ['Braceletes e pulseiras', 'Detalhes que completam o seu pulso.'],
  aliancas:   ['Alianças para celebrar', 'Para celebrar o seu sim e todos os dias depois dele.'],
  presentes:  ['Presentes', 'Carinho que se transforma em uma lembrança para sempre.']
};

const categoria = new URLSearchParams(window.location.search).get('categoria') || 'todos';
document.querySelectorAll('.menu-navegacao a').forEach(function (link) {
  const urlLink = new URL(link.href, window.location.origin);
  const catLink = urlLink.searchParams.get('categoria');
  if (catLink === categoria || (categoria === 'todos' && !catLink && link.href.includes('catalogo'))) {
    link.classList.add('ativo');
  }
});

const [titulo, subtitulo] = textos[categoria] || textos.todos;
document.getElementById('catalogoTitulo').textContent = titulo;
document.getElementById('catalogoSubtitulo').textContent = subtitulo;
document.getElementById('migalhaAtual').textContent = titulo;
document.title = titulo + ' | Dream Joias';

const grade = document.getElementById('grade');
const vazio = document.getElementById('vazio');
const contagem = document.getElementById('contagem');
const ordenar = document.getElementById('ordenar');

function marcados(nome) {
  return Array.from(document.querySelectorAll('input[name="' + nome + '"]:checked')).map(function (i) { return i.value; });
}

function cartao(p) {
  const preco = 'R$ ' + p.preco.toFixed(2).replace('.', ',');
  const semFoto = p.img ? '' : ' sem-foto';  
  return '<article class="produto-card">' +
    '<div class="produto-img' + semFoto + '" data-nome="' + p.nome + '">' +
      '<span class="selo">' + p.selo + '</span>' +
      '<button type="button" class="favorito" aria-label="Favoritar" aria-pressed="false">' +
       '<svg viewBox="0 0 24 24" aria-hidden="true">' +
          '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>' +
       '</svg>' +
    '</button>' +
      (p.img ? '<img src="' + p.img + '" alt="' + p.nome + '" referrerpolicy="no-referrer" onerror="this.parentElement.classList.add(\'sem-foto\')">' : '') +
    '</div>' +
    '<h3>' + p.nome + '</h3>' +
    '<p class="descricao">' + p.desc + '</p>' +
    '<p class="preco">' + preco + '</p>' +
    '<a href="' + '../pagItem/pagItem.html?produto=' + p.slug + '" class="card-link" aria-label="Ver ' + p.nome + '"></a>' +
    '<button type="button" class="btn-produto btn-sacola" data-slug="' + p.slug + '">Adicionar à sacola</button>' +
  '</article>';
}

function mostrar() {
  const faixas = marcados('preco');
  const materiais = marcados('material');

  let lista = produtos.filter(function (p) {
    const daCategoria = categoria === 'todos' || p.categoria === categoria;
    const nasFaixas = faixas.length === 0 || faixas.some(function (f) {
      const par = f.split('-');
      return p.preco >= Number(par[0]) && p.preco < Number(par[1]);
    });
    const nosMateriais = materiais.length === 0 || materiais.some(function (m) {
      return p.materiais.includes(m);
    });
    return daCategoria && nasFaixas && nosMateriais;
  });

  if (ordenar.value === 'menor') lista.sort(function (a, b) { return a.preco - b.preco; });
  if (ordenar.value === 'maior') lista.sort(function (a, b) { return b.preco - a.preco; });

  grade.innerHTML = lista.map(cartao).join('');
  vazio.hidden = lista.length > 0;
  contagem.textContent = lista.length + (lista.length === 1 ? ' joia' : ' joias');
}


grade.addEventListener('click', function (e) {
  const coracao = e.target.closest('.favorito');
  if (!coracao) return;

  const ativo = coracao.classList.toggle('ativo');
  coracao.setAttribute('aria-pressed', String(ativo));
});


const painel = document.getElementById('painelFiltro');
const fundo = document.getElementById('fundoFiltro');
const botaoAbrir = document.getElementById('abrirFiltro');

function abrirPainel() {
  painel.classList.add('aberto');
  fundo.classList.add('aberto');
  botaoAbrir.setAttribute('aria-expanded', 'true');
}
function fecharPainel() {
  painel.classList.remove('aberto');
  fundo.classList.remove('aberto');
  botaoAbrir.setAttribute('aria-expanded', 'false');
}
botaoAbrir.addEventListener('click', abrirPainel);
document.getElementById('fecharFiltro').addEventListener('click', fecharPainel);
document.getElementById('aplicarFiltro').addEventListener('click', fecharPainel);
fundo.addEventListener('click', fecharPainel);
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') fecharPainel(); });

document.getElementById('limparFiltro').addEventListener('click', function () {
  document.querySelectorAll('.filtro-painel input').forEach(function (i) { i.checked = false; });
  mostrar();
});


document.querySelectorAll('.filtro-painel input').forEach(function (i) { i.addEventListener('change', mostrar); });
ordenar.addEventListener('change', mostrar);

mostrar();
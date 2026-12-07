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
  const semFoto = p.img ? '' : ' sem-foto';   // sem link de imagem: mostra o nome no lugar
  return '<article class="produto-card">' +
    '<div class="produto-img' + semFoto + '" data-nome="' + p.nome + '">' +
      '<span class="selo">' + p.selo + '</span>' +
      '<button type="button" class="favorito" aria-label="Favoritar">♡</button>' +
      (p.img ? '<img src="' + p.img + '" alt="' + p.nome + '" referrerpolicy="no-referrer" onerror="this.parentElement.classList.add(\'sem-foto\')">' : '') +
    '</div>' +
    '<h3>' + p.nome + '</h3>' +
    '<p class="descricao">' + p.desc + '</p>' +
    '<p class="preco">' + preco + '</p>' +
    '<a href="../pagItem/pagItem.html?produto=' + p.slug + '" class="btn-produto">Ver produto →</a>' +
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
  coracao.textContent = ativo ? '♥' : '♡';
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
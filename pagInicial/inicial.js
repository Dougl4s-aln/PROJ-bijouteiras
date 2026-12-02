const botoesFiltro = document.querySelectorAll('.filtro');
const cardsProdutos = document.querySelectorAll('#produtos .produto-card');

botoesFiltro.forEach(function (botao) {
  botao.addEventListener('click', function () {
    const categoria = botao.dataset.categoria; 

    botoesFiltro.forEach(function (b) {
      b.classList.remove('ativo');
    });
    botao.classList.add('ativo');

    cardsProdutos.forEach(function (card) {
      const mostrar = categoria === 'todos' || card.dataset.categoria === categoria;
      card.classList.toggle('oculto', !mostrar);
    });
  });
});

const categoriaInicial = 'todos';
document.querySelector('.filtro[data-categoria="' + categoriaInicial + '"]').click();


document.querySelectorAll('.favorito').forEach(function (coracao) {
  coracao.addEventListener('click', function () {
    const ativo = coracao.classList.toggle('ativo');
    coracao.textContent = ativo ? '♥' : '♡';
  });
});

document.querySelectorAll('.produto-img img').forEach(function (img) {
  function semFoto() {
    img.parentElement.classList.add('sem-foto');
  }
  img.addEventListener('error', semFoto);
  if (img.complete && img.naturalWidth === 0) {
    semFoto();
  }
});

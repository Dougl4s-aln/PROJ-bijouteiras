document.addEventListener("DOMContentLoaded", () => {
  const cabecalho = document.getElementById("cabecalhoUniversal");
  if (!cabecalho) return;

  const atualizarEspacoTopo = () => {
    document.body.style.paddingTop = `${cabecalho.offsetHeight}px`;
  };

  atualizarEspacoTopo();
  window.addEventListener("resize", atualizarEspacoTopo);
  window.addEventListener("load", atualizarEspacoTopo);

  let ultimaPosicaoRolagem = window.scrollY;
  let distanciaSubida = 0;

  window.addEventListener("scroll", () => {
    const posicaoAtual = window.scrollY;

    if (posicaoAtual <= 10) {
      cabecalho.classList.remove("oculto", "rolando");
      distanciaSubida = 0;
      ultimaPosicaoRolagem = posicaoAtual;
      return;
    }

    if (posicaoAtual > ultimaPosicaoRolagem && posicaoAtual > cabecalho.offsetHeight) {
      cabecalho.classList.add("oculto");
      distanciaSubida = 0;
    } else if (posicaoAtual < ultimaPosicaoRolagem) {
      distanciaSubida += ultimaPosicaoRolagem - posicaoAtual;
      if (distanciaSubida >= 20) {
        cabecalho.classList.remove("oculto");
        cabecalho.classList.add("rolando");
      }
    }

    ultimaPosicaoRolagem = posicaoAtual;
  }, { passive: true });
});
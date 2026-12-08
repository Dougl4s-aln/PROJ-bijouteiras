"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const formulario = document.getElementById("contactForm");
  const campoNome = document.getElementById("nome");
  const campoEmail = document.getElementById("email");
  const seletorAssunto = document.getElementById("assunto");
  const campoPedido = document.getElementById("pedido");
  const campoMensagem = document.getElementById("mensagem");
  const botaoEnviar = document.getElementById("btnSubmit");
  const retornoFormulario = document.getElementById("formFeedback");

  if (!formulario) return;

  const definirErro = (campo, idErro, mensagem) => {
    const grupo = campo?.closest(".form-group");
    const elementoErro = document.getElementById(idErro);
    if (!grupo || !elementoErro) return;

    if (mensagem) {
      grupo.classList.add("invalid");
      elementoErro.textContent = mensagem;
    } else {
      grupo.classList.remove("invalid");
      elementoErro.textContent = "";
    }
  };

  const validarEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const validarFormulario = () => {
    let valido = true;

    if (!campoNome?.value.trim()) {
      definirErro(campoNome, "erro-nome", "Por favor, informe seu nome.");
      valido = false;
    } else {
      definirErro(campoNome, "erro-nome", "");
    }

    if (!campoEmail?.value.trim()) {
      definirErro(campoEmail, "erro-email", "Por favor, informe seu e-mail.");
      valido = false;
    } else if (!validarEmail(campoEmail.value.trim())) {
      definirErro(campoEmail, "erro-email", "Digite um endereço de e-mail válido.");
      valido = false;
    } else {
      definirErro(campoEmail, "erro-email", "");
    }

    if (!seletorAssunto?.value) {
      definirErro(seletorAssunto, "erro-assunto", "Selecione um assunto para continuar.");
      valido = false;
    } else {
      definirErro(seletorAssunto, "erro-assunto", "");
    }

    if (!campoMensagem?.value.trim()) {
      definirErro(campoMensagem, "erro-mensagem", "Escreva sua mensagem antes de enviar.");
      valido = false;
    } else if (campoMensagem.value.trim().length < 10) {
      definirErro(campoMensagem, "erro-mensagem", "A mensagem deve ter pelo menos 10 caracteres.");
      valido = false;
    } else {
      definirErro(campoMensagem, "erro-mensagem", "");
    }

    return valido;
  };

  [campoNome, campoEmail, seletorAssunto, campoMensagem].forEach((campo) => {
    campo?.addEventListener("input", () => {
      if (campo.closest(".form-group")?.classList.contains("invalid")) {
        validarFormulario();
      }
    });
  });

  const atualizarPlaceholderPedido = () => {
    if (!campoPedido || !seletorAssunto) return;
    if (seletorAssunto.value === "pedido" || seletorAssunto.value === "trocas") {
      campoPedido.placeholder = "Ex: #DJ-10482 (recomendado para agilizar)";
    } else {
      campoPedido.placeholder = "Informe se a mensagem for sobre uma compra";
    }
  };

  seletorAssunto?.addEventListener("change", () => {
    atualizarPlaceholderPedido();
    if (seletorAssunto.value === "pedido" || seletorAssunto.value === "trocas") {
      campoPedido?.focus();
    }
  });

  const parametrosUrl = new URLSearchParams(window.location.search);
  const assuntoUrl = (parametrosUrl.get("assunto") || "").trim().toLowerCase();

  if (assuntoUrl && seletorAssunto) {
    const opcoes = Array.from(seletorAssunto.options);
    const opcaoCorrespondente = opcoes.find(
      (opt) => opt.value.toLowerCase() === assuntoUrl || opt.value.toLowerCase().includes(assuntoUrl)
    );
    if (opcaoCorrespondente) {
      seletorAssunto.value = opcaoCorrespondente.value;
      atualizarPlaceholderPedido();
    }
  }

  formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();
    if (retornoFormulario) {
      retornoFormulario.className = "form-feedback";
      retornoFormulario.textContent = "";
    }

    if (!validarFormulario()) return;

    if (botaoEnviar) {
      botaoEnviar.disabled = true;
      botaoEnviar.textContent = "Enviando mensagem...";
    }

    window.setTimeout(() => {
      const primeiroNome = campoNome.value.trim().split(" ")[0];
      if (retornoFormulario) {
        retornoFormulario.classList.add("success");
        retornoFormulario.textContent = `Obrigada pelo contato, ${primeiroNome}. Recebemos sua mensagem e responderemos em breve no e-mail ${campoEmail.value.trim()}.`;
      }

      formulario.reset();
      if (botaoEnviar) {
        botaoEnviar.disabled = false;
        botaoEnviar.textContent = "Enviar mensagem →";
      }
    }, 600);
  });
});
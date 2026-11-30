document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('contactForm');
  const nomeInput = document.getElementById('nome');
  const emailInput = document.getElementById('email');
  const assuntoSelect = document.getElementById('assunto');
  const pedidoInput = document.getElementById('pedido');
  const mensagemInput = document.getElementById('mensagem');
  const btnSubmit = document.getElementById('btnSubmit');
  const feedback = document.getElementById('formFeedback');

  const setError = (input, errorId, message) => {
    const group = input.closest('.form-group');
    const errorEl = document.getElementById(errorId);
    if (message) {
      group.classList.add('invalid');
      errorEl.textContent = message;
    } else {
      group.classList.remove('invalid');
      errorEl.textContent = '';
    }
  };

  const isValidEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const validateForm = () => {
    let valid = true;

    if (!nomeInput.value.trim()) {
      setError(nomeInput, 'erro-nome', 'Por favor, informe seu nome.');
      valid = false;
    } else {
      setError(nomeInput, 'erro-nome', '');
    }

    if (!emailInput.value.trim()) {
      setError(emailInput, 'erro-email', 'Por favor, informe seu e-mail.');
      valid = false;
    } else if (!isValidEmail(emailInput.value.trim())) {
      setError(emailInput, 'erro-email', 'Digite um endereço de e-mail válido.');
      valid = false;
    } else {
      setError(emailInput, 'erro-email', '');
    }

    if (!assuntoSelect.value) {
      setError(assuntoSelect, 'erro-assunto', 'Selecione um assunto para continuar.');
      valid = false;
    } else {
      setError(assuntoSelect, 'erro-assunto', '');
    }

    if (!mensagemInput.value.trim()) {
      setError(mensagemInput, 'erro-mensagem', 'Escreva sua mensagem antes de enviar.');
      valid = false;
    } else if (mensagemInput.value.trim().length < 10) {
      setError(mensagemInput, 'erro-mensagem', 'A mensagem deve ter pelo menos 10 caracteres.');
      valid = false;
    } else {
      setError(mensagemInput, 'erro-mensagem', '');
    }

    return valid;
  };

  [nomeInput, emailInput, assuntoSelect, mensagemInput].forEach((field) => {
    field.addEventListener('input', () => {
      const errorId = `erro-${field.id}`;
      if (field.closest('.form-group').classList.contains('invalid')) {
        validateForm();
      }
    });
  });

  assuntoSelect.addEventListener('change', () => {
    if (assuntoSelect.value === 'pedido') {
      pedidoInput.placeholder = 'Ex: #DJ-10482 (recomendado para agilizar)';
      pedidoInput.focus();
    } else {
      pedidoInput.placeholder = 'Informe se a mensagem for sobre uma compra';
    }
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    feedback.className = 'form-feedback';
    feedback.textContent = '';

    if (!validateForm()) {
      return;
    }

    btnSubmit.disabled = true;
    btnSubmit.textContent = 'Enviando mensagem...';

    setTimeout(() => {
      const primeiroNome = nomeInput.value.trim().split(' ')[0];
      feedback.classList.add('success');
      feedback.textContent = `Obrigada pelo contato, ${primeiroNome}. Recebemos sua mensagem e responderemos em breve no e-mail ${emailInput.value.trim()}.`;

      form.reset();
      btnSubmit.disabled = false;
      btnSubmit.textContent = 'Enviar mensagem →';
    }, 600);
  });
});

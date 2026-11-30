/* Avisos das ações do site (Bootstrap Toast). */
function mostrarAviso(mensagem, tipo = "sucesso") {
  const destino = Array.from(document.querySelectorAll("dialog[open]")).at(-1) || document.body;
  let area = destino.querySelector(":scope > .toast-container");
  if (!area) {
    area = document.createElement("div");
    if (destino === document.body) area.id = "area-avisos";
    area.className = "toast-container position-fixed top-0 end-0 p-3";
    area.style.zIndex = 2000;
    destino.appendChild(area);
  }
  const icones = {
    sucesso: "bi-check-circle-fill",
    desativacao: "bi-exclamation-triangle-fill",
    exclusao: "bi-trash-fill",
    erro: "bi-exclamation-octagon-fill",
  };
  const icone = icones[tipo];
  const el = document.createElement("div");
  el.className = `toast align-items-center border-0 toast-${tipo}`;
  el.setAttribute("role", "alert");
  el.innerHTML = `<div class="d-flex"><div class="toast-body"><i class="bi ${icone} me-2"></i></div>
    <button type="button" class="btn-close ${tipo === "desativacao" ? "" : "btn-close-white"} me-2 m-auto" data-bs-dismiss="toast" aria-label="Fechar aviso"></button></div>`;
  el.querySelector(".toast-body").append(document.createTextNode(mensagem));
  area.appendChild(el);
  const t = new bootstrap.Toast(el, { delay: 3500 });
  t.show();
  el.addEventListener("hidden.bs.toast", () => el.remove());
}

function confirmarAcao(titulo, mensagem, rotulo, tipo = "exclusao") {
  const modal = document.createElement("dialog");
  modal.className = "modal-conta";
  modal.setAttribute("aria-labelledby", "titulo-confirmacao");
  modal.setAttribute("aria-describedby", "mensagem-confirmacao");
  modal.innerHTML = `<div class="modal-conta-corpo">
    <h2 class="serif fs-3" id="titulo-confirmacao"></h2>
    <p id="mensagem-confirmacao"></p>
    <form method="dialog" class="d-flex flex-wrap justify-content-end gap-2">
      <button class="btn btn-light" value="cancelar" autofocus>Cancelar</button>
      <button class="btn" value="confirmar"></button>
    </form>
  </div>`;
  modal.querySelector("h2").textContent = titulo;
  modal.querySelector("p").textContent = mensagem;
  const botao = modal.querySelector('[value="confirmar"]');
  botao.textContent = rotulo;
  botao.classList.add({ exclusao: "btn-danger", desativacao: "btn-warning", sucesso: "btn-verde" }[tipo]);
  document.body.appendChild(modal);
  return new Promise((resolver) => {
    modal.addEventListener("close", () => {
      const confirmado = modal.returnValue === "confirmar";
      modal.remove();
      resolver(confirmado);
    }, { once: true });
    modal.showModal();
  });
}

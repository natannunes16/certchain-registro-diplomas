let temporizador = null;

export function mostrarAviso(mensagem, erro = false) {
  const toast = document.querySelector("#toast");
  toast.textContent = mensagem;
  toast.className = erro ? "err" : "";
  toast.style.display = "block";
  clearTimeout(temporizador);
  temporizador = setTimeout(() => {
    toast.style.display = "none";
  }, 7000);
}

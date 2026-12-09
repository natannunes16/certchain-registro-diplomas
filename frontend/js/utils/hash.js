export async function calcularSha256Arquivo(arquivo) {
  const buffer = await crypto.subtle.digest("SHA-256", await arquivo.arrayBuffer());
  const bytes = [...new Uint8Array(buffer)];
  return "0x" + bytes.map((b) => b.toString(16).padStart(2, "0")).join("");
}

// Sin tildes, mayúsculas ni signos, para que "auditoria" encuentre "Auditorías"
export const simplificar = (texto) => texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
  .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

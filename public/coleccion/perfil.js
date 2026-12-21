// La copia no incluye el identificador de cuenta ni datos de sesión.
// Esta etiqueta separa partidas locales. No acredita identidad ante un servidor.
export async function perfilLocal(sesion) {
  if (!sesion?.user?.id) return 'invitado';
  const dato = new TextEncoder().encode('ifj-coleccion/' + sesion.user.id);
  const bytes = await crypto.subtle.digest('SHA-256', dato);
  return 'perfil-' + Array.from(new Uint8Array(bytes), x => x.toString(16).padStart(2, '0')).join('');
}

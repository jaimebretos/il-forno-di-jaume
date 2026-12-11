const labels = { titular:'Titular', nif:'NIF', domicilio:'Domicilio', email:'Correo electrónico', telefono:'Teléfono', fechaActualizacion:'Última actualización' };
const contact = document.getElementById('legal-contacto');
for (const [field,label] of Object.entries(labels)) {
  const value = CONFIG.legal[field];
  if (!value) continue;
  const line = document.createElement('p');
  line.textContent = label + ': ' + value;
  contact.append(line);
}
const preview = location.hostname.endsWith('.pages.dev') || ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
if (preview && Object.values(CONFIG.legal).some(value => !value)) {
  const warning = document.createElement('p');
  warning.textContent = 'Datos del titular pendientes';
  warning.style.cssText = 'background:#991b1b;color:white;padding:1rem;font-weight:bold';
  contact.prepend(warning);
}

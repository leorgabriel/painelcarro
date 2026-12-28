// Prepara as fotos da nota para envio: gira, reduz e converte para JPEG. PDF segue como veio.
const LADO = 2200;
export async function prepara(file) {
  if (file.type === 'application/pdf') return file;
  let img;
  try { img = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch { throw new Error(`Este navegador não abre "${file.name}". Use JPG, PNG ou PDF.`); }
  const f = Math.min(1, LADO / Math.max(img.width, img.height)), c = document.createElement('canvas');
  c.width = Math.round(img.width * f); c.height = Math.round(img.height * f);
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height); img.close();
  const b = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.86));
  if (!b) throw new Error('Não foi possível preparar a foto. Tente outra.');
  return new File([b], file.name.replace(/\.[^.]*$/, '') + '.jpg', { type: 'image/jpeg' });
}
export const base64 = (file) => new Promise((ok, mal) => { const r = new FileReader(); r.onload = () => ok(r.result.slice(r.result.indexOf(',') + 1)); r.onerror = () => mal(new Error('Não foi possível abrir o arquivo.')); r.readAsDataURL(file); });

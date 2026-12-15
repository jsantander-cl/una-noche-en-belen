// Pegar en la hoja de cálculo: Extensiones > Apps Script. Pasos completos en LEEME.md
function doPost(e) {
  const lock = LockService.getScriptLock()
  try {
    lock.waitLock(15000)
    const d = JSON.parse(e.postData.contents)
    if (d.web) return responder({ ok: true }) // robot
    const nombre = limpio(d.nombre, 80), telefono = limpio(d.telefono, 25)
    const personas = Math.min(10, Math.max(1, parseInt(d.personas, 10) || 1))
    if (!nombre || !telefono) return responder({ ok: false })
    const libro = SpreadsheetApp.getActiveSpreadsheet()
    const hoja = libro.getSheetByName('Confirmaciones') || libro.insertSheet('Confirmaciones')
    if (hoja.getLastRow() === 0) hoja.appendRow(['Fecha', 'Nombre', 'Teléfono', 'Personas'])
    // Mismo teléfono = corrección: actualiza la fila en vez de duplicar
    const n = hoja.getLastRow() - 1, num = telefono.replace(/\D/g, '')
    const previos = n > 0 ? hoja.getRange(2, 3, n, 1).getValues().map((f) => String(f[0]).replace(/\D/g, '')) : []
    const i = previos.indexOf(num), fila = i >= 0 ? i + 2 : hoja.getLastRow() + 1
    const r = hoja.getRange(fila, 1, 1, 4)
    r.setNumberFormats([['dd/mm/yyyy hh:mm', '@', '@', '0']])
    r.setValues([[new Date(), nombre, telefono, personas]])
    return responder({ ok: true })
  } catch (err) {
    return responder({ ok: false })
  } finally { lock.releaseLock() }
}
// Evita que un texto que empiece con = + - @ se ejecute como fórmula
const limpio = (s, n) => String(s || '').trim().slice(0, n).replace(/^[=+\-@\t\r]+/, '')
const responder = (o) => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON)

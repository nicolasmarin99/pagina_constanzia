// ─────────────────────────────────────────────────────────────────
// INSTRUCCIONES DE CONFIGURACIÓN
// ─────────────────────────────────────────────────────────────────
// 1. Ir a https://sheets.google.com con la cuenta constaza.nutricion@gmail.com
// 2. Crear una hoja nueva llamada "Contactos Constanzia"
// 3. En el menú: Extensiones → Apps Script
// 4. Borrar el código que aparece y pegar TODO este archivo
// 5. Guardar (Ctrl+S)
// 6. Clic en "Implementar" → "Nueva implementación"
//    - Tipo: Aplicación web
//    - Ejecutar como: Yo (constaza.nutricion@gmail.com)
//    - Quién tiene acceso: Cualquier usuario
// 7. Clic en "Implementar" → copiar la URL que aparece
// 8. Pegar esa URL en js/app.js donde dice PEGA_TU_URL_AQUI
// ─────────────────────────────────────────────────────────────────

function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    var data = JSON.parse(e.postData.contents);

    sheet.appendRow([
      data.fecha    || new Date().toLocaleString('es-CL'),
      data.nombre   || '',
      data.email    || '',
      data.telefono || '',
      data.mensaje  || ''
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ result: 'ok' }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ result: 'error', error: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// Agrega encabezados si la hoja está vacía (corre una vez manualmente si quieres)
function setup() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['Fecha', 'Nombre', 'Email', 'Teléfono', 'Mensaje']);
    sheet.getRange(1, 1, 1, 4).setFontWeight('bold');
  }
}

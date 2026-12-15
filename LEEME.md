# Invitación: Una Noche en Belén

## Verla en tu computadora
`npm install` (solo la primera vez) y luego `npm run dev`.

## Poner los datos del evento
Todo está en `src/evento.js`: fecha, hora, lugar, dirección e iglesia.

## Recibir las confirmaciones en una hoja de Google
1. Crea una hoja de cálculo en Google Sheets.
2. Menú **Extensiones > Apps Script**. Borra lo que haya y pega `google/confirmaciones.gs`.
3. **Implementar > Nueva implementación > Aplicación web**. Ejecutar como: *Yo*. Acceso: *Cualquier usuario*.
4. Copia la URL que termina en `/exec` y ponla en `hojaGoogle` dentro de `src/evento.js`.

Cada confirmación aparece como una fila. Si alguien confirma de nuevo con el mismo teléfono, su fila se actualiza.

Alternativa sin hoja: pon tu número en `whatsapp` y cada persona te enviará su confirmación por mensaje.

## Publicarla en Vercel
1. Sube esta carpeta a un repositorio de GitHub (node_modules y dist se excluyen solos).
2. En https://vercel.com/new importa el repositorio. Vercel reconoce Vite: no cambies nada y pulsa **Deploy**.
3. Copia la dirección que te den en `sitio`, dentro de `src/evento.js`, y sube el cambio. Así WhatsApp muestra la imagen previa.

Cada cambio que subas a GitHub se publica solo.

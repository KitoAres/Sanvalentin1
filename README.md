# 💌 San Valentín Pro Max — Plantilla Comercial 10/10

Página web interactiva de lujo lista para vender como **detalle digital o experiencia con tarjeta QR** este **14 de febrero**. Funciona abriendo `index.html` con doble clic y se publica gratis en **GitHub Pages** o **Vercel**.

---

## ✨ ¿Qué incluye?
- **Sobre de apertura 3D con sello de lacre** (al tocarlo se abre, lanza confeti dorado y arranca la música).
- **3 temas editoriales intercambiables** (`midnight-rose`, `ivory-blush`, `starlight-indigo`).
- **Contador de amor en tiempo real** (años, días, horas, minutos, segundos, latidos y días para el próximo aniversario).
- **Carta principal** con efecto máquina de escribir, botón "Leer completa" y "Releer".
- **Línea de tiempo + Galería Polaroid** con visor de pantalla completa (Lightbox).
- **Baraja interactiva** *"Razones por las que te amo"*.
- **4 Sobres de emergencia** (*"Ábrelo cuando..."*) con foto y mensaje modal.
- **Rincón interactivo con 3 experiencias:**
  1. *Atrapa los Corazones* (minijuego táctil / mouse en Canvas).
  2. *Trivia "¿Cuánto nos conocemos?"*.
  3. *Raspadita Digital* con lámina metálica oro rosa.
- **Cuponera digital canjeable** (se guarda en `localStorage` y abre WhatsApp para reclamar).
- **Pregunta final** *"¿Quieres ser mi San Valentín?"* con botón **"No" que se escapa**, lluvia de corazones y **buzón de respuesta directo a WhatsApp** (más webhook opcional para Supabase).
- **Reproductor vinilo flotante** con playlist de YouTube (+ respaldo de melodía ambiental suave si se abre en local `file://` o sin embed).
- **Estudio de Tarjeta QR Imprimible** (`?tarjeta=1` o botón en el pie de página): genera un **QR 100% offline** y descarga la tarjeta en PNG de alta resolución (900×1280) o la imprime directo.

---

## 🛠️ Cómo personalizar para cada cliente (en 3 minutos)
Solo edita el archivo **`js/config.js`**:
1. Pon **`demoMode: false`** antes de entregar (oculta el selector flotante de temas).
2. Cambia `tema`: `"midnight-rose"` | `"ivory-blush"` | `"starlight-indigo"`.
3. En **`modulos`**, enciende/apaga funciones con `true` o `false` para vender distintos paquetes (**Básico, Pro, Premium**) con la misma plantilla.
4. Reemplaza nombres, `fechaInicio`, número de `whatsapp` (`591...`), textos, playlist de YouTube (`youtubeId` = lo que va después de `?v=`) y fotos.
   - Para fotos del cliente: guárdalas en `assets/img/` y pon rutas como `"assets/img/foto1.jpg"`.

---

## 🚀 Cómo subir varios clientes en un solo repositorio de GitHub Pages
1. Crea un repositorio en GitHub (ej. `detalles-amor`) y activa **Settings → Pages → main / root**.
2. Crea una subcarpeta por cliente (ej. `carlos-y-ana/`, `luis-y-sofia/`), copiando dentro estos archivos y editando solo su `js/config.js`.
3. Cada cliente tendrá su propio link limpio:
   - `https://tu-usuario.github.io/detalles-amor/carlos-y-ana/`
4. Para sacar su **Tarjeta QR física**, abre ese enlace añadiendo `?tarjeta=1` (o presiona *"Generar Tarjeta QR Imprimible"* en el pie), actualiza el URL y descarga el PNG listo para imprimir en cartulina o papel fotográfico.

---

## 📝 Nota de multimedia demo
La demo trae fotografías de stock libres de Pexels y 3 videos oficiales de YouTube:
- Viniloversus ft. Simón Grossmann — *Canción de Amor* (`9GyiVcFQ6yo`)
- Pablo Alborán — *Solamente Tú* (`F0rwOsAteXM`)
- Ed Sheeran — *Perfect* (`2Vv-BfVoq4g`)

*Tip: Al abrir `index.html` con doble clic local (`file://`), YouTube bloquea incrustaciones en navegador, por lo que automáticamente suena una melodía ambiental de respaldo. Cuando lo subas a GitHub Pages, Vercel o Live Server (`http://localhost`), reproducirá el audio real de YouTube.*

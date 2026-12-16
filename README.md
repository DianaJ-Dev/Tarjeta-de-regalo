# 🎁 Tarjeta de Navidad interactiva

React + Vite + Tailwind CSS v4 + Framer Motion + Lucide + canvas-confetti. Diseñada para celular en vertical.

## Ejecutar

```bash
npm install
npm run dev
```

- En la PC: http://localhost:5173
- **En tu celular** (misma red Wi-Fi): usa la dirección "Network" que muestra la terminal (ej. `http://192.168.1.20:5173`).
- Para ver una sección directamente mientras editas: `?paso=0` (bienvenida), `?paso=1` (audios), `?paso=2` (galería), `?paso=3` (regalo). Solo funciona en `npm run dev`; el enlace final siempre empieza desde la bienvenida.

## Personalizar

1. Copia tus archivos a `public/assets/audios`, `public/assets/fotos`, `public/assets/videos` (cada carpeta tiene un `LEEME.txt` con los nombres esperados).
2. Edita **solo** `src/data/contenido.js`: textos, rutas, frases, firma, nombre en el pase VIP.
3. Si falta algún archivo la tarjeta no se rompe: muestra "pendiente" o simula el audio.

### Recomendaciones de archivos
- **Videos:** `.mp4` con H.264, verticales, menos de ~20 MB. Los `.mov` de iPhone (HEVC) no se reproducen en Android: conviértelos (HandBrake, CapCut, o https://cloudconvert.com).
- **Fotos:** verticales 4:5, menos de 1 MB cada una (https://squoosh.app las comprime).
- **Audios:** `.mp3`.

## Publicar en Vercel

```bash
npm run build        # comprueba que compila
npx vercel login
npx vercel --prod    # acepta las opciones por defecto (detecta Vite solo)
```

- Comparte el dominio de producción (`nombre-del-proyecto.vercel.app`), no la URL larga de un despliegue: esa puede pedir iniciar sesión en Vercel.
- Vercel distingue mayúsculas: `Messi.MP3` y `messi.mp3` son archivos distintos, aunque en Windows funcionen igual.
- Si cambias algo, vuelve a ejecutar `npx vercel --prod`.

> El enlace es público para quien lo tenga: no lo publiques en redes si tus fotos son privadas.

## Notas de compatibilidad móvil
- El audio arranca con el primer toque (requisito de Safari y Chrome).
- Videos con `playsInline` + `muted` para autoplay en iPhone; botón "Toca para sonido" para activarlo.
- En iPhone la música de fondo se pausa mientras suena un personaje o un video con sonido (iOS no permite bajar el volumen por código).
- El botón de silencio no físico del iPhone: si el teléfono está en modo silencio, Safari no reproduce audio. Dile que lo quite 😉

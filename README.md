# Handoff: Constanzia Nutricional — Landing Page

## Overview
Landing page completa para Constanzia Nutricional, la práctica de nutrición de Constanza Villagrán. Incluye hero con video fullscreen, secciones de servicios, sobre mí, proceso, testimonios y contacto. Todos los CTAs redirigen a WhatsApp.

## About the Design Files
Los archivos en este bundle son **referencias de diseño creadas en HTML** — prototipos que muestran el look y comportamiento deseados. **No son código de producción para copiar directamente.**

El objetivo es **recrear estos diseños en un stack de producción real**. El editor de código es **Antigravity**. Stack recomendado para el backend:
- **Frontend:** React + Vite + TypeScript + Tailwind CSS
- **Backend sugerido:** Node.js + Express (o Next.js fullstack) para manejar el formulario de contacto
- **Email:** Resend o Nodemailer para envío de formulario de contacto
- **Deploy:** Vercel o Netlify

## Fidelity
**High-fidelity (hifi)** — Los prototipos son pixel-perfect con colores finales, tipografía, espaciado e interacciones. Recrear la UI fielmente usando las librerías y patrones del codebase.

---

## Design Tokens

### Colores
```
--background:        hsl(35, 30%, 94%)   /* crema cálida */
--foreground:        hsl(0, 0%, 100%)    /* blanco */
--muted-foreground:  hsl(35, 15%, 85%)   /* crema gris */
--primary:           hsl(18, 50%, 57%)   /* terracotta */
--primary-light:     #d4967a             /* terracotta claro */
--sage:              hsl(120, 18%, 30%)  /* sage oscuro */
--sage-light:        #8fb88a             /* sage claro */
--section-light:     hsl(35, 18%, 96%)   /* fondo secciones claras */
--section-dark-green: hsl(120, 12%, 14%) /* fondo Sobre mí */
--section-dark-warm: hsl(35, 20%, 12%)   /* fondo Contacto/Reseñas */
```

### Tipografía
```
--font-display: 'Fraunces', serif        /* headings, italic para énfasis */
--font-body:    'DM Sans', sans-serif    /* body, nav, UI */

Heading hero:    Fraunces 400, 80px, tracking -0.03em, leading 0.95
Section h2:      Fraunces 400, clamp(2.25rem, 4vw, 3.25rem), tracking -0.025em
Section h3:      Fraunces 400, 1.25–1.375rem
Body text:       DM Sans 400, 0.9375rem, leading 1.75
Label uppercase: DM Sans 500, 0.7rem, tracking 0.22em, uppercase
```

### Spacing
```
Section padding: 7rem 2rem
Max content width: 72rem (sections) / 80rem (nav)
Card padding: 2rem
Border radius cards: 1.25rem
Border radius buttons: 9999px (pill)
Border radius photo: 2rem
```

### Sombras & Bordes
```
Card border: 1px solid hsl(35,20%,90%)
Dark card border: 1px solid rgba(255,255,255,0.1)
Card hover shadow: 0 12px 40px rgba(0,0,0,0.07)
```

---

## Liquid Glass Effect
Efecto glassmorphic usado en nav, botones CTA del hero, y modal de reserva:
```css
.liquid-glass {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  box-shadow: inset 0 1px 1px rgba(255,255,255,0.15);
  position: relative;
  overflow: hidden;
}
.liquid-glass::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  padding: 1.4px;
  background: linear-gradient(180deg,
    rgba(255,255,255,0.5) 0%, rgba(255,255,255,0.18) 20%,
    rgba(255,255,255,0) 40%, rgba(255,255,255,0) 60%,
    rgba(255,255,255,0.18) 80%, rgba(255,255,255,0.5) 100%);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  pointer-events: none;
}
```

---

## Secciones / Vistas

### 1. Navigation Bar
- **Fondo:** `rgba(16,12,6,0.82)` + `backdrop-filter: blur(8px)` — sticky top
- **Logo:** "Constanzia" en Fraunces italic 1.65rem + ícono hoja SVG en sage-light
- **Links desktop:** DM Sans 0.875rem, color `rgba(255,255,255,0.55)`, hover/active `white`
- **Secciones:** Inicio, Servicios, Sobre mí, Proceso, Reseñas, Contacto
- **CTA nav:** "Reserva tu hora" — pill button, `background: hsl(18,50%,57%)`, color white
- **Mobile:** Hamburger icon → drawer con links apilados, fondo `rgba(18,13,7,0.98)`
- **Scroll spy:** La sección activa detectada por IntersectionObserver (threshold 0.25)

### 2. Hero Section
- **Fondo:** Video fullscreen (`autoplay loop muted playsInline`) + imagen estática fallback
- **Overlay:** `rgba(0,0,0,0.32)` sobre el video
- **Video:** `uploads/video.mp4` — posición `absolute inset-0 object-cover`
- **Tagline:** "CONSTANZIA NUTRICIONAL" — DM Sans 0.7rem uppercase tracking 0.25em, color sage-light
- **H1:** "Tu *relación con la comida*, reescrita con calma." — Fraunces 80px, weight 400, leading 0.95
  - "relación con la comida" en `<em>` italic, color `#d4967a`
- **Subtítulo:** DM Sans 1.0625rem, color `hsl(35,15%,85%)`, max-width 580px, leading 1.7
- **CTA:** "Comienza tu camino →" — liquid-glass pill, 1.125rem 3.5rem padding
  - **Acción:** `window.open('https://wa.me/56961702934?text=...', '_blank')`
- **Scroll hint:** Chevron animado (bounce) al fondo
- **Animaciones de entrada:** fade-rise escalonado: tagline (0s) → H1 (0.2s) → subtítulo (0.4s) → CTA (0.6s)

### 3. Servicios
- **Fondo:** `hsl(35,18%,96%)`
- **Grid:** 4 columnas `repeat(auto-fit, minmax(260px,1fr))`, gap 1.5rem
- **Cards:** fondo white, border `hsl(35,20%,90%)`, radius 1.25rem, padding 2rem
  - Hover: `translateY(-4px)` + shadow `0 12px 40px rgba(0,0,0,0.07)`
- **Servicios:**
  1. Consulta inicial — 60 min · $45.000
  2. Seguimiento mensual — 45 min · $30.000
  3. Nutrición intuitiva — 6 sesiones · $120.000
  4. Taller grupal — 90 min · $18.000 p/p
- **CTA:** "Reserva tu consulta →" — pill dark `hsl(35,15%,15%)`, color white

### 4. Sobre mí
- **Fondo:** `hsl(120,12%,14%)`
- **Layout:** 2 columnas, gap 5rem, align-items center
- **Foto:** aspect-ratio 3/4, border-radius 2rem, imagen `cf-flow-3DFRdBxzYrFsKygTL6TInaymFhK.png`
  - Gradient overlay: `linear-gradient(to top, hsl(120,12%,14%) 0%, transparent 60%)`
  - Badge inferior: liquid-glass, "Constanza Villagrán" + "NUTRICIONISTA · UNIVERSIDAD ANDRÉS BELLO"
  - Stat flotante top-right: "2+ años" en card oscura con backdrop-filter
- **Animaciones de texto:**
  - Palabras del heading aparecen una a una (stagger 90ms, fade+translateY)
  - Línea acento terracotta se dibuja (scaleX 0→1)
  - Párrafos fade-up con delay 0.5s / 0.65s
  - Valores: slide desde izquierda en stagger (delay 0.7s + i*0.08s)
  - Contador "2+" animado desde 0
- **Valores (grid 2 col):** Sin dietas restrictivas, Educación no reglas, Escucha activa, Plan adaptado, Sin culpa alimentaria, Hábitos sostenibles

### 5. Proceso
- **Fondo:** `hsl(35,18%,96%)`
- **Layout:** Grid 4 columnas
- **Línea conectora:** `position:absolute top:2.25rem`, gradiente terracotta→sage, animada `scaleX(0→1)` al entrar en viewport
- **Pasos:**
  1. Primera consulta
  2. Tu plan personalizado
  3. Seguimiento continuo
  4. Autonomía alimentaria
- **Bubbles:** 4.5rem círculo — paso 1 fondo oscuro, resto white. Hover: fondo accentColor + glow
- **Animación:** IntersectionObserver → proc-pop (spring elástico) + proc-rise, stagger 180ms
- **CTA:** "Empieza ahora →" — pill terracotta

### 6. Reseñas (Testimonios)
- **Fondo:** `hsl(35,25%,10%)`
- **Slider:** 3 columnas `1fr 2fr 1fr` — card central grande, ghosts laterales opacity 0.28
- **5 testimonios:** Valentina M., Catalina R., Isidora F., Sofía T., María José C.
- **Card central:** border-radius 2rem, padding 2.5rem, border `rgba(255,255,255,0.12)`
  - Comillas decorativas gigantes en fondo (opacity 0.06)
  - 5 estrellas en accentColor
  - Quote en Fraunces italic 1.25rem
  - Avatar: inicial en círculo con fondo `accentColor+33`
- **Transición:** fade + translateX al cambiar slide (380ms)
- **Autoplay:** cada 5 segundos
- **Dots:** pills que se expanden (width 0.5rem→2rem) al estar activos
- **Flechas:** circles con border `rgba(255,255,255,0.1)`, hover scale 1.08

### 7. Contacto + Footer
- **Fondo:** `hsl(35,20%,12%)`
- **Layout:** 2 columnas — info izquierda, formulario derecha
- **Info:** Instagram, Email, Ubicación + CTA WhatsApp
- **Formulario:** Nombre, Email, Mensaje — inputs con `background: rgba(255,255,255,0.05)`, border `rgba(255,255,255,0.12)`, radius 0.75rem
- **Submit:** Cambia a estado "¡Mensaje enviado!" con checkmark SVG
- **Footer:** Logo + copyright

---

## Modal de Reserva
- **3 pasos:**
  1. Elegir servicio (Consulta inicial / Seguimiento / Taller grupal)
  2. Formulario de datos (Nombre, Email, Teléfono, Mensaje opcional)
  3. Confirmación con checkmark animado
- **Overlay:** `rgba(8,6,2,0.72)` + blur(6px)
- **Box:** `hsl(35,18%,10%)`, radius 1.5rem, max-width 540px
- **Step indicator:** Círculos numerados con línea conectora — activos en terracotta
- **Validación:** Nombre required, Email formato válido, Teléfono required
- **Cierre:** Click fuera del modal o tecla Escape

> **Nota:** El modal actualmente es un mockup funcional. En producción, el step 3 debería conectar a un backend real (ver sección Backend).

---

## Scroll Fade Effect
Cada sección se difumina suavemente al salir del viewport hacia arriba:
```js
// Empieza a fadearse cuando la sección ha scrolleado 55% del vh
// Termina cuando ha scrolleado 110% del vh
// Mínimo opacity: 0.15, scale mínimo: 0.985
const fadeStart = vh * 0.55;
const fadeEnd   = vh * 1.1;
```

---

## Backend — Funcionalidades a Implementar

### 1. Formulario de Contacto
- **Endpoint:** `POST /api/contact`
- **Body:** `{ nombre, email, mensaje }`
- **Acción:** Enviar email a `hola@constanzia.cl` con los datos
- **Stack sugerido:** Resend API o Nodemailer + SMTP
- **Respuesta:** `{ success: true }` o error

### 2. Reservas
- **Actualmente:** Todos los CTAs de reserva redirigen a WhatsApp `wa.me/56961702934`
- **Mejora futura:** Integrar Calendly embed o sistema de agendamiento propio
- **Endpoint sugerido:** `POST /api/booking` si se implementa sistema propio

### 3. Analytics (opcional)
- Google Analytics 4 o Plausible para tracking de visitas y conversiones

---

## Interacciones Clave

| Acción | Comportamiento |
|--------|---------------|
| Click cualquier CTA de reserva | `window.open('https://wa.me/56961702934?text=Hola...', '_blank')` |
| Click "Enviar mensaje" | POST al backend + mostrar estado de éxito |
| Scroll entre secciones | Fade-out suave de la sección que sale |
| Entrar en viewport | Animaciones de entrada por sección |
| Nav link click | `scrollIntoView({ behavior: 'smooth' })` |
| Slider reseñas | Auto-avanza cada 5s, manual con flechas/dots |

---

## Assets

| Archivo | Uso | Notas |
|---------|-----|-------|
| `video.mp4` | Fondo hero fullscreen | Loop, muted, autoplay |
| `6d3adf19...png` | Fallback hero (mientras carga video) | Foto comida/bowls |
| `cf-flow-3DFRdBxzYrFsKygTL6TInaymFhK.png` | Foto Constanza en "Sobre mí" | Retrato con uniforme morado |

---

## Archivos del Proyecto

| Archivo | Descripción |
|---------|-------------|
| `index.html` | **Archivo principal** — toda la UI en un solo archivo React+Babel inline |
| `tweaks-panel.jsx` | Panel de tweaks de diseño (solo para prototipo, no llevar a producción) |
| `components.jsx` | Versión antigua de componentes (reemplazada por el inline en index.html) |

---

## Notas para el Desarrollador

1. **El `index.html` es el reference completo** — contiene todos los componentes React inline. En producción, separar en archivos individuales por componente.
2. **No usar Babel in-browser** — compilar con Vite en producción.
3. **Tailwind:** La mayoría del styling está en inline styles — migrar a clases Tailwind manteniendo los mismos valores de color/spacing.
4. **Video:** Asegurarse que el video tenga `muted` y `playsinline` para autoplay en iOS.
5. **WhatsApp link:** El mensaje pre-escrito está URL-encoded — mantener encoding al migrar.
6. **Fonts:** Importar Fraunces y DM Sans desde Google Fonts con los pesos 300/400/500.

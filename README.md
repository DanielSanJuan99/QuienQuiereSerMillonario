# Trivia Overlay - Quién Quiere Ser Millonario (Vue 3 + OBS)

Aplicación web interactiva desarrollada con **Vue 3, TypeScript, Pinia y Tailwind CSS**, diseñada para realizar trivias en vivo al estilo de _"Quién Quiere Ser Millonario"_ (es un "clon" si le quieren poner un nombre a esto).

La aplicación cuenta con sincronización en tiempo real **zero-config** entre el Panel de Control (navegador) y el Overlay transparente (OBS Studio), utilizando un servidor de WebSockets integrado directamente dentro de Vite.

---

## Características

- **Overlay Transparente para OBS (`/overlay`):** Fondo 100% transparente para colocar sobre tu cámara o juego sin requerir filtros de croma.
- **Panel de Control en Vivo (`/panel`):** Control interactivo para seleccionar alternativas, revelar respuestas correctas/incorrectas y activar comodines en tiempo real.
- **Creador de Preguntas (`/admin`):** Administrador de colecciones para crear, editar y eliminar preguntas.
- **Sincronización WebSocket Local:** Comunicación ultrarrápida (menos de 5 ms) entre tu navegador habitual (Chrome, Brave, Edge, Firefox) y OBS Studio.

---

## 💻 Requisitos Previos

Si quieren probarlo, deben tener instalados estos programas con anterioridad

- **Git** (v2.56.x o superior)
- **Node.js** (v18.x o superior)
- **OBS Studio** (v28.x o superior)

---

## 🛠️ Instalación y Ejecución

Recomiendo personalmente utilicen "Git Bash" para ejecutar los comandos, sino, usen el CMD

1. **Clonar el repositorio o descargar el código:**

   ```bash
   git clone https://github.com/tu-usuario/quien-quiere-ser-millonario.git
   cd quien-quiere-ser-millonario
   ```

2. **Instalar dependencias:**

   ```bash
   npm install
   ```

3. **Iniciar el servidor de desarrollo:**
   ```bash
   npm run dev
   ```

El servidor estará corriendo en: `http://localhost:5173/`

---

## ¿Cómo funciona la sincronización?

Para evitar los bloqueos de almacenamiento aislado que tiene el motor navegador de OBS (Chromium CEF):

1. **Plugin de WebSocket en Vite:** `vite.config.ts` incluye un servidor WebSocket nativo que corre en el endpoint `/ws-trivia` sobre el mismo puerto de desarrollo (`5173`).
2. **Recepción en Tiempo Real:** Tanto el Panel como la fuente del Overlay en OBS se conectan a `/ws-trivia`.
3. **Flujo Sin Bucles:** Cada clic en el panel emite una actualización que se distribuye a OBS de forma inmediata, manteniendo el estado protegido mediante un control de reemisión (`isReceiving`).

---

## Configuración en OBS Studio

1. Abre **OBS Studio**.
2. En el panel de **Fuentes**, haz clic en **+** y selecciona **Navegador (Browser)**.
3. Asigna un nombre a la fuente (de momento, el programa solo acepta el nombre de `Navegador`, es para salir del paso, esto de optimizará a futuro) y presiona _Aceptar_.
4. Configura las siguientes propiedades:

| Campo                 | Valor                                                                              |
| --------------------- | ---------------------------------------------------------------------------------- |
| **URL**               | `http://localhost:5173/overlay`                                                    |
| **Ancho**             | `1920` (o la resolución de tu lienzo)                                              |
| **Alto**              | `1080` (o la resolución de tu lienzo)                                              |
| **CSS personalizado** | `body { background-color: rgba(0, 0, 0, 0); margin: 0px auto; overflow: hidden; }` |

5. Marca las opciones recomendadas:
   - **Actualizar el navegador cuando la escena se active**
6. Haz clic en **Aceptar**.

---

## Guía de Uso

1. **Crear Preguntas (`/admin`):** Ingresa a `http://localhost:5173/admin` para crear una nueva colección o añadir/editar preguntas.
2. **Transmitir en Vivo (`/panel`):** Abre `http://localhost:5173/panel` en tu navegador.
   - Haz clic sobre las alternativas (**A**, **B**, **C**, **D**) para marcar la elección del concursante.
   - Presiona **Revelar Respuesta** para mostrar si acertó (verde) o falló (rojo + verde).
   - Activa/desactiva los comodines (**50:50**, **Público**, **Llamada**).
   - Navega con los botones **Anterior** y **Siguiente**.

---

## Tecnologías

- [Vue 3](https://vuejs.org/) (Composition API)
- [TypeScript](https://www.typescriptlang.org/)
- [Pinia](https://pinia.vuejs.org/) (Gestión de estado)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [ws](https://github.com/websockets/ws) (WebSocket Server local)
- [Lucide Vue Next](https://lucide.dev/) (Iconografía)

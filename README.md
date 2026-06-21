# Waveform Studio

Proyecto mejorado de visualización 3D de audio con soporte para Vite y Webpack.

## Características

- Visualizador 3D de audio con malla animada.
- Modo en vivo usando el micrófono.
- Modo demo con animación sonora simulada.
- Control de sensibilidad para ajustar la intensidad de la onda.
- Interfaz moderna y responsiva con diseño glassmorphism.
- Soporte para Vite (`dev`, `build`) y Webpack (`dev:webpack`, `build:webpack`).

## Requisitos

- Node.js 18 o superior recomendado.
- Navegador moderno con soporte WebGL y Web Audio API.

## Instalación

Desde la carpeta del proyecto:

```bash
npm install
```

## Uso

Iniciar la aplicación con Vite:

```bash
npm run dev
```

O usar Vite explícitamente:

```bash
npm run dev:vite
```

Abrir la URL que indique el servidor (por defecto `http://localhost:5173`).

## Webpack (opcional)

Para iniciar el servidor de Webpack:

```bash
npm run dev:webpack
```

## Construcción para producción

```bash
npm run build
```

## Cómo usar

1. Haz clic en `INICIAR MICROFONO` para activar el micrófono.
2. Haz clic en `INICIAR DEMO` si no quieres usar audio real.
3. Ajusta la `Sensibilidad` para cambiar la respuesta de la onda.
4. Mueve la cámara con el ratón para explorar la escena 3D.

## Notas

- Si el navegador solicita permiso de micrófono, acepta para ver la visualización en vivo.
- En entornos sin micrófono, usa el modo demo para ver la animación.

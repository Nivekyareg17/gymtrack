# GymTrack

Aplicación web estática para registrar entrenamientos, rutinas, ejercicios y preferencias.

## Estructura

- `Index.html`, `main.js`: panel principal e historial de entrenamientos.
- `db.js`: capa única de persistencia con IndexedDB y migración desde `localStorage`.
- `tailwind-config.js`: tema común disponible antes de cargar Tailwind.
- `app.css`: estilos compartidos de navegación, tarjetas, estados vacíos y accesibilidad.
- `rutinas/`, `ejercicios/`, `progreso/`, `configuraciones/`: vistas y estilos específicos por funcionalidad.

## Ejecutar

Los módulos de JavaScript requieren un servidor local. Desde la raíz del proyecto:

```powershell
python -m http.server 4173
```

Después abre `http://127.0.0.1:4173/Index.html`.

## Datos

Los datos se guardan en IndexedDB bajo la base `gymtrack`. Al abrir la aplicación por primera vez, se migran los datos antiguos existentes en `localStorage`.

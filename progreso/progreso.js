// ==========================================
// 1. CONFIGURACIÓN DE TAILWIND CSS
// ==========================================
import { getAll, migrateLegacyData } from '../db.js';

tailwind.config = {
    darkMode: "class",
    theme: {
      extend: {
        colors: {
          "secondary-fixed": "#d8e2ff",
          "on-surface": "#dce5d9",
          "outline": "#869585",
          "surface-variant": "#2f372e",
          "surface-dim": "#0e150e",
          "on-error-container": "#ffdad6",
          "on-tertiary": "#60130d",
          "on-secondary": "#002e6a",
          "tertiary": "#ffb5ab",
          "outline-variant": "#3d4a3d",
          "on-tertiary-fixed": "#410001",
          "on-tertiary-fixed-variant": "#7f2a21",
          "tertiary-container": "#ff8b7c",
          "surface-tint": "#4ae176",
          "secondary-container": "#0566d9",
          "on-secondary-container": "#e6ecff",
          "secondary": "#adc6ff",
          "primary-fixed-dim": "#4ae176",
          "on-tertiary-container": "#76231b",
          "on-primary-fixed-variant": "#005321",
          "on-secondary-fixed-variant": "#004395",
          "primary-container": "#22c55e",
          "on-surface-variant": "#bccbb9",
          "secondary-fixed-dim": "#adc6ff",
          "tertiary-fixed": "#ffdad5",
          "on-primary": "#003915",
          "on-primary-fixed": "#002109",
          "error": "#ffb4ab",
          "surface-container": "#1a221a",
          "on-primary-container": "#004b1e",
          "surface-container-highest": "#2f372e",
          "surface-container-low": "#161d16",
          "on-error": "#690005",
          "on-secondary-fixed": "#001a42",
          "primary": "#4be277",
          "tertiary-fixed-dim": "#ffb4a9",
          "inverse-primary": "#006e2f",
          "surface": "#0e150e",
          "surface-container-high": "#242c24",
          "inverse-on-surface": "#2a322a",
          "error-container": "#93000a",
          "on-background": "#dce5d9",
          "primary-fixed": "#6bff8f",
          "background": "#0e150e"
        },
        spacing: {
          "lg": "24px", "md": "16px", "xs": "4px", "sm": "8px", "xl": "48px", "container-max": "1200px"
        },
        fontFamily: {
          "body-lg": ["Inter"], "label-sm": ["Inter"], "body-md": ["Inter"], "headline-md": ["Inter"], "display-lg": ["Inter"]
        }
      }
    }
  };

// ==========================================
// 2. LÓGICA DE DATOS Y ANIMACIONES (UI)
// ==========================================
document.addEventListener('DOMContentLoaded', async () => {

    // 1. CARGAR HISTORIAL DINÁMICO
    const historyContainer = document.getElementById('history-container');
    
    // Obtenemos los entrenamientos creados en el Dashboard (Index)
    await migrateLegacyData();
    let savedWorkouts = await getAll('workouts');

    // Si no hay datos almacenados, inyectamos unos de ejemplo
    if (!savedWorkouts || savedWorkouts.length === 0) {
        savedWorkouts = [
            { name: 'Push Day - Hypertrophy', date: 'Hoy • 08:30', duration: '65', icon: 'calendar_today', color: 'text-primary' },
            { name: 'Leg Day - Strength', date: 'Ayer • 18:00', duration: '72', icon: 'fitness_center', color: 'text-secondary' },
            { name: 'Pull Day - Back & Bi', date: 'Hace 2 días', duration: '55', icon: 'calendar_today', color: 'text-primary' },
            { name: 'Active Recovery', date: 'Hace 3 días', duration: '30', icon: 'monitor_heart', color: 'text-tertiary' }
        ];
    }

    // Renderizar las filas dinámicamente
    if (historyContainer) {
        historyContainer.innerHTML = ''; // Limpiamos el texto de "Cargando..."

        savedWorkouts.forEach(workout => {
            const row = document.createElement('div');
            // Clases para el diseño y la transición de hover
            row.className = "history-row flex items-center justify-between p-md border-b border-outline-variant transition-colors cursor-pointer hover:bg-surface-variant/50";
            
            row.innerHTML = `
                <div class="flex items-center gap-md pointer-events-none">
                    <div class="bg-primary-container/20 p-sm rounded-lg">
                        <span class="material-symbols-outlined ${workout.color || 'text-primary'}">${workout.icon || 'calendar_today'}</span>
                    </div>
                    <div>
                        <p class="font-label-md text-label-md text-on-surface">${workout.date}</p>
                        <p class="font-body-md text-body-md text-on-surface-variant">${workout.name}</p>
                    </div>
                </div>
                <div class="text-right flex items-center gap-lg pointer-events-none">
                    <div class="hidden md:block">
                        <p class="font-label-sm text-label-sm text-outline">DURACIÓN</p>
                        <p class="font-label-md text-label-md text-on-surface">${workout.duration} min</p>
                    </div>
                    <span class="material-symbols-outlined text-outline">chevron_right</span>
                </div>
            `;
            
            // Efecto "pulsar" al hacer click en la fila
            row.style.transition = 'transform 0.1s ease-out, background-color 0.2s ease';
            row.addEventListener('mousedown', () => { row.style.transform = 'scale(0.98)'; });
            row.addEventListener('mouseup', () => { row.style.transform = 'scale(1)'; });
            row.addEventListener('mouseleave', () => { row.style.transform = 'scale(1)'; });

            // Agregar al contenedor
            historyContainer.appendChild(row);
        });
    }

    // 2. ANIMACIÓN DE BARRAS DE PROGRESO MUSCULAR
    // Retrasamos un poco la ejecución para que la animación sea visible al cargar
    setTimeout(() => {
        const progressBars = document.querySelectorAll('.progress-bar-animate');
        
        progressBars.forEach(bar => {
            // Extraer el porcentaje definido en Tailwind (ej: w-[85%]) usando una expresión regular
            const targetWidthMatch = bar.className.match(/w-\[[0-9]+%\]/);
            
            if (targetWidthMatch) {
                const targetClass = targetWidthMatch[0]; // Ej: "w-[85%]"
                
                // Remover la clase estática de Tailwind para evitar conflictos
                bar.classList.remove(targetClass);
                
                // Preparar la animación por CSS en línea
                bar.style.width = '0%';
                bar.style.transition = 'width 1.2s cubic-bezier(0.4, 0, 0.2, 1)';
                
                // Extraer solo el número con el % (ej: "85%")
                const widthValue = targetClass.replace('w-[', '').replace(']', '');
                
                // Aplicar el ancho real después de un breve momento para detonar la transición
                setTimeout(() => {
                    bar.style.width = widthValue;
                }, 50);
            }
        });
    }, 150);

});

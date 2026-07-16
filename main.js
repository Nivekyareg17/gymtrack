import { clear, getAll, migrateLegacyData, remove, save } from './db.js';

tailwind.config = {
    darkMode: "class",
    theme: {
        extend: {
            "colors": {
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
                "surface-container-lowest": "#091009",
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
                "inverse-surface": "#dce5d9",
                "surface-bright": "#333b33",
                "background": "#0e150e"
            },
            "borderRadius": {
                "DEFAULT": "0.25rem",
                "lg": "0.5rem",
                "xl": "0.75rem",
                "full": "9999px"
            },
            "spacing": {
                "lg": "24px",
                "md": "16px",
                "xs": "4px",
                "base": "4px",
                "sm": "8px",
                "xl": "48px",
                "container-max": "1200px",
                "gutter": "20px"
            },
            "fontFamily": {
                "body-lg": ["Inter"],
                "label-sm": ["Inter"],
                "body-md": ["Inter"],
                "display-lg-mobile": ["Inter"],
                "label-md": ["Inter"],
                "headline-sm": ["Inter"],
                "headline-md": ["Inter"],
                "display-lg": ["Inter"]
            },
            "fontSize": {
                "body-lg": ["18px", {"lineHeight": "28px", "fontWeight": "400"}],
                "label-sm": ["12px", {"lineHeight": "16px", "letterSpacing": "0.05em", "fontWeight": "500"}],
                "body-md": ["16px", {"lineHeight": "24px", "fontWeight": "400"}],
                "display-lg-mobile": ["32px", {"lineHeight": "40px", "letterSpacing": "-0.02em", "fontWeight": "800"}],
                "label-md": ["14px", {"lineHeight": "20px", "letterSpacing": "0.01em", "fontWeight": "600"}],
                "headline-sm": ["20px", {"lineHeight": "28px", "fontWeight": "600"}],
                "headline-md": ["24px", {"lineHeight": "32px", "fontWeight": "700"}],
                "display-lg": ["48px", {"lineHeight": "56px", "letterSpacing": "-0.02em", "fontWeight": "800"}]
            }
        },
    },
};

document.addEventListener('DOMContentLoaded', async () => {
    const list = document.getElementById('workout-list');
    const modal = document.getElementById('crud-modal');
    const form = document.getElementById('crud-form');
    const idInput = document.getElementById('workout-id');
    const nameInput = document.getElementById('workout-name');
    const durationInput = document.getElementById('workout-duration');
    const caloriesInput = document.getElementById('workout-calories');
    const openButton = document.getElementById('btn-add-workout');
    const closeButton = document.getElementById('btn-close-modal');
    const clearButton = document.getElementById('btn-clear-all');
    const heroButton = document.getElementById('btn-hero-add');

    const closeModal = () => {
        modal.classList.add('hidden');
        form.reset();
        idInput.value = '';
    };
    const formatDate = (value) => new Intl.DateTimeFormat('es-CO', { dateStyle: 'medium' }).format(new Date(value));
    const render = async () => {
        const workouts = await getAll('workouts');
        workouts.sort((a, b) => new Date(b.createdAt || b.updatedAt) - new Date(a.createdAt || a.updatedAt));
        document.getElementById('metric-workouts').textContent = workouts.length;
        document.getElementById('metric-minutes').textContent = workouts.reduce((total, workout) => total + (Number(workout.duration) || 0), 0).toLocaleString('es-CO');
        document.getElementById('metric-calories').textContent = workouts.reduce((total, workout) => total + (Number(workout.calories) || 0), 0).toLocaleString('es-CO');
        list.replaceChildren();
        if (!workouts.length) {
            list.innerHTML = '<div class="empty-state rounded-xl p-xl text-center"><span class="material-symbols-outlined text-primary text-4xl">fitness_center</span><p class="mt-sm text-on-surface">Tu historial está listo para comenzar.</p><p class="mt-xs text-label-md text-on-surface-variant">Registra tu primera sesión desde el botón +.</p></div>';
            return;
        }
        workouts.forEach((workout) => {
            const item = document.createElement('article');
            item.className = 'surface-card p-md rounded-xl flex items-center justify-between gap-md transition-colors';
            const details = document.createElement('div');
            details.innerHTML = `<p class="font-label-md text-on-surface"></p><p class="text-label-sm text-on-surface-variant"></p>`;
            details.children[0].textContent = workout.name;
            details.children[1].textContent = `${workout.duration} min · ${workout.calories} kcal · ${formatDate(workout.createdAt || workout.updatedAt)}`;
            const actions = document.createElement('div');
            actions.className = 'flex gap-sm';
            const edit = document.createElement('button');
            edit.type = 'button'; edit.className = 'text-primary hover:underline'; edit.textContent = 'Editar';
            edit.addEventListener('click', () => {
                idInput.value = workout.id; nameInput.value = workout.name; durationInput.value = workout.duration; caloriesInput.value = workout.calories;
                modal.classList.remove('hidden');
            });
            const del = document.createElement('button');
            del.type = 'button'; del.className = 'text-error hover:underline'; del.textContent = 'Eliminar';
            del.addEventListener('click', async () => { if (confirm('¿Eliminar este entrenamiento?')) { await remove('workouts', workout.id); await render(); } });
            actions.append(edit, del); item.append(details, actions); list.append(item);
        });
    };

    try {
        await migrateLegacyData();
        await render();
    } catch (error) {
        console.error(error);
        list.innerHTML = '<p class="text-error text-center py-8">No se pudo abrir la base de datos del navegador.</p>';
    }
    openButton.addEventListener('click', () => modal.classList.remove('hidden'));
    heroButton.addEventListener('click', () => modal.classList.remove('hidden'));
    closeButton.addEventListener('click', closeModal);
    modal.addEventListener('click', (event) => { if (event.target === modal) closeModal(); });
    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        await save('workouts', { id: idInput.value || undefined, name: nameInput.value.trim(), duration: Number(durationInput.value), calories: Number(caloriesInput.value), createdAt: idInput.value ? undefined : new Date().toISOString() });
        closeModal(); await render();
    });
    clearButton.addEventListener('click', async () => { if (confirm('¿Borrar todo el historial?')) { await clear('workouts'); await render(); } });
});

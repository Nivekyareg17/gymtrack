// ==========================================
// 1. CONFIGURACIÓN DE TAILWIND CSS
// ==========================================
import { getAll, migrateLegacyData, replaceAll } from '../db.js';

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
          "background": "#0e150e",
          "gym-card": "#1E293B",
          "gym-border": "#334155"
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
// 2. LÓGICA CRUD PARA RUTINAS
// ==========================================
document.addEventListener('DOMContentLoaded', async () => {
    
    // Variables de UI
    const grid = document.getElementById('routines-grid');
    const modal = document.getElementById('routine-modal');
    const form = document.getElementById('routine-form');
    const btnTopAdd = document.getElementById('btn-top-add');
    const btnCloseModal = document.getElementById('btn-close-modal');
    const modalTitle = document.getElementById('modal-title');

    // Inputs del formulario
    const inputId = document.getElementById('routine-id');
    const inputName = document.getElementById('routine-name');
    const inputTag = document.getElementById('routine-tag');
    const inputExercises = document.getElementById('routine-exercises');
    const inputTheme = document.getElementById('routine-theme'); // Formato: color|icono

    // Estado inicial simulado
    const initialData = [
        { id: '1', name: 'Push Day', tag: 'Hipertrofia', color: 'primary', icon: 'bolt', exercises: '6' },
        { id: '2', name: 'Pull Day', tag: 'Fuerza', color: 'secondary', icon: 'reorder', exercises: '8' },
        { id: '3', name: 'Leg Day', tag: 'Pierna', color: 'tertiary', icon: 'layers', exercises: '5' }
    ];

    // Cargar datos (READ)
    await migrateLegacyData();
    let routines = await getAll('routines');
    if (!routines.length) {
        routines = initialData;
        saveToLocalStorage();
    }

    async function saveToLocalStorage() {
        localStorage.setItem('gymtrack_routines', JSON.stringify(routines));
        await replaceAll('routines', routines);
    }

    // Renderizar Cuadrícula
    function renderRoutines() {
        grid.innerHTML = ''; 

        // Generar Tarjetas
        routines.forEach(routine => {
            const card = document.createElement('div');
            card.className = "bg-gym-card border border-gym-border rounded-xl p-lg shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl flex flex-col h-full group";
            
            card.innerHTML = `
                <div class="flex justify-between items-start mb-md">
                    <div class="p-sm bg-${routine.color}/10 rounded-lg">
                        <span class="material-symbols-outlined text-${routine.color}">${routine.icon}</span>
                    </div>
                    <div class="flex gap-xs">
                        <span class="bg-surface-container-highest px-sm py-1 rounded text-[10px] font-bold text-${routine.color} uppercase tracking-widest">${routine.tag}</span>
                    </div>
                </div>
                <h3 class="font-headline-md text-headline-md text-on-surface mb-xs">${routine.name}</h3>
                <div class="flex items-center gap-xs text-on-surface-variant mb-xl">
                    <span class="material-symbols-outlined text-sm">exercise</span>
                    <span class="font-body-md">${routine.exercises} Ejercicios</span>
                </div>
                <div class="mt-auto flex gap-md">
                    <button class="btn-edit flex-1 bg-secondary-container text-on-secondary-container py-sm rounded-lg font-bold text-label-md hover:brightness-110 transition-colors flex items-center justify-center gap-xs" data-id="${routine.id}">
                        <span class="material-symbols-outlined text-sm">edit</span> Editar
                    </button>
                    <button class="btn-delete px-md py-sm bg-surface-container-highest text-on-surface-variant rounded-lg font-bold text-label-md hover:text-error transition-colors flex items-center justify-center" data-id="${routine.id}">
                        <span class="material-symbols-outlined text-sm">delete</span>
                    </button>
                </div>
            `;
            grid.appendChild(card);
        });

        // Generar la tarjeta "Placeholder" al final para añadir más
        const addPlaceholder = document.createElement('div');
        addPlaceholder.className = "border-2 border-dashed border-gym-border rounded-xl p-lg flex flex-col items-center justify-center text-center opacity-60 hover:opacity-100 hover:border-primary transition-all cursor-pointer group min-h-[220px]";
        addPlaceholder.addEventListener('click', () => openModal(false));
        addPlaceholder.innerHTML = `
            <div class="w-12 h-12 rounded-full bg-surface-container-highest flex items-center justify-center mb-md group-hover:bg-primary-container group-hover:text-on-primary-container transition-all">
                <span class="material-symbols-outlined">add</span>
            </div>
            <p class="font-label-md text-on-surface-variant">Nueva Rutina</p>
        `;
        grid.appendChild(addPlaceholder);

        // Asignar Eventos a botones Editar/Eliminar
        document.querySelectorAll('.btn-delete').forEach(btn => btn.addEventListener('click', handleDelete));
        document.querySelectorAll('.btn-edit').forEach(btn => btn.addEventListener('click', handleEdit));
    }

    // Modal Control
    function openModal(isEdit = false) {
        modal.classList.remove('hidden');
        modalTitle.textContent = isEdit ? 'Editar Rutina' : 'Nueva Rutina';
    }
    
    function closeModal() {
        modal.classList.add('hidden');
        form.reset();
        inputId.value = '';
    }

    // CREATE & UPDATE (Guardar)
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const id = inputId.value;
        const name = inputName.value;
        const tag = inputTag.value;
        const exercises = inputExercises.value;
        const themeVals = inputTheme.value.split('|'); // Separar color e icono
        const color = themeVals[0];
        const icon = themeVals[1];

        if (id) {
            // Actualizar existente
            const index = routines.findIndex(r => r.id === id);
            if(index > -1) {
                routines[index] = { id, name, tag, color, icon, exercises };
            }
        } else {
            // Crear nueva
            const newRoutine = {
                id: Date.now().toString(),
                name, tag, color, icon, exercises
            };
            routines.push(newRoutine); 
        }

        await saveToLocalStorage();
        renderRoutines();
        closeModal();
    });

    // UPDATE (Pre-cargar datos al abrir modal)
    function handleEdit(e) {
        const id = e.currentTarget.getAttribute('data-id');
        const routine = routines.find(r => r.id === id);
        
        if(routine) {
            inputId.value = routine.id;
            inputName.value = routine.name;
            inputTag.value = routine.tag;
            inputExercises.value = routine.exercises;
            inputTheme.value = `${routine.color}|${routine.icon}`;
            openModal(true);
        }
    }

    // DELETE (Eliminar)
    async function handleDelete(e) {
        const id = e.currentTarget.getAttribute('data-id');
        if(confirm('¿Estás seguro de que deseas eliminar esta rutina de forma permanente?')) {
            routines = routines.filter(r => r.id !== id);
            await saveToLocalStorage();
            renderRoutines();
        }
    }

    // Eventos Adicionales
    btnTopAdd.addEventListener('click', () => openModal(false));
    btnCloseModal.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
        if(e.target === modal) closeModal();
    });

    // Iniciar renderizado
    renderRoutines();
});

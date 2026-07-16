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
          "background": "#0e150e"
        },
        spacing: {
          "lg": "24px", "md": "16px", "xs": "4px", "sm": "8px", "xl": "48px", "container-max": "1200px"
        },
        fontFamily: {
          "body-lg": ["Inter"], "label-sm": ["Inter"], "body-md": ["Inter"], "headline-md": ["Inter"], "display-lg": ["Inter"], "headline-sm": ["Inter"]
        }
      }
    }
  };

// ==========================================
// 2. LÓGICA CRUD PARA EJERCICIOS
// ==========================================
document.addEventListener('DOMContentLoaded', async () => {
    
    // UI Elements
    const tbody = document.getElementById('exercises-list');
    const modal = document.getElementById('exercise-modal');
    const form = document.getElementById('exercise-form');
    const btnAdd = document.getElementById('btn-add-exercise');
    const btnCloseModal = document.getElementById('btn-close-modal');
    const modalTitle = document.getElementById('modal-title');
    const exerciseCount = document.getElementById('exercise-count');
    const totalVolumeEl = document.getElementById('total-volume');

    // Inputs
    const inputId = document.getElementById('exercise-id');
    const inputName = document.getElementById('exercise-name');
    const inputTarget = document.getElementById('exercise-target');
    const inputSets = document.getElementById('exercise-sets');
    const inputReps = document.getElementById('exercise-reps');
    const inputWeight = document.getElementById('exercise-weight');

    // Estado inicial de ejemplo (Si el localStorage está vacío)
    const initialData = [
        { id: '1', name: 'Press de Banca', target: 'Pecho / Barra', sets: 4, reps: 8, weight: '80kg', icon: 'line_weight' },
        { id: '2', name: 'Press Militar', target: 'Hombros / Barra', sets: 3, reps: 10, weight: '40kg', icon: 'fitness_center' },
        { id: '3', name: 'Fondos en Paralelas', target: 'Tríceps / Corporal', sets: 3, reps: 12, weight: 'BW', icon: 'exercise' }
    ];

    // Cargar datos
    await migrateLegacyData();
    let exercises = await getAll('exercises');
    if (!exercises.length) {
        exercises = initialData;
        saveToLocalStorage();
    }

    async function saveToLocalStorage() {
        localStorage.setItem('gymtrack_exercises_push', JSON.stringify(exercises));
        await replaceAll('exercises', exercises);
    }

    // Calcular volumen total (Ignorando 'BW' o letras, sumando solo números reales)
    function calculateVolume() {
        let volume = 0;
        exercises.forEach(ex => {
            const weightNum = parseFloat(ex.weight.replace(/[^\d.-]/g, '')) || 0;
            const sets = parseInt(ex.sets) || 0;
            const reps = parseInt(ex.reps) || 0;
            volume += (sets * reps * weightNum);
        });
        // Formatear número con comas
        totalVolumeEl.textContent = volume.toLocaleString('en-US');
    }

    // Renderizar Tabla
    function renderExercises() {
        tbody.innerHTML = ''; 

        if (exercises.length === 0) {
            tbody.innerHTML = `<tr><td colspan="5" class="text-center py-8 text-on-surface-variant">No hay ejercicios agregados.</td></tr>`;
        }

        exercises.forEach(ex => {
            const tr = document.createElement('tr');
            tr.className = "hover:bg-surface-variant/30 transition-colors group";
            
            // Decidir color de fondo del peso dependiendo de si es "BW" (Bodyweight) o kg
            const weightStyle = ex.weight.toUpperCase() === 'BW' 
                ? 'bg-surface-variant text-on-surface-variant' 
                : 'bg-primary-container/20 text-primary-fixed border border-primary/30';

            tr.innerHTML = `
                <td class="px-lg py-lg">
                    <div class="flex items-center gap-md">
                        <div class="w-12 h-12 rounded-lg bg-surface-variant flex items-center justify-center">
                            <span class="material-symbols-outlined text-primary">${ex.icon || 'fitness_center'}</span>
                        </div>
                        <div>
                            <p class="font-headline-sm text-on-surface">${ex.name}</p>
                            <p class="text-on-surface-variant text-label-sm">${ex.target}</p>
                        </div>
                    </div>
                </td>
                <td class="px-lg py-lg text-center font-headline-sm text-on-surface">${ex.sets}</td>
                <td class="px-lg py-lg text-center font-headline-sm text-on-surface">${ex.reps}</td>
                <td class="px-lg py-lg text-center">
                    <span class="inline-block px-md py-xs rounded-full font-bold ${weightStyle}">${ex.weight}</span>
                </td>
                <td class="px-lg py-lg text-right">
                    <div class="flex justify-end gap-sm opacity-0 group-hover:opacity-100 transition-opacity">
                        <button class="btn-edit w-10 h-10 rounded-full flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-primary/10 transition-colors" data-id="${ex.id}">
                            <span class="material-symbols-outlined">edit</span>
                        </button>
                        <button class="btn-delete w-10 h-10 rounded-full flex items-center justify-center text-on-surface-variant hover:text-error hover:bg-error/10 transition-colors" data-id="${ex.id}">
                            <span class="material-symbols-outlined">delete</span>
                        </button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });

        // Actualizar textos y métricas
        exerciseCount.textContent = `Mostrando ${exercises.length} ejercicios`;
        calculateVolume();

        // Asignar Eventos a botones
        document.querySelectorAll('.btn-delete').forEach(btn => btn.addEventListener('click', handleDelete));
        document.querySelectorAll('.btn-edit').forEach(btn => btn.addEventListener('click', handleEdit));
    }

    // Control del Modal
    function openModal(isEdit = false) {
        modal.classList.remove('hidden');
        modalTitle.textContent = isEdit ? 'Editar Ejercicio' : 'Agregar Ejercicio';
    }
    
    function closeModal() {
        modal.classList.add('hidden');
        form.reset();
        inputId.value = '';
    }

    // CREATE & UPDATE (Guardar Formulario)
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const id = inputId.value;
        const name = inputName.value;
        const target = inputTarget.value;
        const sets = inputSets.value;
        const reps = inputReps.value;
        const weight = inputWeight.value;

        if (id) {
            // Actualizar
            const index = exercises.findIndex(e => e.id === id);
            if(index > -1) {
                exercises[index] = { ...exercises[index], name, target, sets, reps, weight };
            }
        } else {
            // Crear
            exercises.push({
                id: Date.now().toString(),
                name, target, sets, reps, weight,
                icon: 'fitness_center' // Ícono por defecto
            }); 
        }

        await saveToLocalStorage();
        renderExercises();
        closeModal();
    });

    // UPDATE (Pre-cargar datos al editar)
    function handleEdit(e) {
        const id = e.currentTarget.getAttribute('data-id');
        const ex = exercises.find(e => e.id === id);
        
        if(ex) {
            inputId.value = ex.id;
            inputName.value = ex.name;
            inputTarget.value = ex.target;
            inputSets.value = ex.sets;
            inputReps.value = ex.reps;
            inputWeight.value = ex.weight;
            openModal(true);
        }
    }

    // DELETE (Borrar registro)
    async function handleDelete(e) {
        const id = e.currentTarget.getAttribute('data-id');
        if(confirm('¿Seguro que deseas eliminar este ejercicio de la rutina?')) {
            exercises = exercises.filter(e => e.id !== id);
            await saveToLocalStorage();
            renderExercises();
        }
    }

    // Eventos Globales
    btnAdd.addEventListener('click', () => openModal(false));
    btnCloseModal.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
        // Cerrar si se hace click fuera del formulario
        if(e.target === modal) closeModal();
    });

    // Inicializar la tabla al cargar la página
    renderExercises();
});

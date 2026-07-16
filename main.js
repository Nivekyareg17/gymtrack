// ==========================================
// 1. CONFIGURACIÓN DE TAILWIND CSS
// ==========================================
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
// 2. LÓGICA CRUD PARA ENTRENAMIENTOS
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    
    // Variables de UI
    const workoutList = document.getElementById('workout-list');
    const modal = document.getElementById('crud-modal');
    const form = document.getElementById('crud-form');
    const btnAdd = document.getElementById('btn-add-workout');
    const btnClose = document.getElementById('btn-close-modal');
    const btnClearAll = document.getElementById('btn-clear-all');
    const modalTitle = document.getElementById('modal-title');

    // Inputs del formulario
    const inputId = document.getElementById('workout-id');
    const inputName = document.getElementById('workout-name');
    const inputDuration = document.getElementById('workout-duration');
    const inputCalories = document.getElementById('workout-calories');

    // Estado inicial (Datos simulados la primera vez)
    const initialData = [
        { id: '1', name: 'Pierna y Glúteo', date: 'Lunes • 18:30', duration: '65', calories: '480', icon: 'fitness_center', color: 'text-primary' },
        { id: '2', name: 'Pull Day', date: 'Miércoles • 07:15', duration: '50', calories: '320', icon: 'fitness_center', color: 'text-secondary' },
        { id: '3', name: 'Cardio Hiit', date: 'Viernes • 19:00', duration: '30', calories: '290', icon: 'fitness_center', color: 'text-tertiary' }
    ];

    // Cargar datos de LocalStorage (C = CREATE / R = READ)
    let workouts = JSON.parse(localStorage.getItem('gymtrack_workouts'));
    if (!workouts) {
        workouts = initialData;
        saveToLocalStorage();
    }

    // Guardar en Storage
    function saveToLocalStorage() {
        localStorage.setItem('gymtrack_workouts', JSON.stringify(workouts));
    }

    // READ: Renderizar la lista
    function renderWorkouts() {
        workoutList.innerHTML = ''; // Limpiar lista
        
        if (workouts.length === 0) {
            workoutList.innerHTML = `<p class="text-on-surface-variant text-center py-4">No hay entrenamientos recientes. ¡Agrega uno nuevo!</p>`;
            return;
        }

        workouts.forEach(workout => {
            const el = document.createElement('div');
            el.className = "bg-surface-container-low p-md flex items-center justify-between rounded-xl border border-outline-variant/30 hover:border-primary/50 transition-colors group";
            el.innerHTML = `
                <div class="flex items-center gap-md">
                    <div class="w-12 h-12 bg-surface-container-highest rounded-lg flex items-center justify-center">
                        <span class="material-symbols-outlined ${workout.color || 'text-primary'}" style="font-variation-settings: 'FILL' 1;">${workout.icon || 'fitness_center'}</span>
                    </div>
                    <div>
                        <h4 class="font-body-lg text-on-surface">${workout.name}</h4>
                        <p class="font-label-sm text-on-surface-variant">${workout.date}</p>
                    </div>
                </div>
                <div class="text-right flex items-center gap-md">
                    <div class="hidden sm:block text-left">
                        <p class="font-label-md text-on-surface">${workout.duration} min</p>
                        <p class="font-label-sm text-on-surface-variant">Duración</p>
                    </div>
                    <div class="hidden sm:block text-left">
                        <p class="font-label-md text-primary">${workout.calories} kcal</p>
                        <p class="font-label-sm text-on-surface-variant">Energía</p>
                    </div>
                    <!-- Botones de Acción -->
                    <div class="opacity-0 group-hover:opacity-100 transition-opacity flex gap-2 ml-4">
                        <button class="btn-edit text-on-surface-variant hover:text-primary transition-colors" data-id="${workout.id}">
                            <span class="material-symbols-outlined text-[20px]">edit</span>
                        </button>
                        <button class="btn-delete text-on-surface-variant hover:text-error transition-colors" data-id="${workout.id}">
                            <span class="material-symbols-outlined text-[20px]">delete</span>
                        </button>
                    </div>
                </div>
            `;
            workoutList.appendChild(el);
        });

        // Asignar Eventos a los nuevos botones
        document.querySelectorAll('.btn-delete').forEach(btn => btn.addEventListener('click', handleDelete));
        document.querySelectorAll('.btn-edit').forEach(btn => btn.addEventListener('click', handleEdit));
    }

    // MODAL CONTROL
    function openModal(isEdit = false) {
        modal.classList.remove('hidden');
        modalTitle.textContent = isEdit ? 'Editar Entrenamiento' : 'Agregar Entrenamiento';
    }
    
    function closeModal() {
        modal.classList.add('hidden');
        form.reset();
        inputId.value = '';
    }

    // CREATE & UPDATE: Submit form
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const id = inputId.value;
        const name = inputName.value;
        const duration = inputDuration.value;
        const calories = inputCalories.value;
        
        // Fecha simulada actual
        const today = new Date();
        const dateString = `Hoy • ${today.getHours().toString().padStart(2, '0')}:${today.getMinutes().toString().padStart(2, '0')}`;

        if (id) {
            // Update
            const index = workouts.findIndex(w => w.id === id);
            if(index > -1) {
                workouts[index].name = name;
                workouts[index].duration = duration;
                workouts[index].calories = calories;
            }
        } else {
            // Create
            const newWorkout = {
                id: Date.now().toString(),
                name: name,
                date: dateString,
                duration: duration,
                calories: calories,
                icon: 'fitness_center',
                color: 'text-primary'
            };
            // Agregar al inicio del arreglo
            workouts.unshift(newWorkout); 
        }

        saveToLocalStorage();
        renderWorkouts();
        closeModal();
    });

    // EDIT function (Pre-carga de datos)
    function handleEdit(e) {
        const id = e.currentTarget.getAttribute('data-id');
        const workout = workouts.find(w => w.id === id);
        
        if(workout) {
            inputId.value = workout.id;
            inputName.value = workout.name;
            inputDuration.value = workout.duration;
            inputCalories.value = workout.calories;
            openModal(true);
        }
    }

    // DELETE function
    function handleDelete(e) {
        const id = e.currentTarget.getAttribute('data-id');
        if(confirm('¿Estás seguro de que deseas eliminar este entrenamiento?')) {
            workouts = workouts.filter(w => w.id !== id);
            saveToLocalStorage();
            renderWorkouts();
        }
    }

    // EVENT LISTENERS
    btnAdd.addEventListener('click', () => openModal(false));
    btnClose.addEventListener('click', closeModal);
    btnClearAll.addEventListener('click', () => {
        if(confirm('¿Borrar todos los entrenamientos?')){
            workouts = [];
            saveToLocalStorage();
            renderWorkouts();
        }
    });

    // Cerrar modal haciendo clic afuera
    modal.addEventListener('click', (e) => {
        if(e.target === modal) closeModal();
    });

    // Iniciar
    renderWorkouts();
});
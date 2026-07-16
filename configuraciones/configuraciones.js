// ==========================================
// 1. CONFIGURACIÓN DE TAILWIND CSS
// ==========================================
import { clear, get, migrateLegacyData, save } from '../db.js';

tailwind.config = {
    darkMode: "class",
    theme: {
        extend: {
            "colors": {
                "tertiary": "#ffb5ab", "on-secondary-fixed-variant": "#004395", "error-container": "#93000a",
                "primary-fixed": "#6bff8f", "on-error-container": "#ffdad6", "secondary-container": "#0566d9",
                "inverse-on-surface": "#2a322a", "on-surface": "#dce5d9", "tertiary-fixed": "#ffdad5",
                "surface-variant": "#2f372e", "on-primary-fixed-variant": "#005321", "inverse-surface": "#dce5d9",
                "on-secondary-fixed": "#001a42", "surface": "#0e150e", "primary-fixed-dim": "#4ae176",
                "outline-variant": "#3d4a3d", "inverse-primary": "#006e2f", "on-secondary": "#002e6a",
                "on-primary": "#003915", "surface-container-low": "#161d16", "surface-container-high": "#242c24",
                "on-tertiary": "#60130d", "background": "#0e150e", "on-tertiary-fixed": "#410001",
                "surface-tint": "#4ae176", "on-primary-container": "#004b1e", "secondary-fixed": "#d8e2ff",
                "surface-container-highest": "#2f372e", "outline": "#869585", "secondary-fixed-dim": "#adc6ff",
                "secondary": "#adc6ff", "on-tertiary-fixed-variant": "#7f2a21", "on-secondary-container": "#e6ecff",
                "surface-dim": "#0e150e", "on-tertiary-container": "#76231b", "primary-container": "#22c55e",
                "on-background": "#dce5d9", "surface-container": "#1a221a", "on-surface-variant": "#bccbb9",
                "surface-bright": "#333b33", "on-error": "#690005", "error": "#ffb4ab", "primary": "#4be277",
                "tertiary-fixed-dim": "#ffb4a9", "surface-container-lowest": "#091009", "on-primary-fixed": "#002109",
                "tertiary-container": "#ff8b7c"
            },
            "borderRadius": { "DEFAULT": "0.25rem", "lg": "0.5rem", "xl": "0.75rem", "full": "9999px" },
            "spacing": { "sm": "8px", "lg": "24px", "container-max": "1200px", "xs": "4px", "md": "16px", "xl": "48px", "gutter": "20px", "base": "4px" },
            "fontFamily": { "display-lg-mobile": ["Inter"], "body-lg": ["Inter"], "label-md": ["Inter"], "headline-sm": ["Inter"], "body-md": ["Inter"], "headline-md": ["Inter"], "display-lg": ["Inter"], "label-sm": ["Inter"] }
        }
    }
};

// ==========================================
// 2. LÓGICA DE CONFIGURACIÓN Y PERFIL
// ==========================================
document.addEventListener('DOMContentLoaded', async () => {

    // --- Referencias UI Preferencias ---
    const btnKg = document.getElementById('btn-unit-kg');
    const btnLb = document.getElementById('btn-unit-lb');
    const selectRest = document.getElementById('select-rest');
    const toggleSound = document.getElementById('toggle-sound');
    const togglePublic = document.getElementById('toggle-public');
    const toggleDark = document.getElementById('toggle-dark');
    const rangeFont = document.getElementById('range-font');
    const labelFontSize = document.getElementById('label-font-size');
    const appBody = document.getElementById('app-body');
    const btnLogout = document.getElementById('btn-logout');

    // --- Referencias UI Perfil ---
    const btnEditProfile = document.getElementById('btn-edit-profile');
    const btnChangePhoto = document.getElementById('btn-change-photo'); // Botón de camarita
    const modalProfile = document.getElementById('profile-modal');
    const formProfile = document.getElementById('profile-form');
    const btnCloseProfile = document.getElementById('btn-close-profile');
    
    const inputName = document.getElementById('input-profile-name');
    const inputEmail = document.getElementById('input-profile-email');
    const inputTitle = document.getElementById('input-profile-title');
    const inputImg = document.getElementById('input-profile-img'); // Input de archivo

    // Elementos donde se muestra el perfil en la pantalla
    const displayName = document.getElementById('display-name');
    const displayEmail = document.getElementById('display-email');
    const sidebarName = document.getElementById('sidebar-name');
    const sidebarTitle = document.getElementById('sidebar-title');
    const logoutEmailText = document.getElementById('logout-email-text');
    
    // Imágenes
    const displayProfileImg = document.getElementById('display-profile-img');
    const sidebarProfileImg = document.getElementById('sidebar-profile-img');

    // --- ESTADO BASE ---
    await migrateLegacyData();
    let settings = await get('settings', 'current') || {
        unit: 'kg', restTime: '90s', sound: true, public: false, darkMode: true, fontSize: '2'
    };

    let userProfile = await get('profile', 'current') || {
        name: 'Alex Rivera', 
        email: 'alex.rivera_performance@gymtrack.com', 
        title: 'Pro Member',
        // Imagen por defecto
        imgUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA21S8rDQ8GZmz5FUMUobVHzBi_UZsP72zoQsi4TAg8S9alnSfjVv9TtI2PjOIs9Q-LTkadzDymBN0a1eHEz61-NOPRZnzB6qni3wYkDS5GvRmTsyIP_MIPy-TWiwGGJKfRaN3N7UcmUX61Xu-CHpvfg7fGTa6ITOqYfMroqW6PysVTOPCJdmSr16O4vG3_IYkKle55E-CLyDVJ7A1VGTvhlaLnEiXT8UAbzDyEQoXI38SjDRq6E_gg6cOn8mQ6t8TzXkdLsBWoOw'
    };

    let tempImgBase64 = null; // Variable temporal para la nueva foto

    // --- FUNCIONES DE GUARDADO Y ACTUALIZACIÓN ---
    async function saveSettings() {
        localStorage.setItem('gymtrack_settings', JSON.stringify(settings));
        await save('settings', { ...settings, id: 'current' });
    }

    async function saveProfile() {
        localStorage.setItem('gymtrack_profile', JSON.stringify(userProfile));
        await save('profile', { ...userProfile, id: 'current' });
    }

    function applyProfileToUI() {
        // Actualizar Textos
        displayName.textContent = userProfile.name;
        displayEmail.textContent = userProfile.email;
        sidebarName.textContent = userProfile.name;
        sidebarTitle.textContent = userProfile.title;
        logoutEmailText.textContent = `Logueado como ${userProfile.email.split('@')[0]}`;
        
        // Actualizar Fotos
        if(userProfile.imgUrl) {
            displayProfileImg.src = userProfile.imgUrl;
            sidebarProfileImg.src = userProfile.imgUrl;
        }
    }

    function applySettingsToUI() {
        // Unidades
        if (settings.unit === 'kg') {
            btnKg.className = "px-md py-1 rounded-md font-label-md transition-colors bg-primary text-on-primary";
            btnLb.className = "px-md py-1 rounded-md font-label-md transition-colors text-on-surface-variant hover:text-on-surface";
        } else {
            btnLb.className = "px-md py-1 rounded-md font-label-md transition-colors bg-primary text-on-primary";
            btnKg.className = "px-md py-1 rounded-md font-label-md transition-colors text-on-surface-variant hover:text-on-surface";
        }

        // Toggles y Select
        selectRest.value = settings.restTime;
        toggleSound.checked = settings.sound;
        togglePublic.checked = settings.public;
        toggleDark.checked = settings.darkMode;
        
        // Modo Oscuro
        if(settings.darkMode) {
            document.documentElement.classList.add('dark');
            appBody.classList.remove('bg-white', 'text-black');
        } else {
            document.documentElement.classList.remove('dark');
            appBody.classList.add('bg-white', 'text-black');
        }

        // Fuente
        rangeFont.value = settings.fontSize;
        updateFontSizeLabel(settings.fontSize);
    }

    function updateFontSizeLabel(value) {
        if (value === '1') {
            labelFontSize.textContent = "Pequeño";
            document.documentElement.style.fontSize = "14px";
        } else if (value === '2') {
            labelFontSize.textContent = "Normal";
            document.documentElement.style.fontSize = "16px";
        } else if (value === '3') {
            labelFontSize.textContent = "Grande";
            document.documentElement.style.fontSize = "18px";
        }
    }

    // --- EVENTOS DEL MODAL DE PERFIL ---
    function openProfileModal() {
        inputName.value = userProfile.name;
        inputEmail.value = userProfile.email;
        inputTitle.value = userProfile.title;
        inputImg.value = ''; // Limpiar el input de foto previo
        tempImgBase64 = null; // Reiniciar temporal
        modalProfile.classList.remove('hidden');
    }

    btnEditProfile.addEventListener('click', openProfileModal);
    btnChangePhoto.addEventListener('click', openProfileModal); // La camarita abre el modal

    btnCloseProfile.addEventListener('click', () => {
        modalProfile.classList.add('hidden');
    });

    // Lector de Archivos (Convertir imagen a Base64)
    inputImg.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(event) {
                tempImgBase64 = event.target.result;
            };
            reader.readAsDataURL(file);
        }
    });

    formProfile.addEventListener('submit', (e) => {
        e.preventDefault();
        
        userProfile.name = inputName.value;
        userProfile.email = inputEmail.value;
        userProfile.title = inputTitle.value;
        
        // Si subieron una nueva foto, actualizarla
        if (tempImgBase64) {
            userProfile.imgUrl = tempImgBase64;
        }
        
        saveProfile();
        applyProfileToUI();
        modalProfile.classList.add('hidden');
    });

    // --- EVENTOS DE CONFIGURACIÓN ---
    btnKg.addEventListener('click', () => { settings.unit = 'kg'; saveSettings(); applySettingsToUI(); });
    btnLb.addEventListener('click', () => { settings.unit = 'lb'; saveSettings(); applySettingsToUI(); });
    selectRest.addEventListener('change', (e) => { settings.restTime = e.target.value; saveSettings(); });
    toggleSound.addEventListener('change', (e) => { settings.sound = e.target.checked; saveSettings(); });
    togglePublic.addEventListener('change', (e) => { settings.public = e.target.checked; saveSettings(); });
    toggleDark.addEventListener('change', (e) => { settings.darkMode = e.target.checked; saveSettings(); applySettingsToUI(); });
    
    rangeFont.addEventListener('input', (e) => {
        settings.fontSize = e.target.value;
        saveSettings();
        updateFontSizeLabel(e.target.value);
    });

    // Cerrar sesión
    btnLogout.addEventListener('click', async () => {
        if (confirm('¿Cerrar sesión? Esto reiniciará la configuración visual.')) {
            localStorage.clear();
            await Promise.all(['workouts', 'routines', 'exercises', 'settings', 'profile'].map(clear));
            window.location.reload();
        }
    });

    // INICIALIZACIÓN
    applyProfileToUI();
    applySettingsToUI();
});

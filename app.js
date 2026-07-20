// Función para abrir el modal
function openModal() {
    document.getElementById('taskModal').style.display = 'flex';
}

// Función para cerrar el modal y limpiar el formulario
function closeModal() {
    document.getElementById('taskModal').style.display = 'none';
    document.getElementById('addTaskForm').reset();
}

// RESTRECCIÓN DE FECHA: Bloquear días anteriores a hoy al cargar la página
document.addEventListener('DOMContentLoaded', function() {
    const taskDateInput = document.getElementById('taskDate');
    const hoy = new Date();
    
    // Obtener año, mes y día en formato local ISO (YYYY-MM-DD)
    const yyyy = hoy.getFullYear();
    const mm = String(hoy.getMonth() + 1).padStart(2, '0');
    const dd = String(hoy.getDate()).padStart(2, '0');
    
    const fechaMinima = `${yyyy}-${mm}-${dd}`;
    taskDateInput.min = fechaMinima; // Asigna el límite mínimo al input
});

// Lógica principal unificada para agregar la tarea
document.getElementById('addTaskForm').addEventListener('submit', function(event) {
    // Evita que la página se recargue al enviar el formulario
    event.preventDefault();

    // 1. Obtener los valores ingresados por el usuario
    const taskNameInput = document.getElementById('taskName').value.trim();
    const taskTagInput = document.getElementById('taskTag').value.trim();
    const taskDateInput = document.getElementById('taskDate').value;

    // Validar que el nombre no esté vacío
    if (taskNameInput === '') return;

    // 2. Crear el elemento <li> para la nueva tarea
    const newTaskLi = document.createElement('li');
    
    // Si tus estilos usan flexbox para alinear la etiqueta a la derecha, 
    // añadimos un contenedor interno para agrupar el texto y la fecha
    newTaskLi.innerHTML = `
        <div class="task-info" style="display: flex; flex-direction: column; gap: 4px;">
            <strong class="task-title">${taskNameInput}</strong>
            <small class="task-deadline" style="color: #6c757d; font-size: 0.85em;">📅 Vence: ${taskDateInput}</small>
        </div>
    `;

    // 3. Crear y agregar la etiqueta <span> si el usuario escribió una
    if (taskTagInput !== '') {
        const tagSpan = document.createElement('span');
        tagSpan.className = 'tag';
        tagSpan.textContent = taskTagInput;
        
        // Agregar el span dentro del li (quedará al lado del div de información)
        newTaskLi.appendChild(tagSpan);
    }

    // 4. Agregar la nueva tarea a la columna "Pendientes"
    const pendingList = document.getElementById('pending');
    pendingList.appendChild(newTaskLi);

    // 5. Cerrar y limpiar el modal
    closeModal();
});

document.getElementById('addTaskForm').addEventListener('submit', function(event) {
    event.preventDefault();

    const taskNameInput = document.getElementById('taskName').value.trim();
    const taskTagInput = document.getElementById('taskTag').value.trim();
    const taskDateInput = document.getElementById('taskDate').value; // Capturamos la fecha

    if (taskNameInput === '') return;

    const newTaskLi = document.createElement('li');
    
    // Creamos un contenedor para el texto y la fecha
    newTaskLi.innerHTML = `
        <div>
            <strong>${taskNameInput}</strong><br>
            <small style="color: var(--gray);">📅 Vence: ${taskDateInput}</small>
        </div>
    `;

    // Agregar la etiqueta si existe
    if (taskTagInput !== '') {
        const tagSpan = document.createElement('span');
        tagSpan.className = 'tag';
        tagSpan.textContent = taskTagInput;
        newTaskLi.appendChild(tagSpan);
    }

    document.getElementById('pending').appendChild(newTaskLi);
    closeModal();
});
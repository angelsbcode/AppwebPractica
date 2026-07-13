// Función para abrir el modal
function openModal() {
    document.getElementById('taskModal').style.display = 'block';
}

// Función para cerrar el modal y limpiar el formulario
function closeModal() {
    document.getElementById('taskModal').style.display = 'none';
    document.getElementById('addTaskForm').reset();
}

// Lógica principal para agregar la tarea
document.getElementById('addTaskForm').addEventListener('submit', function(event) {
    // Evita que la página se recargue al enviar el formulario
    event.preventDefault();

    // 1. Obtener los valores ingresados por el usuario
    const taskNameInput = document.getElementById('taskName').value.trim();
    const taskTagInput = document.getElementById('taskTag').value.trim();

    // Validar que el nombre no esté vacío (respaldo por si falla el "required" del HTML)
    if (taskNameInput === '') return;

    // 2. Crear el elemento <li> para la nueva tarea
    const newTaskLi = document.createElement('li');
    newTaskLi.textContent = taskNameInput + ' '; // Espacio extra para separar la etiqueta

    // 3. Crear la etiqueta <span> si el usuario escribió una
    if (taskTagInput !== '') {
        const tagSpan = document.createElement('span');
        tagSpan.className = 'tag';
        tagSpan.textContent = taskTagInput;
        
        // Agregar el span dentro del li
        newTaskLi.appendChild(tagSpan);
    }

    // 4. Agregar la nueva tarea a la columna "Pendientes"
    const pendingList = document.getElementById('pending');
    pendingList.appendChild(newTaskLi);

    // 5. Cerrar el modal (esto también limpia los campos gracias a la función closeModal)
    closeModal();
});

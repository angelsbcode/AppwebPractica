// ====== CONSTANTES Y ELEMENTOS DEL DOM ======
const taskModal = document.getElementById('taskModal');
const addTaskForm = document.getElementById('addTaskForm');
const pendingList = document.getElementById('pending');
const postponedList = document.getElementById('postponed'); 
const completedList = document.getElementById('completed');

// ====== CONTROL DEL MODAL & RESTRICCIÓN DE FECHA ======
function openModal() {
    taskModal.style.display = 'flex';
}

function closeModal() {
    taskModal.style.display = 'none';
    addTaskForm.reset();
}

document.addEventListener('DOMContentLoaded', function() {
    const taskDateInput = document.getElementById('taskDate');
    if (taskDateInput) {
        const hoy = new Date();
        const yyyy = hoy.getFullYear();
        const mm = String(hoy.getMonth() + 1).padStart(2, '0');
        const dd = String(hoy.getDate()).padStart(2, '0');
        taskDateInput.min = `${yyyy}-${mm}-${dd}`;
    }
    updateTaskCounters(); // Conteo inicial al cargar la página
});

// ====== LÓGICA PARA AGREGAR TAREAS (UNIFICADA) ======
addTaskForm.addEventListener('submit', function(event) {
    event.preventDefault();

    const taskNameInput = document.getElementById('taskName').value.trim();
    const taskTagInput = document.getElementById('taskTag').value.trim();
    const taskDateInput = document.getElementById('taskDate').value;

    if (taskNameInput === '') return;

    // Crear el elemento de la tarea
    const newTaskLi = document.createElement('li');
    
    // Inyectamos la estructura correcta con los botones de acción iniciales de "Pendientes"
    newTaskLi.innerHTML = `
        <div class="task-info">
            <strong class="task-title">${taskNameInput}</strong>
            <small style="color: var(--gray); display: block; margin-top: 4px;">📅 Vence: ${taskDateInput || 'Sin fecha'}</small>
            ${taskTagInput !== '' ? `<span class="tag" style="margin-top: 6px; display: inline-block;">${taskTagInput}</span>` : ''}
        </div>
        <div class="task-actions" style="display: flex; gap: 6px;">
            <button class="btn-action btn-to-postponed" title="Posponer tarea">⏳</button>
            <button class="btn-action btn-to-complete" title="Marcar como completada">✓</button>
            <button class="btn-action btn-edit" title="Editar tarea">✏️</button>
            <button class="btn-action btn-delete" title="Eliminar tarea">🗑️</button>
        </div>
    `;

    // Por defecto, entra a la lista de pendientes
    pendingList.appendChild(newTaskLi);
    closeModal();
    updateTaskCounters();
});

// ====== LÓGICA PARA ACTUALIZAR Y ELIMINAR (DELEGACIÓN DE EVENTOS) ======
document.addEventListener('click', function(event) {
    const target = event.target;

    // 1. ELIMINAR TAREA
    if (target.classList.contains('btn-delete')) {
        const taskItem = target.closest('li');
        if (taskItem && confirm('¿Estás seguro de que deseas eliminar esta tarea?')) {
            taskItem.remove();
            updateTaskCounters();
        }
        return; 
    }

    // 2. ACTUALIZAR: EDITAR TEXTO Y FECHA
    if (target.classList.contains('btn-edit')) {
        const taskItem = target.closest('li');
        if (taskItem) {
            const titleEl = taskItem.querySelector('.task-title');
            const nuevoTitulo = prompt('Editar el título de la tarea:', titleEl.textContent);
            if (nuevoTitulo && nuevoTitulo.trim() !== '') {
                titleEl.textContent = nuevoTitulo.trim();
            }
        }
        return;
    }

    // 3. ACTUALIZAR SELECCIÓN DE DESTINO (CONTROL DE COLUMNAS)
    const taskItem = target.closest('li');
    if (!taskItem) return;

    const actionsContainer = taskItem.querySelector('.task-actions');
    if (!actionsContainer) return; // Protección por si no encuentra el contenedor de botones

    // ACCIÓN A: MOVER A POSPUESTOS (Desde Pendientes)
    if (target.classList.contains('btn-to-postponed')) {
        if (postponedList) {
            actionsContainer.innerHTML = `
                <button class="btn-action btn-to-pending" title="Regresar a Pendientes">↩️</button>
                <button class="btn-action btn-to-complete" title="Marcar como completada">✓</button>
                <button class="btn-action btn-edit" title="Editar tarea">✏️</button>
                <button class="btn-action btn-delete" title="Eliminar tarea">🗑️</button>
            `;
            taskItem.classList.remove('done');
            postponedList.appendChild(taskItem);
        }
    }

    // ACCIÓN B: REGRESAR A PENDIENTES (Desde Pospuestos)
    else if (target.classList.contains('btn-to-pending')) {
        if (pendingList) {
            actionsContainer.innerHTML = `
                <button class="btn-action btn-to-postponed" title="Posponer tarea">⏳</button>
                <button class="btn-action btn-to-complete" title="Marcar como completada">✓</button>
                <button class="btn-action btn-edit" title="Editar tarea">✏️</button>
                <button class="btn-action btn-delete" title="Eliminar tarea">🗑️</button>
            `;
            taskItem.classList.remove('done');
            pendingList.appendChild(taskItem);
        }
    }

    // ACCIÓN C: MARCAR COMO COMPLETADO (Desde Pendientes o Pospuestos)
    else if (target.classList.contains('btn-to-complete')) {
        if (completedList) {
            // Regla estricta: Se eliminan botones de movimiento y edición, solo queda borrar
            actionsContainer.innerHTML = `
                <button class="btn-action btn-delete" title="Eliminar tarea">🗑️</button>
            `;
            taskItem.classList.add('done'); 
            completedList.appendChild(taskItem);
        }
    }

    // Programador 4: Actualizar contador siempre al final de mover
    updateTaskCounters();
});

// ====== CONTADORES DE TAREAS DINÁMICOS ======
function updateTaskCounters() {
    // 1. Obtener la cantidad de elementos li en cada contenedor
    const totalPending = pendingList ? pendingList.children.length : 0;
    const totalPostponed = postponedList ? postponedList.children.length : 0;
    const totalCompleted = completedList ? completedList.children.length : 0;

    // 2. Actualizar los elementos de los encabezados de las columnas
    const pendingCountEl = document.getElementById('pending-count');
    const postponedCountEl = document.getElementById('postponed-count');
    const completedHeaderEl = document.getElementById('completed-count-header');

    if (pendingCountEl) pendingCountEl.textContent = totalPending;
    if (postponedCountEl) postponedCountEl.textContent = totalPostponed;
    if (completedHeaderEl) completedHeaderEl.textContent = totalCompleted;

    // 3. Actualizar el contador global inferior en la sección focus-box
    const globalCompletedCountEl = document.getElementById('completed-count');
    if (globalCompletedCountEl) {
        globalCompletedCountEl.textContent = totalCompleted;
    }
}
// ====== CONSTANTES Y ELEMENTOS DEL DOM ======
const taskModal = document.getElementById('taskModal');
const addTaskForm = document.getElementById('addTaskForm');
const pendingList = document.getElementById('pending');
const postponedList = document.getElementById('postponed'); 
const completedList = document.getElementById('completed');

// Novedad: Esta variable nos dirá si estamos creando una tarea nueva (null) o editando una existente
let currentEditItem = null; 

// ====== CONTROL DEL MODAL & RESTRICCIÓN DE FECHA ======
function openModal(isEdit = false) {
    taskModal.style.display = 'flex';
    document.getElementById('modalTitle').textContent = isEdit ? 'Editar Tarea' : 'Agregar Tarea';
}

function closeModal() {
    taskModal.style.display = 'none';
    addTaskForm.reset();
    currentEditItem = null; // Limpiamos la variable al cerrar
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
    updateTaskCounters(); 
});

// ====== LÓGICA DE GUARDADO (CREAR NUEVA O ACTUALIZAR EXISTENTE) ======
addTaskForm.addEventListener('submit', function(event) {
    event.preventDefault();

    const taskNameInput = document.getElementById('taskName').value.trim();
    const taskPriorityInput = document.getElementById('taskPriority').value;
    const taskDateInput = document.getElementById('taskDate').value;

    if (taskNameInput === '') return;

    // Asignar la clase CSS correcta según la urgencia elegida
    let priorityClass = '';
    if (taskPriorityInput === 'Baja') priorityClass = 'tag-baja';
    if (taskPriorityInput === 'Media') priorityClass = 'tag-media';
    if (taskPriorityInput === 'Alta') priorityClass = 'tag-alta';
    if (taskPriorityInput === 'Urgente') priorityClass = 'tag-urgente';

    // HTML de la información (Excluyendo botones, para poder reutilizarlo)
    const taskInfoHTML = `
        <div class="task-info">
            <strong class="task-title">${taskNameInput}</strong>
            <div class="task-meta" style="display: flex; gap: 10px; align-items: center; margin-top: 8px;">
                <span class="tag ${priorityClass}">${taskPriorityInput}</span>
                <small class="task-date" style="color: var(--gray);">📅 Vence: ${taskDateInput || 'Sin fecha'}</small>
            </div>
        </div>
    `;

    if (currentEditItem) {
        // MODO EDICIÓN: Actualizamos solo el HTML de la información y mantenemos sus botones actuales
        const actionsHTML = currentEditItem.querySelector('.task-actions').outerHTML;
        currentEditItem.innerHTML = taskInfoHTML + actionsHTML;
    } else {
        // MODO CREACIÓN: Creamos el <li> desde cero con los botones de "Pendientes"
        const newTaskLi = document.createElement('li');
        newTaskLi.innerHTML = `
            ${taskInfoHTML}
            <div class="task-actions">
                <button class="btn-action btn-to-postponed" title="Posponer tarea">⏳</button>
                <button class="btn-action btn-to-complete" title="Marcar como completada">✓</button>
                <button class="btn-action btn-edit" title="Editar tarea">✏️</button>
                <button class="btn-action btn-delete" title="Eliminar tarea">🗑️</button>
            </div>
        `;
        pendingList.appendChild(newTaskLi);
    }

    closeModal();
    updateTaskCounters();
});

// ====== LÓGICA PARA ACTUALIZAR, ELIMINAR Y MOVER (DELEGACIÓN DE EVENTOS) ======
document.addEventListener('click', function(event) {
    const target = event.target;
    const taskItem = target.closest('li');
    if (!taskItem) return;

    // 1. ELIMINAR TAREA
    if (target.classList.contains('btn-delete')) {
        if (confirm('¿Estás seguro de que deseas eliminar esta tarea?')) {
            taskItem.remove();
            updateTaskCounters();
        }
        return; 
    }

    // 2. ABRIR EDICIÓN DE TAREA
    if (target.classList.contains('btn-edit')) {
        // Extraemos los valores actuales de la tarjeta
        const titleText = taskItem.querySelector('.task-title').textContent;
        const tagEl = taskItem.querySelector('.tag');
        const dateEl = taskItem.querySelector('.task-date');
        
        const priorityText = tagEl ? tagEl.textContent : '';
        
        let dateText = '';
        if (dateEl) {
            // Extraer solo la fecha de "📅 Vence: YYYY-MM-DD"
            const parts = dateEl.textContent.split(': ');
            if (parts.length > 1) dateText = parts[1].trim();
            if (dateText === 'Sin fecha') dateText = '';
        }

        // Llenamos el formulario del modal
        document.getElementById('taskName').value = titleText;
        document.getElementById('taskPriority').value = priorityText;
        document.getElementById('taskDate').value = dateText;

        // Guardamos la referencia de la tarea que estamos editando y abrimos el modal
        currentEditItem = taskItem;
        openModal(true);
        return;
    }

    // 3. MOVER ENTRE COLUMNAS
    const actionsContainer = taskItem.querySelector('.task-actions');
    if (!actionsContainer) return;

    if (target.classList.contains('btn-to-postponed') && postponedList) {
        actionsContainer.innerHTML = `
            <button class="btn-action btn-to-pending" title="Regresar a Pendientes">↩️</button>
            <button class="btn-action btn-to-complete" title="Marcar como completada">✓</button>
            <button class="btn-action btn-edit" title="Editar tarea">✏️</button>
            <button class="btn-action btn-delete" title="Eliminar tarea">🗑️</button>
        `;
        taskItem.classList.remove('done');
        postponedList.appendChild(taskItem);
    }
    else if (target.classList.contains('btn-to-pending') && pendingList) {
        actionsContainer.innerHTML = `
            <button class="btn-action btn-to-postponed" title="Posponer tarea">⏳</button>
            <button class="btn-action btn-to-complete" title="Marcar como completada">✓</button>
            <button class="btn-action btn-edit" title="Editar tarea">✏️</button>
            <button class="btn-action btn-delete" title="Eliminar tarea">🗑️</button>
        `;
        taskItem.classList.remove('done');
        pendingList.appendChild(taskItem);
    }
    else if (target.classList.contains('btn-to-complete') && completedList) {
        actionsContainer.innerHTML = `
            <button class="btn-action btn-delete" title="Eliminar tarea">🗑️</button>
        `;
        taskItem.classList.add('done'); 
        completedList.appendChild(taskItem);
    }

    updateTaskCounters();
});

// ====== CONTADORES DE TAREAS DINÁMICOS ======
function updateTaskCounters() {
    const totalPending = pendingList ? pendingList.children.length : 0;
    const totalPostponed = postponedList ? postponedList.children.length : 0;
    const totalCompleted = completedList ? completedList.children.length : 0;

    const pendingCountEl = document.getElementById('pending-count');
    const postponedCountEl = document.getElementById('postponed-count');
    const completedHeaderEl = document.getElementById('completed-count-header');

    if (pendingCountEl) pendingCountEl.textContent = totalPending;
    if (postponedCountEl) postponedCountEl.textContent = totalPostponed;
    if (completedHeaderEl) completedHeaderEl.textContent = totalCompleted;

    const globalCompletedCountEl = document.getElementById('completed-count');
    if (globalCompletedCountEl) globalCompletedCountEl.textContent = totalCompleted;
}
const API_BASE_URL = 'http://localhost:3000';
const API_ENDPOINTS = {
  tasks: `${API_BASE_URL}/task`,
  websocket: `${API_BASE_URL}/task`,
};

let tasks = [];
let socket = null;
let isConnected = false;

const elements = {
  addTaskForm: document.getElementById('addTaskForm'),
  taskTitle: document.getElementById('taskTitle'),
  taskDescription: document.getElementById('taskDescription'),
  addSpinner: document.getElementById('addSpinner'),
  titleError: document.getElementById('titleError'),
  descriptionError: document.getElementById('descriptionError'),

  taskList: document.getElementById('taskList'),
  loadingTasks: document.getElementById('loadingTasks'),
  noTasks: document.getElementById('noTasks'),
  totalCount: document.getElementById('totalCount'),
  pendingCount: document.getElementById('pendingCount'),
  completedCount: document.getElementById('completedCount'),

  toast: document.getElementById('toast'),
  toastMessage: document.getElementById('toastMessage'),
  toastClose: document.getElementById('toastClose'),
  connectionStatus: document.getElementById('connectionStatus'),
};

document.addEventListener('DOMContentLoaded', () => {
  initializeApp();
  setupEventListeners();
  initializeWebSocket();
});

function initializeApp() {
  loadTasks();
}

function setupEventListeners() {
  elements.addTaskForm.addEventListener('submit', handleAddTask);

  elements.toastClose.addEventListener('click', hideToast);
}

function initializeWebSocket() {
  try {
    socket = io(API_ENDPOINTS.websocket, {
      transports: ['websocket', 'polling'],
    });

    socket.on('connect', () => {
      console.log('Connected to WebSocket');
      isConnected = true;
      updateConnectionStatus(true);
      showToast('Conectado en tiempo real', 'success');
    });

    socket.on('disconnect', () => {
      console.log('Disconnected from WebSocket');
      isConnected = false;
      updateConnectionStatus(false);
      showToast('Conexión perdida', 'warning');
    });

    socket.on('connect_error', (error) => {
      console.error('WebSocket connection error:', error);
      isConnected = false;
      updateConnectionStatus(false);
    });

    socket.on('task.created', (task) => {
      console.log('New task created:', task);
      tasks.unshift(task);
      renderTasks();
      updateTaskCounts();
      showToast(`Nueva tarea: "${task.title}"`, 'success');
    });

    socket.on('task.updated', (taskUpdate) => {
      console.log('Task updated:', taskUpdate);
      const index = tasks.findIndex((t) => t.id === taskUpdate.id);
      if (index !== -1) {
        tasks[index].status = taskUpdate.status;
        renderTasks();
        updateTaskCounts();
        showToast(
          `Estado actualizado a: ${taskUpdate.status === 'completada' ? 'Completada' : 'Pendiente'}`,
          'success',
        );
      }
    });

    socket.on('task.deleted', (data) => {
      console.log('Task deleted:', data);
      tasks = tasks.filter((t) => t.id !== data.id);
      renderTasks();
      updateTaskCounts();
      showToast('Tarea eliminada', 'success');
    });
  } catch (error) {
    console.error('Error initializing WebSocket:', error);
    updateConnectionStatus(false);
  }
}

function updateConnectionStatus(connected) {
  const statusIndicator = elements.connectionStatus.querySelector('.status-indicator');
  const statusText = elements.connectionStatus.querySelector('.status-text');

  if (connected) {
    statusIndicator.className = 'status-indicator online';
    statusText.textContent = 'Conectado';
  } else {
    statusIndicator.className = 'status-indicator offline';
    statusText.textContent = 'Desconectado';
  }
}

async function apiRequest(url, options = {}) {
  try {
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    const response = await fetch(url, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || `Error ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error('API error:', error);
    throw error;
  }
}

async function loadTasks() {
  try {
    elements.loadingTasks.style.display = 'flex';
    elements.noTasks.style.display = 'none';

    const response = await apiRequest(API_ENDPOINTS.tasks);
    tasks = response.data || [];

    renderTasks();
    updateTaskCounts();
  } catch (error) {
    console.error('Error loading tasks:', error);
    showToast('Error al cargar las tareas', 'error');
  } finally {
    elements.loadingTasks.style.display = 'none';
  }
}

async function createTask(taskData) {
  const response = await apiRequest(API_ENDPOINTS.tasks, {
    method: 'POST',
    body: JSON.stringify(taskData),
  });
  return response.data;
}

async function updateTask(id, taskData) {
  const response = await apiRequest(`${API_ENDPOINTS.tasks}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(taskData),
  });
  return response.data;
}

async function deleteTask(id) {
  await apiRequest(`${API_ENDPOINTS.tasks}/${id}`, {
    method: 'DELETE',
  });
}

async function handleAddTask(e) {
  e.preventDefault();

  const formData = new FormData(e.target);
  const taskData = {
    title: formData.get('title').trim(),
    description: formData.get('description').trim() || null,
  };

  if (!validateTaskData(taskData)) {
    return;
  }

  try {
    setButtonLoading(e.target.querySelector('button[type="submit"]'), true);

    const newTask = await createTask(taskData);

    e.target.reset();
    clearErrors();

    showToast('Task added successfully', 'success');
  } catch (error) {
    console.error('Error creating task:', error);
    handleApiError(error);
  } finally {
    setButtonLoading(e.target.querySelector('button[type="submit"]'), false);
  }
}


async function handleDeleteTask(taskId, taskTitle) {
  if (!confirm(`¿Estás seguro de que quieres eliminar la tarea "${taskTitle}"?`)) {
    return;
  }

  try {
    await deleteTask(taskId);

    showToast('Tarea eliminada exitosamente', 'success');
  } catch (error) {
    console.error('Error deleting task:', error);
    handleApiError(error);
  }
}

async function handleToggleTask(taskId, currentStatus) {
  const newStatus = currentStatus === 'pendiente' ? 'completada' : 'pendiente';

  try {
    await updateTask(taskId, { status: newStatus });
  } catch (error) {
    console.error('Error updating task:', error);
    handleApiError(error);

    const checkbox = document.querySelector(`[data-task-id="${taskId}"]`);
    if (checkbox) {
      checkbox.checked = currentStatus === 'completada';
    }
  }
}

function renderTasks() {
  if (tasks.length === 0) {
    elements.taskList.innerHTML = '';
    elements.noTasks.style.display = 'block';
    return;
  }

  elements.noTasks.style.display = 'none';

  elements.taskList.innerHTML = tasks.sort((a, b) => b.id - a.id).map((task) => createTaskHTML(task)).join('');

  attachTaskEventListeners();
}

function createTaskHTML(task) {
  const isCompleted = task.status === 'completada';
  const formattedDate = new Date(task.createdAt).toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return `
    <div class="task-item ${isCompleted ? 'completed' : ''}" data-task-id="${task.id}">
      <div class="task-header">
        <input 
          type="checkbox" 
          class="task-checkbox" 
          ${isCompleted ? 'checked' : ''}
          data-task-id="${task.id}"
          data-current-status="${task.status}"
        >
        <div class="task-content">
          <div class="task-title">${escapeHtml(task.title)}</div>
          ${task.description ? `<div class="task-description">${escapeHtml(task.description)}</div>` : ''}
          <div class="task-meta">
            <div>
              <span class="task-status ${task.status}">
                ${task.status === 'completada' ? '✅' : '⏳'} 
                ${task.status === 'completada' ? 'Completada' : 'Pendiente'}
              </span>
              <span style="margin-left: 8px;">Creada: ${formattedDate}</span>
            </div>
            <div class="task-actions">
              <button class="task-btn delete" data-task-id="${task.id}" data-task-title="${escapeHtml(task.title)}">
                🗑️ Eliminar
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function attachTaskEventListeners() {
  document.querySelectorAll('.task-checkbox').forEach((checkbox) => {
    checkbox.addEventListener('change', (e) => {
      const taskId = parseInt(e.target.dataset.taskId);
      const currentStatus = e.target.dataset.currentStatus;
      handleToggleTask(taskId, currentStatus);
    });
  });

  document.querySelectorAll('.task-btn.delete').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const taskId = parseInt(e.target.dataset.taskId);
      const taskTitle = e.target.dataset.taskTitle;
      handleDeleteTask(taskId, taskTitle);
    });
  });
}

function updateTaskCounts() {
  const total = tasks.length;
  const pending = tasks.filter((t) => t.status === 'pendiente').length;
  const completed = tasks.filter((t) => t.status === 'completada').length;

  elements.totalCount.textContent = total;
  elements.pendingCount.textContent = pending;
  elements.completedCount.textContent = completed;
}

function showToast(message, type = 'success') {
  elements.toastMessage.textContent = message;
  elements.toast.className = `toast ${type}`;
  elements.toast.classList.add('show');

  setTimeout(() => {
    hideToast();
  }, 5000);
}

function hideToast() {
  elements.toast.classList.remove('show');
}

function setButtonLoading(button, loading) {
  const spinner = button.querySelector('.spinner');
  const text = button.querySelector('.btn-text');

  if (loading) {
    button.disabled = true;
    spinner.style.display = 'block';
    text.style.opacity = '0.7';
  } else {
    button.disabled = false;
    spinner.style.display = 'none';
    text.style.opacity = '1';
  }
}

function validateTaskData(taskData) {
  clearErrors();
  let isValid = true;

  if (!taskData.title || taskData.title.length === 0) {
    showFieldError('titleError', 'El título es requerido');
    isValid = false;
  } else if (taskData.title.length > 100) {
    showFieldError('titleError', 'El título debe tener menos de 100 caracteres');
    isValid = false;
  }

  if (taskData.description && taskData.description.length > 500) {
    showFieldError('descriptionError', 'La descripción debe tener menos de 500 caracteres');
    isValid = false;
  }

  return isValid;
}

function showFieldError(fieldId, message) {
  const errorElement = elements[fieldId];
  if (errorElement) {
    errorElement.textContent = message;
    errorElement.classList.add('show');
  }
}

function clearErrors() {
  elements.titleError.classList.remove('show');
  elements.descriptionError.classList.remove('show');
}

function handleApiError(error) {
  if (error.message.includes('Datos de entrada inválidos')) {
    showToast('Por favor, verifica los datos ingresados', 'error');
  } else if (error.message.includes('404')) {
    showToast('Tarea no encontrada', 'error');
  } else if (error.message.includes('Failed to fetch')) {
    showToast('Error de conexión. Verifica que el servidor esté funcionando', 'error');
  } else {
    showToast(error.message || 'Error inesperado', 'error');
  }
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

window.TaskApp = {
  loadTasks,
  tasks,
  socket,
  isConnected,
};

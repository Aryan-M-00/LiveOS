const {
  contextBridge,
  ipcRenderer
} = require('electron');

contextBridge.exposeInMainWorld(
  'liveOS',
  {

    getSessions: async () => {
      return await ipcRenderer.invoke('get-sessions');
    },

    onCurrentActivity: (callback) => {
      ipcRenderer.on(
        'current-activity',
        (_, data) => {
          callback(data);
        }
      );
    },

    getTasks: () => ipcRenderer.invoke('get-tasks'),
    createTask: (task) => ipcRenderer.invoke('create-task', task),
    updateTask: (id, task) => ipcRenderer.invoke('update-task', id, task),
    deleteTask: (id) => ipcRenderer.invoke('delete-task', id),

    getTaskSteps: (taskId) => ipcRenderer.invoke('get-task-steps', taskId),
    createTaskStep: (taskId, title) =>
      ipcRenderer.invoke('create-task-step', taskId, title),
    updateTaskStep: (id, updates) =>
      ipcRenderer.invoke('update-task-step', id, updates),
    deleteTaskStep: (id) => ipcRenderer.invoke('delete-task-step', id),
    reorderTaskSteps: (taskId, orderedIds) =>
      ipcRenderer.invoke('reorder-task-steps', taskId, orderedIds),

    getConstraints: () => ipcRenderer.invoke('get-constraints'),
    createConstraint: (constraint) =>
      ipcRenderer.invoke('create-constraint', constraint),
    updateConstraint: (id, constraint) =>
      ipcRenderer.invoke('update-constraint', id, constraint),
    deleteConstraint: (id) => ipcRenderer.invoke('delete-constraint', id),

    getEnergyPreferences: () => ipcRenderer.invoke('get-energy-preferences'),
    saveEnergyPreferences: (preferences) =>
      ipcRenderer.invoke('save-energy-preferences', preferences),

  }
);

import axiosClient from './axiosClient';

export const fetchTasksApi = async (params = {}) => {
  const cleanParams = {};

  if (params.status && params.status !== 'all') {
    cleanParams.status = params.status;
  }
  if (params.priority && params.priority !== 'all') {
    cleanParams.priority = params.priority;
  }
  if (params.search && params.search.trim()) {
    cleanParams.search = params.search.trim();
  }
  if (params.sort) {
    cleanParams.sort = params.sort;
  }

  const { data } = await axiosClient.get('/tasks', { params: cleanParams });
  return data;
};

export const createTaskApi = async (payload) => {
  const { data } = await axiosClient.post('/tasks', payload);
  return data;
};

export const updateTaskApi = async (taskId, payload) => {
  const { data } = await axiosClient.put(`/tasks/${taskId}`, payload);
  return data;
};

export const toggleTaskStatusApi = async (taskId) => {
  const { data } = await axiosClient.patch(`/tasks/${taskId}/toggle`);
  return data;
};

export const deleteTaskApi = async (taskId) => {
  const { data } = await axiosClient.delete(`/tasks/${taskId}`);
  return data;
};

import axios from 'axios';
import { loadingManager } from './loadingManager';

// axios.defaults.baseURL = import.meta.env.BASE_URL || '/';
const backendUrl = import.meta.env.VITE_BACKEND_URL;
if (backendUrl && !backendUrl.includes('localhost') && !backendUrl.includes('127.0.0.1')) {
  axios.defaults.baseURL = backendUrl.replace(/\/api\/?$/, '') + '/';
} else {
  axios.defaults.baseURL = import.meta.env.VITE_BASE || '/';
}

const isTrackedApiRequest = (config) => {
  if (config?.skipGlobalLoader) return false;

  const rawUrl = config?.url || '';
  const base = config?.baseURL || '';
  const combined = `${base}${rawUrl}`;

  return combined.includes('/api/');
};

const trackRequest = (config) => {
  if (!isTrackedApiRequest(config)) return config;
  loadingManager.start();
  return { ...config, __globalLoaderTracked: true };
};

const untrackRequest = (config) => {
  if (config?.__globalLoaderTracked) {
    loadingManager.end();
  }
};

axios.interceptors.request.use(
  (config) => trackRequest(config),
  (error) => {
    loadingManager.end();
    return Promise.reject(error);
  },
);

axios.interceptors.response.use(
  (response) => {
    untrackRequest(response.config);
    return response;
  },
  (error) => {
    untrackRequest(error.config);
    return Promise.reject(error);
  },
);

export default axios;

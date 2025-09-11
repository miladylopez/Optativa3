import axios from 'axios';
import { toast } from 'react-toastify';

// URL base de la API - usa la variable de entorno o el localhost por defecto
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Crear instancia de axios
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para requests - agregar token si existe
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para responses - manejar errores globalmente (MODIFICADO)
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Token expirado o inválido - SOLO para desarrollo/demostración
      const token = localStorage.getItem('token');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      
      // SOLUCIÓN TEMPORAL: No redirigir automáticamente
      console.warn('Error 401 detectado - Redirección deshabilitada para desarrollo');
      
      // Mostrar toast informativo pero NO redirigir
      toast.info('Sesión no válida. Usando modo demostración.', {
        autoClose: 3000,
      });
      
      /* 
       * COMENTADO TEMPORALMENTE PARA DESARROLLO:
       * window.location.href = '/login';
       * toast.error('Sesión expirada. Por favor inicia sesión nuevamente.');
       */
    }
    return Promise.reject(error);
  }
);

// Servicios para Aspirantes
export const aspirantesService = {
  // Crear nuevo aspirante
  crear: async (aspiranteData) => {
    try {
      const response = await api.post('/aspirantes', aspiranteData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Obtener todos los aspirantes
  obtenerTodos: async () => {
    try {
      const response = await api.get('/aspirantes');
      return response.data;
    } catch (error) {
      // SOLUCIÓN TEMPORAL: Devolver datos de ejemplo en desarrollo
      if (error.response?.status === 401 || error.code === 'ERR_NETWORK') {
        console.warn('Backend no disponible - Usando datos de demostración');
        return [
          {
            _id: '1',
            nombres: 'Juan',
            apellidos: 'Pérez',
            programa: 'Medicina',
            estado: 'pendiente',
            fechaRegistro: new Date()
          },
          {
            _id: '2', 
            nombres: 'María',
            apellidos: 'González',
            programa: 'Derecho',
            estado: 'revision',
            fechaRegistro: new Date()
          }
        ];
      }
      throw error.response?.data || error;
    }
  },

  // Obtener aspirante por ID
  obtenerPorId: async (id) => {
    try {
      const response = await api.get(`/aspirantes/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Actualizar aspirante
  actualizar: async (id, datosActualizados) => {
    try {
      const response = await api.put(`/aspirantes/${id}`, datosActualizados);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Subir documento
  subirDocumento: async (id, archivo, tipo, observaciones = '') => {
    try {
      const formData = new FormData();
      formData.append('documento', archivo);
      formData.append('tipo', tipo);
      formData.append('observaciones', observaciones);

      const response = await api.post(`/aspirantes/${id}/documentos`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  }
};

// Servicios de Autenticación
export const authService = {
  // Login
  login: async (credentials) => {
    try {
      const response = await api.post('/auth/login', credentials);
      
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.usuario));
      }
      
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Logout
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  },

  // Verificar si está autenticado
  isAuthenticated: () => {
    return !!localStorage.getItem('token');
  },

  // Obtener usuario actual
  getCurrentUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  // Obtener token
  getToken: () => {
    return localStorage.getItem('token');
  }
};

// Servicios para Admisiones
export const admisionesService = {
  // Obtener aspirantes con filtros
  obtenerAspirantes: async (filtros = {}) => {
    try {
      const response = await api.get('/admisiones/aspirantes', { params: filtros });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Métodos para métricas
  obtenerMetricas: async () => {
    try {
      const response = await api.get('/admisiones/metricas');
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  obtenerMetricasFiltradas: async (filtros = {}) => {
    try {
      const response = await api.get('/admisiones/metricas/filtradas', { params: filtros });
      return response.data;
    } catch (error) {
      // SOLUCIÓN TEMPORAL: Devolver datos de ejemplo para métricas
      if (error.response?.status === 401 || error.code === 'ERR_NETWORK') {
        console.warn('Backend no disponible - Usando métricas de demostración');
        return {
          totalInscripciones: 1248,
          tasaAceptacion: 42.5,
          ingresos: 248750,
          proyeccionDias: 18,
          inscripcionesMeta: 2000,
          ingresosMeta: 400000,
          tasaAceptacionMeta: 45,
          tendenciaDiaria: [18, 22, 25, 20, 28, 32, 40, 35, 38, 42, 45, 38, 40, 42, 45, 48, 50, 52, 48, 45, 50, 52, 55, 50, 48, 52, 55, 58, 60, 62]
        };
      }
      throw error.response?.data || error;
    }
  },

  obtenerDistribucionProgramas: async () => {
    try {
      const response = await api.get('/admisiones/metricas/programas');
      return response.data;
    } catch (error) {
      // SOLUCIÓN TEMPORAL: Devolver datos de ejemplo
      if (error.response?.status === 401 || error.code === 'ERR_NETWORK') {
        return [
          { programa: 'Medicina', cantidad: 450 },
          { programa: 'Derecho', cantidad: 320 },
          { programa: 'Ingeniería', cantidad: 280 },
          { programa: 'Administración', cantidad: 150 },
          { programa: 'Otros', cantidad: 48 }
        ];
      }
      throw error.response?.data || error;
    }
  },

  obtenerDistribucionEstados: async () => {
    try {
      const response = await api.get('/admisiones/metricas/estados');
      return response.data;
    } catch (error) {
      // SOLUCIÓN TEMPORAL: Devolver datos de ejemplo
      if (error.response?.status === 401 || error.code === 'ERR_NETWORK') {
        return [
          { estado: 'Pendiente', cantidad: 248 },
          { estado: 'En revisión', cantidad: 180 },
          { estado: 'Aceptado', cantidad: 530 },
          { estado: 'Rechazado', cantidad: 290 }
        ];
      }
      throw error.response?.data || error;
    }
  },

  obtenerEstadisticas: async () => {
    try {
      const response = await api.get('/admisiones/metricas/estadisticas');
      return response.data;
    } catch (error) {
      // SOLUCIÓN TEMPORAL: Devolver datos de ejemplo
      if (error.response?.status === 401 || error.code === 'ERR_NETWORK') {
        return {
          progresoSemanas: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4', 'Sem 5', 'Sem 6', 'Sem 7', 'Sem 8'],
          progresoReal: [120, 260, 450, 610, 780, 950, 1120, 1248],
          progresoMeta: [150, 300, 450, 600, 750, 900, 1050, 1200]
        };
      }
      throw error.response?.data || error;
    }
  },

  // Cambiar estado de aspirante
  cambiarEstado: async (id, nuevoEstado) => {
    try {
      const response = await api.put(`/admisiones/aspirantes/${id}/estado`, { estado: nuevoEstado });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Verificar documentación
  verificarDocumentacion: async (id, observaciones = '') => {
    try {
      const response = await api.put(`/admisiones/aspirantes/${id}/documentacion`, { observaciones });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  }
};

// Servicios para Coordinadores
export const coordinadoresService = {
  // Obtener aspirantes para entrevista
  obtenerAspirantesEntrevista: async () => {
    try {
      const response = await api.get('/coordinadores/aspirantes');
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Agendar entrevista
  agendarEntrevista: async (id, fecha, hora, modalidad, enlace = '') => {
    try {
      const response = await api.post(`/coordinadores/aspirantes/${id}/entrevista`, {
        fecha,
        hora,
        modalidad,
        enlace
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Evaluar entrevista
  evaluarEntrevista: async (id, calificacion, observaciones, resultado) => {
    try {
      const response = await api.put(`/coordinadores/aspirantes/${id}/evaluacion`, {
        calificacion,
        observaciones,
        resultado
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  }
};

// Función para probar conexión con el backend
export const testConnection = async () => {
  try {
    const response = await api.get('/test');
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export default api;
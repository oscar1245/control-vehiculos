import api from './api';

// Obtener todos los documentos
export const getDocumentos = async () => {
    const response = await api.get('/documentos');
    return response.data;
};

// Obtener documentos por vehículo
export const getDocumentosByVehiculo = async (vehiculo_id) => {
    const response = await api.get(`/documentos/vehiculo/${vehiculo_id}`);
    return response.data;
};

// Obtener documentos por vencer
export const getDocumentosPorVencer = async () => {
    const response = await api.get('/documentos/por-vencer');
    return response.data;
};

// Obtener documentos vencidos
export const getDocumentosVencidos = async () => {
    const response = await api.get('/documentos/vencidos');
    return response.data;
};

// Obtener tipos de documentos
export const getTiposDocumentos = async () => {
    const response = await api.get('/documentos/tipos');
    return response.data;
};

// Obtener estadísticas
export const getEstadisticasDocumentos = async () => {
    const response = await api.get('/documentos/estadisticas');
    return response.data;
};

// Obtener documento por ID
export const getDocumentoById = async (id) => {
    const response = await api.get(`/documentos/${id}`);
    return response.data;
};

// Crear documento CON ARCHIVO
export const createDocumento = async (documento) => {
    const formData = new FormData();
    
    Object.keys(documento).forEach(key => {
        if (documento[key] !== null && documento[key] !== undefined && documento[key] !== '') {
            if (key === 'archivo' && documento[key]) {
                formData.append('archivo', documento[key]);
            } else {
                formData.append(key, documento[key]);
            }
        }
    });
    
    const response = await api.post('/documentos', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    return response.data;
};

// Actualizar documento CON ARCHIVO
export const updateDocumento = async (id, documento) => {
    const formData = new FormData();
    
    Object.keys(documento).forEach(key => {
        if (documento[key] !== null && documento[key] !== undefined && documento[key] !== '') {
            if (key === 'archivo' && documento[key]) {
                formData.append('archivo', documento[key]);
            } else {
                formData.append(key, documento[key]);
            }
        }
    });
    
    const response = await api.put(`/documentos/${id}`, formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    return response.data;
};

// Eliminar documento
export const deleteDocumento = async (id) => {
    const response = await api.delete(`/documentos/${id}`);
    return response.data;
};
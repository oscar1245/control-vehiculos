import api from './api';

export const getMantenimientos = async () => {
    const response = await api.get('/mantenimientos');
    return response.data;
};

export const getMantenimientoById = async (id) => {
    const response = await api.get(`/mantenimientos/${id}`);
    return response.data;
};

export const getMantenimientosByVehiculo = async (vehiculo_id) => {
    const response = await api.get(`/mantenimientos/vehiculo/${vehiculo_id}`);
    return response.data;
};

export const createMantenimiento = async (mantenimiento) => {
    const formData = new FormData();
    
    // Agregar todos los campos al FormData
    Object.keys(mantenimiento).forEach(key => {
        if (mantenimiento[key] !== null && mantenimiento[key] !== undefined && mantenimiento[key] !== '') {
            if (key === 'comprobante' && mantenimiento[key]) {
                formData.append('comprobante', mantenimiento[key]);
                console.log('Adjuntando archivo:', mantenimiento[key].name);
            } else {
                formData.append(key, mantenimiento[key]);
            }
        }
    });
    
    // Verificar que el FormData tiene el archivo
    for (let pair of formData.entries()) {
        console.log(pair[0], pair[1]);
    }
    
    const response = await api.post('/mantenimientos', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    return response.data;
};

export const updateMantenimiento = async (id, mantenimiento) => {
    const formData = new FormData();
    Object.keys(mantenimiento).forEach(key => {
        if (mantenimiento[key] !== null && mantenimiento[key] !== undefined) {
            if (key === 'comprobante' && mantenimiento[key]) {
                formData.append('comprobante', mantenimiento[key]);
            } else {
                formData.append(key, mantenimiento[key]);
            }
        }
    });
    
    const response = await api.put(`/mantenimientos/${id}`, formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    return response.data;
};

export const deleteMantenimiento = async (id) => {
    const response = await api.delete(`/mantenimientos/${id}`);
    return response.data;
};

export const getAlertasMantenimiento = async () => {
    const response = await api.get('/mantenimientos/alertas');
    return response.data;
};

export const getEstadisticasMantenimiento = async () => {
    const response = await api.get('/mantenimientos/estadisticas');
    return response.data;
};
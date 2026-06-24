import api from './api';

export const getEstadisticas = async () => {
    const response = await api.get('/dashboard/estadisticas');
    return response.data;
};

export const getIngresosPorMes = async () => {
    const response = await api.get('/dashboard/ingresos-por-mes');
    return response.data;
};

export const getGastosPorMes = async () => {
    const response = await api.get('/dashboard/gastos-por-mes');
    return response.data;
};

export const getGastosPorCategoria = async () => {
    const response = await api.get('/dashboard/gastos-por-categoria');
    return response.data;
};

export const getVehiculosTop = async () => {
    const response = await api.get('/dashboard/vehiculos-top');
    return response.data;
};

export const getAlertasRecientes = async () => {
    const response = await api.get('/dashboard/alertas');
    return response.data;
};

export const getComparativoIngresosGastos = async () => {
    const response = await api.get('/dashboard/comparativo');
    return response.data;
};

export const getRendimientoVehiculos = async () => {
    const response = await api.get('/dashboard/rendimiento-vehiculos');
    return response.data;
};

export const getActividadSemanal = async () => {
    const response = await api.get('/dashboard/actividad-semanal');
    return response.data;
};

export const getTendenciasCostos = async () => {
    const response = await api.get('/dashboard/tendencias-costos');
    return response.data;
};

export const getKPIs = async () => {
    const response = await api.get('/dashboard/kpis');
    return response.data;
};
export const getConsumoCombustible = async () => {
    const response = await api.get('/dashboard/consumo-combustible');
    return response.data;
};

export const getTendenciaPrecios = async () => {
    const response = await api.get('/dashboard/tendencia-precios');
    return response.data;
};

export const getRendimientoCombustible = async () => {
    const response = await api.get('/dashboard/rendimiento-combustible');
    return response.data;
};

export const getResumenCombustible = async () => {
    const response = await api.get('/dashboard/resumen-combustible');
    return response.data;
};
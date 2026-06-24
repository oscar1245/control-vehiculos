export const formatearNumero = (numero) => {
    if (numero === undefined || numero === null) return '$0';
    let num = typeof numero === 'string' ? parseFloat(numero) : numero;
    if (isNaN(num)) return '$0';
    return '$' + num.toLocaleString('es-CO');
};

export const formatearFecha = (fecha) => {
    if (!fecha) return '-';
    return new Date(fecha).toLocaleDateString('es-CO');
};
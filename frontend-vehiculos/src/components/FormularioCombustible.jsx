import React, { useState, useEffect } from 'react';
import { createCarga, updateCarga } from '../services/combustibleService';

function FormularioCombustible({ carga, vehiculos, conductores, onCargaGuardada, onCancelar }) {
    const [formData, setFormData] = useState({
        vehiculo_id: carga?.vehiculo_id || '',
        conductor_id: carga?.conductor_id || '',
        fecha: carga?.fecha || new Date().toISOString().split('T')[0],
        kilometraje: carga?.kilometraje || '',
        galones: carga?.galones || '',
        precio_galon: carga?.precio_galon || '',
        valor_total: carga?.valor_total || '',
        tipo_combustible: carga?.tipo_combustible || 'Corriente',
        estacion_servicio: carga?.estacion_servicio || '',
        numero_factura: carga?.numero_factura || '',
        observaciones: carga?.observaciones || '',
        factura: null
    });
    const [vehiculoSeleccionado, setVehiculoSeleccionado] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (formData.vehiculo_id) {
            const vehiculo = vehiculos.find(v => v.id === parseInt(formData.vehiculo_id));
            setVehiculoSeleccionado(vehiculo);
            if (vehiculo && !carga) {
                setFormData(prev => ({
                    ...prev,
                    kilometraje: vehiculo.kilometraje_actual || ''
                }));
            }
        }
    }, [formData.vehiculo_id, vehiculos, carga]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        
        if (name === 'galones' || name === 'precio_galon') {
            const galones = name === 'galones' ? parseFloat(value) || 0 : parseFloat(formData.galones) || 0;
            const precio = name === 'precio_galon' ? parseFloat(value) || 0 : parseFloat(formData.precio_galon) || 0;
            const total = galones * precio;
            setFormData(prev => ({ ...prev, valor_total: total.toFixed(2) }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!formData.vehiculo_id) {
            alert('Seleccione un vehículo');
            return;
        }
        if (!formData.fecha) {
            alert('Ingrese la fecha');
            return;
        }
        if (!formData.galones || formData.galones <= 0) {
            alert('Ingrese una cantidad válida de galones');
            return;
        }
        
        setLoading(true);
        try {
            if (carga?.id) {
                await updateCarga(carga.id, formData);
                alert('Carga actualizada exitosamente');
            } else {
                await createCarga(formData);
                alert('Carga registrada exitosamente');
            }
            onCargaGuardada();
        } catch (error) {
            console.error('Error:', error);
            alert('Error al guardar la carga');
        }
        setLoading(false);
    };

    return (
        <div className="modal">
            <div className="modal-content combustible-modal">
                <div className="modal-header">
                    <h2>{carga ? '✏️ Editar Carga de Combustible' : '⛽ Nueva Carga de Combustible'}</h2>
                    <button className="btn-cerrar-modal" onClick={onCancelar}>✖</button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="form-combustible-grid">
                        {/* Vehículo */}
                        <div className="campo">
                            <label>🚗 Vehículo *</label>
                            <select
                                name="vehiculo_id"
                                value={formData.vehiculo_id}
                                onChange={handleChange}
                                required
                                className="campo-select"
                            >
                                <option value="">Seleccione un vehículo</option>
                                {vehiculos.map(v => (
                                    <option key={v.id} value={v.id}>
                                        {v.placa} - {v.marca} {v.linea}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Conductor */}
                        <div className="campo">
                            <label>👤 Conductor</label>
                            <select
                                name="conductor_id"
                                value={formData.conductor_id}
                                onChange={handleChange}
                                className="campo-select"
                            >
                                <option value="">Seleccione un conductor</option>
                                {conductores.map(c => (
                                    <option key={c.id} value={c.id}>
                                        {c.nombre} - {c.cedula}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Fecha */}
                        <div className="campo">
                            <label>📅 Fecha *</label>
                            <input
                                type="date"
                                name="fecha"
                                value={formData.fecha}
                                onChange={handleChange}
                                required
                                className="campo-input"
                            />
                        </div>

                        {/* Kilometraje */}
                        <div className="campo">
                            <label>📊 Kilometraje actual</label>
                            <input
                                type="number"
                                name="kilometraje"
                                placeholder="Kilometraje actual"
                                value={formData.kilometraje}
                                onChange={handleChange}
                                className="campo-input"
                            />
                            {vehiculoSeleccionado && (
                                <small className="campo-hint">Actual: {vehiculoSeleccionado.kilometraje_actual?.toLocaleString() || 0} km</small>
                            )}
                        </div>

                        {/* Galones */}
                        <div className="campo">
                            <label>⛽ Galones *</label>
                            <input
                                type="number"
                                name="galones"
                                step="0.01"
                                placeholder="Ej: 5.802"
                                value={formData.galones}
                                onChange={handleChange}
                                required
                                className="campo-input"
                            />
                        </div>

                        {/* Precio por galón */}
                        <div className="campo">
                            <label>💰 Precio por galón *</label>
                            <input
                                type="number"
                                name="precio_galon"
                                step="1"
                                placeholder="Ej: 15199"
                                value={formData.precio_galon}
                                onChange={handleChange}
                                required
                                className="campo-input"
                            />
                        </div>

                        {/* Valor total (automático) */}
                        <div className="campo">
                            <label>💵 Valor total</label>
                            <input
                                type="text"
                                value={formData.valor_total ? `$${parseFloat(formData.valor_total).toLocaleString()}` : '$0'}
                                readOnly
                                className="campo-input total-readonly"
                            />
                        </div>

                        {/* Tipo de combustible */}
                        <div className="campo">
                            <label>⛽ Tipo de combustible</label>
                            <select
                                name="tipo_combustible"
                                value={formData.tipo_combustible}
                                onChange={handleChange}
                                className="campo-select"
                            >
                                <option value="Corriente">Corriente</option>
                                <option value="Extra">Extra</option>
                                <option value="Diesel">Diesel</option>
                            </select>
                        </div>

                        {/* Estación de servicio */}
                        <div className="campo-full">
                            <label>🏪 Estación de servicio</label>
                            <input
                                type="text"
                                name="estacion_servicio"
                                placeholder="Nombre de la gasolinera"
                                value={formData.estacion_servicio}
                                onChange={handleChange}
                                className="campo-input"
                            />
                        </div>

                        {/* Número de factura */}
                        <div className="campo">
                            <label>🧾 Número de factura</label>
                            <input
                                type="text"
                                name="numero_factura"
                                placeholder="Ej: AC06-00146401"
                                value={formData.numero_factura}
                                onChange={handleChange}
                                className="campo-input"
                            />
                        </div>

                        {/* Observaciones - ocupa 2 columnas */}
                        <div className="campo-full">
                            <label>📝 Observaciones</label>
                            <textarea
                                name="observaciones"
                                placeholder="Observaciones adicionales"
                                value={formData.observaciones}
                                onChange={handleChange}
                                rows="3"
                                className="campo-textarea"
                            />
                        </div>
                    </div>

                    {/* Resumen de costos */}
                    {formData.galones && formData.precio_galon && parseFloat(formData.valor_total) > 0 && (
                        <div className="combustible-resumen">
                            <div className="resumen-item">
                                <span>⛽ {parseFloat(formData.galones).toLocaleString()} galones</span>
                                <span>×</span>
                                <span>💰 ${parseFloat(formData.precio_galon).toLocaleString()}</span>
                                <span>=</span>
                                <strong>💵 {formatearNumero(parseFloat(formData.valor_total))}</strong>
                            </div>
                        </div>
                    )}

                    <div className="modal-buttons">
                        <button type="submit" className="btn-guardar" disabled={loading}>
                            {loading ? 'Guardando...' : '💾 Guardar'}
                        </button>
                        <button type="button" className="btn-cancelar" onClick={onCancelar}>
                            Cancelar
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

// Función auxiliar para formatear números
const formatearNumero = (numero) => {
    if (!numero) return '$0';
    return '$' + parseFloat(numero).toLocaleString('es-CO');
};

export default FormularioCombustible;
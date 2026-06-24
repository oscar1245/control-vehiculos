import React, { useState } from 'react';
import { createIngreso, updateIngreso } from '../services/ingresosService';

function FormularioIngreso({ ingreso, vehiculos, onIngresoGuardado, onCancelar }) {
    const [formData, setFormData] = useState({
        vehiculo_id: ingreso?.vehiculo_id || '',
        fecha: ingreso?.fecha || new Date().toISOString().split('T')[0],
        concepto: ingreso?.concepto || '',
        valor: ingreso?.valor || '',
        tipo_pago: ingreso?.tipo_pago || 'Efectivo',
        empresa_cliente: ingreso?.empresa_cliente || ''
    });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!formData.vehiculo_id) {
            alert('Seleccione un vehículo');
            return;
        }
        if (!formData.concepto) {
            alert('Ingrese un concepto');
            return;
        }
        if (!formData.valor || formData.valor <= 0) {
            alert('Ingrese un valor válido');
            return;
        }
        
        setLoading(true);
        try {
            if (ingreso?.id) {
                await updateIngreso(ingreso.id, formData);
                alert('Ingreso actualizado exitosamente');
            } else {
                await createIngreso(formData);
                alert('Ingreso registrado exitosamente');
            }
            onIngresoGuardado();
        } catch (error) {
            console.error('Error:', error);
            alert('Error al guardar el ingreso');
        }
        setLoading(false);
    };

    const tiposPago = [
        { value: 'Efectivo', icono: '💵', label: 'Efectivo' },
        { value: 'Transferencia', icono: '🏦', label: 'Transferencia' },
        { value: 'Tarjeta', icono: '💳', label: 'Tarjeta' },
        { value: 'Cheque', icono: '📝', label: 'Cheque' }
    ];

    return (
        <div className="modal">
            <div className="modal-content ingreso-modal">
                <div className="modal-header">
                    <h2>{ingreso ? '✏️ Editar Ingreso' : '💰 Nuevo Ingreso'}</h2>
                    <button className="btn-cerrar-modal" onClick={onCancelar}>✖</button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="form-ingreso-grid">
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

                        {/* Concepto - ocupa 2 columnas */}
                        <div className="campo-full">
                            <label>📝 Concepto *</label>
                            <input
                                type="text"
                                name="concepto"
                                placeholder="Ej: Servicio de transporte, Venta de producto"
                                value={formData.concepto}
                                onChange={handleChange}
                                required
                                className="campo-input"
                            />
                        </div>

                        {/* Valor */}
                        <div className="campo">
                            <label>💰 Valor *</label>
                            <input
                                type="number"
                                name="valor"
                                placeholder="0.00"
                                value={formData.valor}
                                onChange={handleChange}
                                required
                                step="0.01"
                                className="campo-input"
                            />
                        </div>

                        {/* Tipo de pago */}
                        <div className="campo">
                            <label>💳 Tipo de pago</label>
                            <select
                                name="tipo_pago"
                                value={formData.tipo_pago}
                                onChange={handleChange}
                                className="campo-select"
                            >
                                {tiposPago.map(tp => (
                                    <option key={tp.value} value={tp.value}>
                                        {tp.icono} {tp.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Empresa/Cliente */}
                        <div className="campo-full">
                            <label>🏢 Empresa / Cliente</label>
                            <input
                                type="text"
                                name="empresa_cliente"
                                placeholder="Nombre de la empresa o cliente (opcional)"
                                value={formData.empresa_cliente}
                                onChange={handleChange}
                                className="campo-input"
                            />
                        </div>
                    </div>

                    {/* Resumen */}
                    {formData.valor && parseFloat(formData.valor) > 0 && (
                        <div className="ingreso-resumen">
                            <span>Total a registrar:</span>
                            <strong>${parseFloat(formData.valor).toLocaleString()}</strong>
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

export default FormularioIngreso;
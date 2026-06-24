import React, { useState, useEffect } from 'react';
import { createMantenimiento, updateMantenimiento } from '../services/mantenimientosService';

function FormularioMantenimiento({ mantenimiento, vehiculos, onMantenimientoGuardado, onCancelar }) {
    const [formData, setFormData] = useState({
        vehiculo_id: mantenimiento?.vehiculo_id || '',
        fecha_trabajo: mantenimiento?.fecha_trabajo || new Date().toISOString().split('T')[0],
        tipo: mantenimiento?.tipo || 'preventivo',
        descripcion: mantenimiento?.descripcion || '',
        observaciones: mantenimiento?.observaciones || '',
        repuestos: mantenimiento?.repuestos || '',
        taller: mantenimiento?.taller || '',
        costo_repuestos: mantenimiento?.costo_repuestos || '',
        costo_mano_obra: mantenimiento?.costo_mano_obra || '',
        valor: mantenimiento?.valor || '',
        kilometraje: mantenimiento?.kilometraje || '',
        kilometraje_proximo: mantenimiento?.kilometraje_proximo || '',
        fecha_proximo: mantenimiento?.fecha_proximo || '',
        comprobante: null
    });
    const [loading, setLoading] = useState(false);
    const [vehiculoSeleccionado, setVehiculoSeleccionado] = useState(null);
    const [comprobantePreview, setComprobantePreview] = useState(null);

    useEffect(() => {
        if (formData.vehiculo_id) {
            const vehiculo = vehiculos?.find(v => v.id === parseInt(formData.vehiculo_id));
            setVehiculoSeleccionado(vehiculo);
            if (vehiculo && !mantenimiento) {
                setFormData(prev => ({
                    ...prev,
                    kilometraje: vehiculo.kilometraje_actual || ''
                }));
            }
        }
    }, [formData.vehiculo_id, vehiculos, mantenimiento]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        
        if (name === 'costo_repuestos' || name === 'costo_mano_obra') {
            const repuestos = name === 'costo_repuestos' ? parseFloat(value) || 0 : parseFloat(formData.costo_repuestos) || 0;
            const manoObra = name === 'costo_mano_obra' ? parseFloat(value) || 0 : parseFloat(formData.costo_mano_obra) || 0;
            const total = repuestos + manoObra;
            setFormData(prev => ({ ...prev, valor: total }));
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData(prev => ({ ...prev, comprobante: file }));
            const reader = new FileReader();
            reader.onloadend = () => {
                setComprobantePreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!formData.vehiculo_id) {
            alert('Seleccione un vehículo');
            return;
        }
        if (!formData.fecha_trabajo) {
            alert('Ingrese la fecha del mantenimiento');
            return;
        }
        if (!formData.descripcion) {
            alert('Ingrese una descripción del mantenimiento');
            return;
        }
        
        setLoading(true);
        try {
            const datosEnviar = {
                vehiculo_id: formData.vehiculo_id,
                fecha_trabajo: formData.fecha_trabajo,
                tipo: formData.tipo,
                descripcion: formData.descripcion,
                observaciones: formData.observaciones || null,
                repuestos: formData.repuestos || null,
                taller: formData.taller || null,
                costo_repuestos: formData.costo_repuestos || 0,
                costo_mano_obra: formData.costo_mano_obra || 0,
                valor: formData.valor || 0,
                kilometraje: formData.kilometraje || null,
                kilometraje_proximo: formData.kilometraje_proximo || null,
                fecha_proximo: formData.fecha_proximo || null
            };
            
            if (mantenimiento?.id) {
                await updateMantenimiento(mantenimiento.id, datosEnviar);
                alert('Mantenimiento actualizado exitosamente');
            } else {
                await createMantenimiento(datosEnviar);
                alert('Mantenimiento registrado exitosamente');
            }
            onMantenimientoGuardado();
        } catch (error) {
            console.error('Error:', error);
            alert('Error al guardar el mantenimiento');
        }
        setLoading(false);
    };

    return (
        <div className="modal">
            <div className="modal-content mantenimiento-modal">
                <div className="modal-header">
                    <h2>{mantenimiento ? '🔧 Editar Mantenimiento' : '🔧 Nuevo Mantenimiento'}</h2>
                    <button className="btn-cerrar-modal" onClick={onCancelar}>✖</button>
                </div>

                <form onSubmit={handleSubmit}>
                    {/* Vehículo y Fecha */}
                    <div className="form-row">
                        <div className="campo">
                            <label>🚗 Vehículo *</label>
                            <select
                                name="vehiculo_id"
                                value={formData.vehiculo_id}
                                onChange={handleChange}
                                required
                                className="modern-select"
                            >
                                <option value="">Seleccione un vehículo</option>
                                {vehiculos?.map(v => (
                                    <option key={v.id} value={v.id}>
                                        {v.placa} - {v.marca} {v.linea}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="campo">
                            <label>📅 Fecha *</label>
                            <input
                                type="date"
                                name="fecha_trabajo"
                                value={formData.fecha_trabajo}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    {/* Tipo y Taller */}
                    <div className="form-row">
                        <div className="campo">
                            <label>🔧 Tipo *</label>
                            <select
                                name="tipo"
                                value={formData.tipo}
                                onChange={handleChange}
                                required
                                className="modern-select"
                            >
                                <option value="preventivo">Preventivo</option>
                                <option value="correctivo">Correctivo</option>
                                <option value="programado">Programado</option>
                            </select>
                        </div>

                        <div className="campo">
                            <label>🏭 Taller</label>
                            <input
                                type="text"
                                name="taller"
                                placeholder="Nombre del taller"
                                value={formData.taller}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    {/* Kilometraje */}
                    <div className="form-row">
                        <div className="campo">
                            <label>📊 Kilometraje actual</label>
                            <input
                                type="number"
                                name="kilometraje"
                                placeholder="Kilometraje actual"
                                value={formData.kilometraje}
                                onChange={handleChange}
                            />
                            {vehiculoSeleccionado && (
                                <small>Actual: {vehiculoSeleccionado.kilometraje_actual?.toLocaleString() || 0} km</small>
                            )}
                        </div>

                        <div className="campo">
                            <label>📊 Próximo mantenimiento (km)</label>
                            <input
                                type="number"
                                name="kilometraje_proximo"
                                placeholder="Próximo mantenimiento (km)"
                                value={formData.kilometraje_proximo}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    {/* Fecha próximo y Costos */}
                    <div className="form-row">
                        <div className="campo">
                            <label>📅 Fecha próximo mantenimiento</label>
                            <input
                                type="date"
                                name="fecha_proximo"
                                value={formData.fecha_proximo}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="campo costos-group">
                            <label>💰 Costos</label>
                            <div className="costos-inputs">
                                <input
                                    type="number"
                                    name="costo_repuestos"
                                    placeholder="Repuestos"
                                    value={formData.costo_repuestos}
                                    onChange={handleChange}
                                    step="0.01"
                                />
                                <input
                                    type="number"
                                    name="costo_mano_obra"
                                    placeholder="Mano de obra"
                                    value={formData.costo_mano_obra}
                                    onChange={handleChange}
                                    step="0.01"
                                />
                            </div>
                            {formData.valor > 0 && (
                                <div className="total-costo">Total: ${parseFloat(formData.valor).toLocaleString()}</div>
                            )}
                        </div>
                    </div>

                    {/* Descripción */}
                    <div className="campo-full">
                        <label>📝 Descripción *</label>
                        <textarea
                            name="descripcion"
                            placeholder="Descripción detallada del trabajo realizado"
                            value={formData.descripcion}
                            onChange={handleChange}
                            required
                            rows="3"
                        />
                    </div>

                    {/* Observaciones */}
                    <div className="campo-full">
                        <label>📋 Observaciones</label>
                        <textarea
                            name="observaciones"
                            placeholder="Observaciones adicionales"
                            value={formData.observaciones}
                            onChange={handleChange}
                            rows="2"
                        />
                    </div>

                    {/* Repuestos */}
                    <div className="campo-full">
                        <label>🔩 Repuestos cambiados</label>
                        <textarea
                            name="repuestos"
                            placeholder="Lista de repuestos (separados por comas)"
                            value={formData.repuestos}
                            onChange={handleChange}
                            rows="2"
                        />
                    </div>

                    {/* Comprobante */}
                    <div className="campo-full">
                        <label>📎 Comprobante</label>
                        <div className="file-upload-area">
                            <input
                                type="file"
                                accept="image/*,.pdf"
                                onChange={handleFileChange}
                                id="comprobante-input"
                                style={{ display: 'none' }}
                            />
                            <button type="button" className="btn-upload" onClick={() => document.getElementById('comprobante-input').click()}>
                                📂 Seleccionar archivo
                            </button>
                            {comprobantePreview && (
                                <div className="file-preview">
                                    <span>✅ {formData.comprobante?.name}</span>
                                </div>
                            )}
                            {mantenimiento?.soporte_url && !comprobantePreview && (
                                <div className="file-preview">
                                    <span>📄 Documento actual:</span>
                                    <a href={`http://localhost:3000${mantenimiento.soporte_url}`} target="_blank" rel="noopener noreferrer">Ver</a>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Info vehículo */}
                    {vehiculoSeleccionado && (
                        <div className="info-vehiculo">
                            <div className="info-vehiculo-icon">🚗</div>
                            <div className="info-vehiculo-texto">
                                <strong>{vehiculoSeleccionado.placa}</strong> - {vehiculoSeleccionado.marca} {vehiculoSeleccionado.linea}
                                <br />
                                <small>Kilometraje actual: {vehiculoSeleccionado.kilometraje_actual?.toLocaleString() || 0} km</small>
                            </div>
                        </div>
                    )}

                    <div className="modal-buttons">
                        <button type="submit" className="modern-btn-primary" disabled={loading}>
                            {loading ? 'Guardando...' : '💾 Guardar'}
                        </button>
                        <button type="button" className="modern-btn-secondary" onClick={onCancelar}>
                            Cancelar
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default FormularioMantenimiento;
import React, { useState, useEffect } from 'react';
import { createGasto, updateGasto, getCategoriasGastos } from '../services/gastosService';

function FormularioGasto({ gasto, vehiculos, onGastoGuardado, onCancelar }) {
    const [categorias, setCategorias] = useState([]);
    const [formData, setFormData] = useState({
        vehiculo_id: gasto?.vehiculo_id || '',
        fecha: gasto?.fecha || new Date().toISOString().split('T')[0],
        categoria: gasto?.categoria || '',
        descripcion: gasto?.descripcion || '',
        valor: gasto?.valor || '',
        comprobante: null
    });
    const [comprobantePreview, setComprobantePreview] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        cargarCategorias();
    }, []);

    const cargarCategorias = async () => {
        try {
            const data = await getCategoriasGastos();
            setCategorias(data);
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData({ ...formData, comprobante: file });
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
        if (!formData.categoria) {
            alert('Seleccione una categoría');
            return;
        }
        if (!formData.valor || formData.valor <= 0) {
            alert('Ingrese un valor válido');
            return;
        }
        
        setLoading(true);
        try {
            if (gasto?.id) {
                await updateGasto(gasto.id, formData);
                alert('Gasto actualizado exitosamente');
            } else {
                await createGasto(formData);
                alert('Gasto registrado exitosamente');
            }
            onGastoGuardado();
        } catch (error) {
            console.error('Error:', error);
            alert('Error al guardar el gasto');
        }
        setLoading(false);
    };

    return (
        <div className="modal">
            <div className="modal-content gasto-modal">
                <div className="modal-header">
                    <h2>{gasto ? '✏️ Editar Gasto' : '💸 Nuevo Gasto'}</h2>
                    <button className="btn-cerrar-modal" onClick={onCancelar}>✖</button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="form-gasto-grid">
                        {/* Vehículo */}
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
                            />
                        </div>

                        {/* Categoría */}
                        <div className="campo">
                            <label>📂 Categoría *</label>
                            <select
                                name="categoria"
                                value={formData.categoria}
                                onChange={handleChange}
                                required
                                className="modern-select"
                            >
                                <option value="">Seleccione una categoría</option>
                                {categorias.map(cat => (
                                    <option key={cat} value={cat}>{cat}</option>
                                ))}
                            </select>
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
                            />
                        </div>

                        {/* Descripción */}
                        <div className="campo-full">
                            <label>📝 Descripción</label>
                            <textarea
                                name="descripcion"
                                placeholder="Descripción detallada del gasto"
                                value={formData.descripcion}
                                onChange={handleChange}
                                rows="3"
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
                                {gasto?.comprobante_url && !comprobantePreview && (
                                    <div className="file-preview">
                                        <span>📄 Documento actual:</span>
                                        <a href={`http://localhost:3000${gasto.comprobante_url}`} target="_blank" rel="noopener noreferrer">Ver</a>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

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

export default FormularioGasto;
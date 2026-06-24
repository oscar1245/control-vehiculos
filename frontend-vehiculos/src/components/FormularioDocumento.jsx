import React, { useState, useEffect } from 'react';
import { createDocumento, updateDocumento, getTiposDocumentos } from '../services/documentosService';

function FormularioDocumento({ documento, vehiculos, onDocumentoGuardado, onCancelar }) {
    const [tipos, setTipos] = useState([]);
    const [formData, setFormData] = useState({
        vehiculo_id: documento?.vehiculo_id || '',
        tipo: documento?.tipo || '',
        numero_documento: documento?.numero_documento || '',
        fecha_expedicion: documento?.fecha_expedicion || '',
        fecha_vencimiento: documento?.fecha_vencimiento || '',
        observaciones: documento?.observaciones || '',
        archivo: null
    });
    const [archivoPreview, setArchivoPreview] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const cargarTipos = async () => {
            try {
                const data = await getTiposDocumentos();
                setTipos(data);
            } catch (error) {
                console.error('Error cargando tipos:', error);
                setTipos(['SOAT', 'Tecnomecánica', 'Tarjeta de Operación', 'Tarjeta de Propiedad', 'Póliza Extracontractual', 'Póliza Contractual', 'Revisión Preventiva']);
            }
        };
        cargarTipos();
    }, []);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData({ ...formData, archivo: file });
            const reader = new FileReader();
            reader.onloadend = () => {
                setArchivoPreview(reader.result);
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
        if (!formData.tipo) {
            alert('Seleccione el tipo de documento');
            return;
        }
        if (!formData.fecha_vencimiento) {
            alert('Ingrese la fecha de vencimiento');
            return;
        }
        
        setLoading(true);
        try {
            if (documento?.id) {
                await updateDocumento(documento.id, formData);
                alert('Documento actualizado exitosamente');
            } else {
                await createDocumento(formData);
                alert('Documento registrado exitosamente');
            }
            onDocumentoGuardado();
        } catch (error) {
            console.error('Error:', error);
            alert('Error al guardar el documento');
        }
        setLoading(false);
    };

    return (
        <div className="modal">
            <div className="modal-content documento-modal">
                <div className="modal-header">
                    <h2>{documento ? '✏️ Editar Documento' : '📄 Nuevo Documento'}</h2>
                    <button className="btn-cerrar-modal" onClick={onCancelar}>✖</button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="form-documento-grid">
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
                                {vehiculos && vehiculos.length > 0 ? (
                                    vehiculos.map(v => (
                                        <option key={v.id} value={v.id}>
                                            {v.placa} - {v.marca} {v.linea}
                                        </option>
                                    ))
                                ) : (
                                    <option disabled>No hay vehículos registrados</option>
                                )}
                            </select>
                        </div>

                        {/* Tipo de documento */}
                        <div className="campo">
                            <label>📂 Tipo de documento *</label>
                            <select
                                name="tipo"
                                value={formData.tipo}
                                onChange={handleChange}
                                required
                                className="campo-select"
                            >
                                <option value="">Seleccione un tipo</option>
                                {tipos.map(t => (
                                    <option key={t} value={t}>{t}</option>
                                ))}
                            </select>
                        </div>

                        {/* Número de documento */}
                        <div className="campo">
                            <label>🔢 Número de documento</label>
                            <input
                                type="text"
                                name="numero_documento"
                                placeholder="Ej: SOAT-2024-001"
                                value={formData.numero_documento}
                                onChange={handleChange}
                                className="campo-input"
                            />
                        </div>

                        {/* Fecha de expedición */}
                        <div className="campo">
                            <label>📅 Fecha de expedición</label>
                            <input
                                type="date"
                                name="fecha_expedicion"
                                value={formData.fecha_expedicion}
                                onChange={handleChange}
                                className="campo-input"
                            />
                        </div>

                        {/* Fecha de vencimiento */}
                        <div className="campo">
                            <label>⚠️ Fecha de vencimiento *</label>
                            <input
                                type="date"
                                name="fecha_vencimiento"
                                value={formData.fecha_vencimiento}
                                onChange={handleChange}
                                required
                                className="campo-input"
                            />
                        </div>

                        {/* Observaciones - ocupa 2 columnas */}
                        <div className="campo-full">
                            <label>📝 Observaciones</label>
                            <textarea
                                name="observaciones"
                                placeholder="Información adicional del documento"
                                value={formData.observaciones}
                                onChange={handleChange}
                                rows="3"
                                className="campo-textarea"
                            />
                        </div>

                        {/* Archivo */}
                        <div className="campo-full">
                            <label>📎 Archivo (PDF o Imagen)</label>
                            <div className="file-upload-area">
                                <input
                                    type="file"
                                    accept="image/*,.pdf"
                                    onChange={handleFileChange}
                                    id="archivo-input"
                                    style={{ display: 'none' }}
                                />
                                <button type="button" className="btn-upload" onClick={() => document.getElementById('archivo-input').click()}>
                                    📂 Seleccionar archivo
                                </button>
                                {archivoPreview && (
                                    <div className="file-preview">
                                        <span>✅ {formData.archivo?.name}</span>
                                    </div>
                                )}
                                {documento?.archivo_url && !archivoPreview && (
                                    <div className="file-preview">
                                        <span>📄 Documento actual:</span>
                                        <a href={`http://localhost:3000${documento.archivo_url}`} target="_blank" rel="noopener noreferrer">Ver</a>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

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

export default FormularioDocumento;
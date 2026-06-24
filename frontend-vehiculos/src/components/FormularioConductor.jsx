import React, { useState } from 'react';
import { createConductor, updateConductor, uploadCedula, uploadLicencia } from '../services/conductoresService';

function FormularioConductor({ conductor, onConductorGuardado, onCancelar }) {
    const [formData, setFormData] = useState({
        nombre: conductor?.nombre || '',
        cedula: conductor?.cedula || '',
        licencia_numero: conductor?.licencia_numero || '',
        licencia_vencimiento: conductor?.licencia_vencimiento || ''
    });
    const [cedulaFoto, setCedulaFoto] = useState(null);
    const [licenciaFoto, setLicenciaFoto] = useState(null);
    const [cedulaPreview, setCedulaPreview] = useState(null);
    const [licenciaPreview, setLicenciaPreview] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleCedulaChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setCedulaFoto(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setCedulaPreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleLicenciaChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setLicenciaFoto(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setLicenciaPreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            let conductorId;
            if (conductor?.id) {
                await updateConductor(conductor.id, formData);
                conductorId = conductor.id;
            } else {
                const response = await createConductor(formData);
                conductorId = response.id;
            }

            if (cedulaFoto) {
                await uploadCedula(conductorId, cedulaFoto);
            }
            if (licenciaFoto) {
                await uploadLicencia(conductorId, licenciaFoto);
            }

            alert(conductor ? 'Conductor actualizado exitosamente' : 'Conductor creado exitosamente');
            onConductorGuardado();
        } catch (error) {
            console.error('Error:', error);
            alert('Error al guardar el conductor');
        }
        setLoading(false);
    };

    return (
        <div className="modal">
            <div className="modal-content conductor-modal">
                <div className="modal-header">
                    <h2>{conductor ? '✏️ Editar Conductor' : '👤 Nuevo Conductor'}</h2>
                    <button className="btn-cerrar-modal" onClick={onCancelar}>✖</button>
                </div>

                <form onSubmit={handleSubmit}>
                    {/* Información personal */}
                    <div className="form-seccion">
                        <div className="seccion-titulo">
                            <span>📋 Información Personal</span>
                        </div>
                        <div className="form-grid">
                            <div className="campo">
                                <label>Nombre completo *</label>
                                <input
                                    type="text"
                                    name="nombre"
                                    value={formData.nombre}
                                    onChange={handleChange}
                                    required
                                    placeholder="Ej: Juan Pérez"
                                />
                            </div>
                            <div className="campo">
                                <label>Cédula *</label>
                                <input
                                    type="text"
                                    name="cedula"
                                    value={formData.cedula}
                                    onChange={handleChange}
                                    required
                                    placeholder="Ej: 12345678"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Información de licencia */}
                    <div className="form-seccion">
                        <div className="seccion-titulo">
                            <span>🚗 Información de Licencia</span>
                        </div>
                        <div className="form-grid">
                            <div className="campo">
                                <label>Número de licencia</label>
                                <input
                                    type="text"
                                    name="licencia_numero"
                                    value={formData.licencia_numero}
                                    onChange={handleChange}
                                    placeholder="Ej: 1234567890"
                                />
                            </div>
                            <div className="campo">
                                <label>Fecha de vencimiento</label>
                                <input
                                    type="date"
                                    name="licencia_vencimiento"
                                    value={formData.licencia_vencimiento}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Documentos */}
                    <div className="form-seccion">
                        <div className="seccion-titulo">
                            <span>📎 Documentos</span>
                        </div>
                        <div className="documentos-grid">
                            {/* Cédula */}
                            <div className="documento-card">
                                <div className="documento-header">
                                    <span>🪪 Foto de Cédula</span>
                                </div>
                                <div className="documento-preview">
                                    {cedulaPreview ? (
                                        <img src={cedulaPreview} alt="Vista previa cédula" className="preview-imagen" />
                                    ) : conductor?.foto_cedula ? (
                                        <div className="documento-existente">
                                            <span>📄 Documento actual</span>
                                            <a href={`http://localhost:3000${conductor.foto_cedula}`} target="_blank" rel="noopener noreferrer">Ver documento</a>
                                        </div>
                                    ) : (
                                        <div className="preview-placeholder">📷 Sin foto</div>
                                    )}
                                </div>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleCedulaChange}
                                    id="cedula-input"
                                    style={{ display: 'none' }}
                                />
                                <button type="button" className="btn-subir-doc" onClick={() => document.getElementById('cedula-input').click()}>
                                    📂 Seleccionar archivo
                                </button>
                                {cedulaFoto && <span className="archivo-nombre">{cedulaFoto.name}</span>}
                            </div>

                            {/* Licencia */}
                            <div className="documento-card">
                                <div className="documento-header">
                                    <span>📜 Foto de Licencia</span>
                                </div>
                                <div className="documento-preview">
                                    {licenciaPreview ? (
                                        <img src={licenciaPreview} alt="Vista previa licencia" className="preview-imagen" />
                                    ) : conductor?.licencia_archivo ? (
                                        <div className="documento-existente">
                                            <span>📄 Documento actual</span>
                                            <a href={`http://localhost:3000${conductor.licencia_archivo}`} target="_blank" rel="noopener noreferrer">Ver documento</a>
                                        </div>
                                    ) : (
                                        <div className="preview-placeholder">📷 Sin foto</div>
                                    )}
                                </div>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleLicenciaChange}
                                    id="licencia-input"
                                    style={{ display: 'none' }}
                                />
                                <button type="button" className="btn-subir-doc" onClick={() => document.getElementById('licencia-input').click()}>
                                    📂 Seleccionar archivo
                                </button>
                                {licenciaFoto && <span className="archivo-nombre">{licenciaFoto.name}</span>}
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

export default FormularioConductor;
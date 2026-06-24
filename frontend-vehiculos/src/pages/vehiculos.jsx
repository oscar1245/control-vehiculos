import React, { useState, useEffect } from 'react';
import { getVehiculos, deleteVehiculo, createVehiculo, updateVehiculo, uploadFoto } from '../services/vehiculosService';

function Vehiculos() {
    const [vehiculos, setVehiculos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [vehiculoEditando, setVehiculoEditando] = useState(null);
    const [fotoSeleccionada, setFotoSeleccionada] = useState(null);
    const [formData, setFormData] = useState({
        placa: '',
        movil: '',
        clase: '',
        marca: '',
        linea: '',
        modelo: '',
        color: '',
        capacidad: '',
        combustible: '',
        numero_motor: '',
        numero_chasis: '',
        carroceria: '',
        propietario: '',
        cedula_propietario: '',
        empresa_afiliada: ''
    });

    const cargarVehiculos = async () => {
        try {
            const data = await getVehiculos();
            setVehiculos(data);
            setLoading(false);
        } catch (error) {
            console.error('Error:', error);
            setLoading(false);
        }
    };

    useEffect(() => {
        cargarVehiculos();
    }, []);

    const handleDelete = async (id) => {
        if (window.confirm('¿Estás seguro de eliminar este vehículo?')) {
            try {
                await deleteVehiculo(id);
                cargarVehiculos();
                alert('Vehículo eliminado exitosamente');
            } catch (error) {
                console.error('Error:', error);
                alert('Error al eliminar el vehículo');
            }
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
            setFotoSeleccionada(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        try {
            let vehiculoId;
            
            if (vehiculoEditando) {
                await updateVehiculo(vehiculoEditando.id, formData);
                vehiculoId = vehiculoEditando.id;
                alert('Vehículo actualizado exitosamente');
            } else {
                const response = await createVehiculo(formData);
                vehiculoId = response.id;
                alert('Vehículo creado exitosamente');
            }
            
            if (fotoSeleccionada) {
                await uploadFoto(vehiculoId, fotoSeleccionada);
                alert('Foto subida exitosamente');
            }
            
            setMostrarFormulario(false);
            setVehiculoEditando(null);
            setFotoSeleccionada(null);
            setFormData({
                placa: '',
                movil: '',
                clase: '',
                marca: '',
                linea: '',
                modelo: '',
                color: '',
                capacidad: '',
                combustible: '',
                numero_motor: '',
                numero_chasis: '',
                carroceria: '',
                propietario: '',
                cedula_propietario: '',
                empresa_afiliada: ''
            });
            cargarVehiculos();
        } catch (error) {
            console.error('Error:', error);
            alert('Error al guardar el vehículo');
        }
    };

    const handleEdit = (vehiculo) => {
        setVehiculoEditando(vehiculo);
        setFormData({
            placa: vehiculo.placa || '',
            movil: vehiculo.movil || '',
            clase: vehiculo.clase || '',
            marca: vehiculo.marca || '',
            linea: vehiculo.linea || '',
            modelo: vehiculo.modelo || '',
            color: vehiculo.color || '',
            capacidad: vehiculo.capacidad || '',
            combustible: vehiculo.combustible || '',
            numero_motor: vehiculo.numero_motor || '',
            numero_chasis: vehiculo.numero_chasis || '',
            carroceria: vehiculo.carroceria || '',
            propietario: vehiculo.propietario || '',
            cedula_propietario: vehiculo.cedula_propietario || '',
            empresa_afiliada: vehiculo.empresa_afiliada || ''
        });
        setMostrarFormulario(true);
    };

    // Función simplificada para obtener la URL de la foto
const getFotoUrl = (foto) => {
    if (!foto) return null;
    // Si ya tiene http, usarla
    if (foto.startsWith('http://') || foto.startsWith('https://')) {
        return foto;
    }
    // Si empieza con /uploads, agregar el dominio
    if (foto.startsWith('/uploads')) {
        return `http://localhost:3000${foto}`;
    }
    // Si solo es el nombre del archivo
    return `http://localhost:3000/uploads/${foto}`;
};

    if (loading) {
        return <div className="loading">Cargando vehículos...</div>;
    }

    return (
        <div className="modern-module">
            <div className="modern-header">
                <div className="modern-title">
                    <span className="title-icon">🚗</span>
                    <h1>Vehículos</h1>
                </div>
                <button className="modern-btn-primary" onClick={() => {
                    setVehiculoEditando(null);
                    setFotoSeleccionada(null);
                    setFormData({
                        placa: '',
                        movil: '',
                        clase: '',
                        marca: '',
                        linea: '',
                        modelo: '',
                        color: '',
                        capacidad: '',
                        combustible: '',
                        numero_motor: '',
                        numero_chasis: '',
                        carroceria: '',
                        propietario: '',
                        cedula_propietario: '',
                        empresa_afiliada: ''
                    });
                    setMostrarFormulario(true);
                }}>
                    + Agregar Vehículo
                </button>
            </div>

            <div className="vehiculos-grid-mejorado">
                {vehiculos.map((vehiculo) => {
                    const fotoUrl = getFotoUrl(vehiculo.foto);
                    console.log('URL de la foto:', fotoUrl); // Debug
                    return (
                        <div key={vehiculo.id} className="vehiculo-card-mejorado">
                            <div className="vehiculo-card-header">
                                {fotoUrl ? (
                                    <img 
                                        src={fotoUrl} 
                                        alt={vehiculo.placa}
                                        className="vehiculo-card-imagen"
                                        onError={(e) => {
                                            console.error('Error cargando imagen:', fotoUrl);
                                            e.target.style.display = 'none';
                                            // Mostrar placeholder si la imagen falla
                                            const parent = e.target.parentElement;
                                            const placeholder = document.createElement('div');
                                            placeholder.className = 'vehiculo-card-imagen-placeholder';
                                            placeholder.textContent = '🚗';
                                            parent.appendChild(placeholder);
                                        }}
                                    />
                                ) : (
                                    <div className="vehiculo-card-imagen-placeholder">🚗</div>
                                )}
                                <div className="vehiculo-card-placa">
                                    <span className="placa-principal">{vehiculo.placa}</span>
                                    <span className="movil-secundario">Móvil: {vehiculo.movil || '-'}</span>
                                </div>
                            </div>

                            <div className="vehiculo-card-contenido">
                                <h3>{vehiculo.marca} {vehiculo.linea}</h3>
                                
                                <div className="info-grid">
                                    <div className="info-item">
                                        <span className="info-icon">📅</span>
                                        <div>
                                            <span className="info-label">Modelo</span>
                                            <span className="info-valor">{vehiculo.modelo || '-'}</span>
                                        </div>
                                    </div>
                                    <div className="info-item">
                                        <span className="info-icon">🎨</span>
                                        <div>
                                            <span className="info-label">Color</span>
                                            <span className="info-valor">{vehiculo.color || '-'}</span>
                                        </div>
                                    </div>
                                    <div className="info-item">
                                        <span className="info-icon">👤</span>
                                        <div>
                                            <span className="info-label">Propietario</span>
                                            <span className="info-valor">{vehiculo.propietario || '-'}</span>
                                        </div>
                                    </div>
                                    <div className="info-item">
                                        <span className="info-icon">🏢</span>
                                        <div>
                                            <span className="info-label">Empresa</span>
                                            <span className="info-valor">{vehiculo.empresa_afiliada || '-'}</span>
                                        </div>
                                    </div>
                                    <div className="info-item">
                                        <span className="info-icon">🔧</span>
                                        <div>
                                            <span className="info-label">Clase</span>
                                            <span className="info-valor">{vehiculo.clase || '-'}</span>
                                        </div>
                                    </div>
                                    <div className="info-item">
                                        <span className="info-icon">⛽</span>
                                        <div>
                                            <span className="info-label">Combustible</span>
                                            <span className="info-valor">{vehiculo.combustible || '-'}</span>
                                        </div>
                                    </div>
                                    {vehiculo.capacidad && (
                                        <div className="info-item">
                                            <span className="info-icon">👥</span>
                                            <div>
                                                <span className="info-label">Capacidad</span>
                                                <span className="info-valor">{vehiculo.capacidad} pasajeros</span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="vehiculo-card-acciones">
                                <button className="accion-btn editar" onClick={() => handleEdit(vehiculo)}>
                                    ✏️ Editar
                                </button>
                                <button className="accion-btn eliminar" onClick={() => handleDelete(vehiculo.id)}>
                                    🗑️ Eliminar
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>

            {vehiculos.length === 0 && (
                <div className="modern-empty">
                    <span>🚗</span>
                    <p>No hay vehículos registrados</p>
                    <button className="modern-btn-secondary" onClick={() => setMostrarFormulario(true)}>
                        + Agregar primer vehículo
                    </button>
                </div>
            )}

            {mostrarFormulario && (
                <div className="modal">
                    <div className="modal-content modal-large">
                        <div className="modal-header">
                            <h2>{vehiculoEditando ? '✏️ Editar Vehículo' : '🚗 Nuevo Vehículo'}</h2>
                            <button className="btn-cerrar-modal" onClick={() => setMostrarFormulario(false)}>✖</button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="form-vehiculo-grid">
                                <div className="campo-full">
                                    <label>📸 Foto del vehículo</label>
                                    <input type="file" accept="image/*" onChange={handleFileChange} />
                                    {fotoSeleccionada && <small style={{ color: '#34c759' }}>✅ {fotoSeleccionada.name}</small>}
                                    {vehiculoEditando?.foto && !fotoSeleccionada && (
                                        <small>📷 Foto actual: <a href={`http://localhost:3000${vehiculoEditando.foto}`} target="_blank" rel="noopener noreferrer">Ver</a></small>
                                    )}
                                </div>

                                <div className="campo"><label>🔖 Placa *</label><input type="text" name="placa" value={formData.placa} onChange={handleChange} required /></div>
                                <div className="campo"><label>📱 Móvil</label><input type="text" name="movil" value={formData.movil} onChange={handleChange} /></div>
                                <div className="campo"><label>🏭 Clase</label><input type="text" name="clase" value={formData.clase} onChange={handleChange} /></div>
                                <div className="campo"><label>🔧 Marca</label><input type="text" name="marca" value={formData.marca} onChange={handleChange} /></div>
                                <div className="campo"><label>📐 Línea</label><input type="text" name="linea" value={formData.linea} onChange={handleChange} /></div>
                                <div className="campo"><label>📅 Modelo</label><input type="number" name="modelo" value={formData.modelo} onChange={handleChange} /></div>
                                <div className="campo"><label>🎨 Color</label><input type="text" name="color" value={formData.color} onChange={handleChange} /></div>
                                <div className="campo"><label>👥 Capacidad</label><input type="number" name="capacidad" value={formData.capacidad} onChange={handleChange} /></div>
                                <div className="campo"><label>⛽ Combustible</label><input type="text" name="combustible" value={formData.combustible} onChange={handleChange} /></div>
                                <div className="campo"><label>🔢 Número motor</label><input type="text" name="numero_motor" value={formData.numero_motor} onChange={handleChange} /></div>
                                <div className="campo"><label>🔢 Número chasis</label><input type="text" name="numero_chasis" value={formData.numero_chasis} onChange={handleChange} /></div>
                                <div className="campo"><label>🚐 Carrocería</label><input type="text" name="carroceria" value={formData.carroceria} onChange={handleChange} /></div>
                                <div className="campo"><label>👤 Propietario</label><input type="text" name="propietario" value={formData.propietario} onChange={handleChange} /></div>
                                <div className="campo"><label>🪪 Cédula propietario</label><input type="text" name="cedula_propietario" value={formData.cedula_propietario} onChange={handleChange} /></div>
                                <div className="campo"><label>🏢 Empresa afiliada</label><input type="text" name="empresa_afiliada" value={formData.empresa_afiliada} onChange={handleChange} /></div>
                            </div>
                            
                            <div className="modal-buttons">
                                <button type="submit" className="btn-guardar">💾 Guardar</button>
                                <button type="button" className="btn-cancelar" onClick={() => setMostrarFormulario(false)}>Cancelar</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Vehiculos;
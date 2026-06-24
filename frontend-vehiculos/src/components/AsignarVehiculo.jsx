import React, { useState, useEffect } from 'react';
import { asignarVehiculo, getVehiculosDisponibles } from '../services/conductoresService';

function AsignarVehiculo({ conductor, onAsignacionCompleta, onCancelar }) {
    const [vehiculos, setVehiculos] = useState([]);
    const [vehiculoId, setVehiculoId] = useState('');
    const [loading, setLoading] = useState(false);
    const [vehiculoSeleccionado, setVehiculoSeleccionado] = useState(null);

    useEffect(() => {
        cargarVehiculosDisponibles();
    }, []);

    const cargarVehiculosDisponibles = async () => {
        try {
            const data = await getVehiculosDisponibles();
            setVehiculos(data);
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const handleVehiculoChange = (e) => {
        const id = e.target.value;
        setVehiculoId(id);
        const vehiculo = vehiculos.find(v => v.id === parseInt(id));
        setVehiculoSeleccionado(vehiculo);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!vehiculoId) {
            alert('Seleccione un vehículo');
            return;
        }
        
        setLoading(true);
        try {
            await asignarVehiculo(conductor.id, vehiculoId);
            alert(`✅ Vehículo asignado exitosamente a ${conductor.nombre}`);
            onAsignacionCompleta();
        } catch (error) {
            console.error('Error:', error);
            alert('Error al asignar el vehículo');
        }
        setLoading(false);
    };

    return (
        <div className="modal">
            <div className="modal-content asignacion-modal">
                <div className="modal-header">
                    <h2>🚗 Asignar Vehículo</h2>
                    <button className="btn-cerrar-modal" onClick={onCancelar}>✖</button>
                </div>

                <div className="asignacion-conductor-info">
                    <div className="conductor-avatar">
                        {conductor.nombre?.charAt(0).toUpperCase() || 'C'}
                    </div>
                    <div className="conductor-datos">
                        <h3>{conductor.nombre}</h3>
                        <p>Cédula: {conductor.cedula}</p>
                        <p>Licencia: {conductor.licencia_numero || 'No registrada'}</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="asignacion-selector">
                        <label>📋 Seleccione un vehículo disponible:</label>
                        <select 
                            value={vehiculoId} 
                            onChange={handleVehiculoChange}
                            required
                            className="asignacion-select"
                        >
                            <option value="">-- Seleccione un vehículo --</option>
                            {vehiculos.map(vehiculo => (
                                <option key={vehiculo.id} value={vehiculo.id}>
                                    {vehiculo.placa} - {vehiculo.marca} {vehiculo.linea}
                                </option>
                            ))}
                        </select>
                    </div>

                    {vehiculoSeleccionado && (
                        <div className="vehiculo-preview">
                            <div className="preview-title">📄 Detalle del vehículo:</div>
                            <div className="preview-grid">
                                <div className="preview-item">
                                    <span className="preview-label">Placa:</span>
                                    <span className="preview-value">{vehiculoSeleccionado.placa}</span>
                                </div>
                                <div className="preview-item">
                                    <span className="preview-label">Marca/Línea:</span>
                                    <span className="preview-value">{vehiculoSeleccionado.marca} {vehiculoSeleccionado.linea}</span>
                                </div>
                                <div className="preview-item">
                                    <span className="preview-label">Color:</span>
                                    <span className="preview-value">{vehiculoSeleccionado.color || '-'}</span>
                                </div>
                                <div className="preview-item">
                                    <span className="preview-label">Modelo:</span>
                                    <span className="preview-value">{vehiculoSeleccionado.modelo || '-'}</span>
                                </div>
                                <div className="preview-item">
                                    <span className="preview-label">Kilometraje:</span>
                                    <span className="preview-value">{vehiculoSeleccionado.kilometraje_actual?.toLocaleString() || 0} km</span>
                                </div>
                            </div>
                        </div>
                    )}

                    {vehiculos.length === 0 && (
                        <div className="no-vehiculos">
                            <span>🚫</span>
                            <p>No hay vehículos disponibles para asignar</p>
                            <small>Todos los vehículos ya tienen conductor asignado</small>
                        </div>
                    )}

                    <div className="modal-buttons">
                        <button 
                            type="submit" 
                            className="modern-btn-primary" 
                            disabled={loading || vehiculos.length === 0}
                        >
                            {loading ? 'Asignando...' : '✅ Asignar Vehículo'}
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

export default AsignarVehiculo;
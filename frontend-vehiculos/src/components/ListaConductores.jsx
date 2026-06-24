import React, { useState, useEffect } from 'react';
import { getConductores, deleteConductor } from '../services/conductoresService';
import { getVehiculos } from '../services/vehiculosService';
import FormularioConductor from './FormularioConductor';
import AsignarVehiculo from './AsignarVehiculo';
import { formatearFecha } from '../utils/formatters';

function ListaConductores() {
    const [conductores, setConductores] = useState([]);
    const [vehiculos, setVehiculos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [mostrarAsignacion, setMostrarAsignacion] = useState(false);
    const [conductorSeleccionado, setConductorSeleccionado] = useState(null);

    const cargarDatos = async () => {
        try {
            const [conductoresData, vehiculosData] = await Promise.all([
                getConductores(),
                getVehiculos()
            ]);
            setConductores(conductoresData);
            setVehiculos(vehiculosData);
            setLoading(false);
        } catch (error) {
            console.error('Error cargando datos:', error);
            setLoading(false);
        }
    };

    useEffect(() => {
        cargarDatos();
    }, []);

    const handleDelete = async (id) => {
        if (window.confirm('¿Estás seguro de eliminar este conductor?')) {
            try {
                await deleteConductor(id);
                await cargarDatos();
                alert('Conductor eliminado exitosamente');
            } catch (error) {
                console.error('Error:', error);
                alert('Error al eliminar el conductor');
            }
        }
    };

    const getEstadoLicencia = (fechaVencimiento) => {
        if (!fechaVencimiento) return { color: '#8e8e93', texto: 'No registrada' };
        
        const hoy = new Date();
        const vencimiento = new Date(fechaVencimiento);
        const diffDays = Math.ceil((vencimiento - hoy) / (1000 * 60 * 60 * 24));
        
        if (diffDays < 0) return { color: '#ff3b30', texto: 'VENCIDA' };
        if (diffDays <= 30) return { color: '#ff9500', texto: `Vence en ${diffDays} días` };
        return { color: '#34c759', texto: 'Vigente' };
    };

    if (loading) {
        return <div className="loading">Cargando conductores...</div>;
    }

    return (
        <div className="modern-module">
            <div className="modern-header">
                <div className="modern-title">
                    <span className="title-icon">👤</span>
                    <h1>Conductores</h1>
                </div>
                <button 
                    className="modern-btn-primary" 
                    onClick={() => {
                        setConductorSeleccionado(null);
                        setMostrarFormulario(true);
                    }}
                >
                    + Agregar Conductor
                </button>
            </div>

            <div className="modern-table-container">
                <table className="modern-table">
                    <thead>
                        <tr>
                            <th>Nombre</th>
                            <th>Cédula</th>
                            <th>Licencia</th>
                            <th>Estado Licencia</th>
                            <th>Vehículo Asignado</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {conductores.map(conductor => {
                            const estadoLicencia = getEstadoLicencia(conductor.licencia_vencimiento);
                            return (
                                <tr key={conductor.id}>
                                    <td><strong>{conductor.nombre}</strong></td>
                                    <td>{conductor.cedula}</td>
                                    <td>{conductor.licencia_numero || '-'}</td>
                                    <td style={{ color: estadoLicencia.color, fontWeight: 500 }}>
                                        {estadoLicencia.texto}
                                    </td>
                                    <td>
                                        {conductor.vehiculo_placa ? (
                                            <div className="vehiculo-cell">
                                                <span className="vehiculo-placa">{conductor.vehiculo_placa}</span>
                                                <span className="vehiculo-modelo">
                                                    {conductor.vehiculo_marca} {conductor.vehiculo_linea}
                                                </span>
                                            </div>
                                        ) : (
                                            <span className="sin-asignar">Sin asignar</span>
                                        )}
                                    </td>
                                    <td>
                                        <div className="table-actions">
                                            <button 
                                                className="action-btn edit"
                                                onClick={() => {
                                                    setConductorSeleccionado(conductor);
                                                    setMostrarFormulario(true);
                                                }}
                                                title="Editar"
                                            >
                                                ✏️
                                            </button>
                                            <button 
                                                className="action-btn assign"
                                                onClick={() => {
                                                    setConductorSeleccionado(conductor);
                                                    setMostrarAsignacion(true);
                                                }}
                                                title="Asignar vehículo"
                                            >
                                                🚗
                                            </button>
                                            <button 
                                                className="action-btn delete"
                                                onClick={() => handleDelete(conductor.id)}
                                                title="Eliminar"
                                            >
                                                🗑️
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {conductores.length === 0 && (
                <div className="modern-empty">
                    <span>👤</span>
                    <p>No hay conductores registrados</p>
                    <button 
                        className="modern-btn-secondary" 
                        onClick={() => setMostrarFormulario(true)}
                    >
                        + Agregar primer conductor
                    </button>
                </div>
            )}

            {mostrarFormulario && (
                <FormularioConductor 
                    conductor={conductorSeleccionado}
                    onConductorGuardado={() => {
                        setMostrarFormulario(false);
                        cargarDatos();
                    }}
                    onCancelar={() => setMostrarFormulario(false)}
                />
            )}

            {mostrarAsignacion && conductorSeleccionado && (
                <AsignarVehiculo 
                    conductor={conductorSeleccionado}
                    onAsignacionCompleta={() => {
                        setMostrarAsignacion(false);
                        cargarDatos();
                    }}
                    onCancelar={() => setMostrarAsignacion(false)}
                />
            )}
        </div>
    );
}

export default ListaConductores;
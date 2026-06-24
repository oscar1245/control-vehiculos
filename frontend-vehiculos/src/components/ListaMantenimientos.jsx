import React, { useState, useEffect } from 'react';
import { getMantenimientos, deleteMantenimiento } from '../services/mantenimientosService';
import { getVehiculos } from '../services/vehiculosService';
import FormularioMantenimiento from './FormularioMantenimiento';
import { formatearNumero, formatearFecha } from '../utils/formatters';

function ListaMantenimientos() {
    const [mantenimientos, setMantenimientos] = useState([]);
    const [vehiculos, setVehiculos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [mantenimientoSeleccionado, setMantenimientoSeleccionado] = useState(null);
    const [filtroVehiculo, setFiltroVehiculo] = useState('');
    const [filtroTipo, setFiltroTipo] = useState('');

    const cargarDatos = async () => {
        try {
            const [mantenimientosData, vehiculosData] = await Promise.all([
                getMantenimientos(),
                getVehiculos()
            ]);
            setMantenimientos(mantenimientosData);
            setVehiculos(vehiculosData);
            setLoading(false);
        } catch (error) {
            console.error('Error:', error);
            setLoading(false);
        }
    };

    useEffect(() => {
        cargarDatos();
    }, []);

    const handleDelete = async (id) => {
        if (window.confirm('¿Estás seguro de eliminar este mantenimiento?')) {
            try {
                await deleteMantenimiento(id);
                cargarDatos();
            } catch (error) {
                console.error('Error:', error);
                alert('Error al eliminar el mantenimiento');
            }
        }
    };

    const mantenimientosFiltrados = mantenimientos.filter(m => {
        if (filtroVehiculo && m.vehiculo_id !== parseInt(filtroVehiculo)) return false;
        if (filtroTipo && m.tipo !== filtroTipo) return false;
        return true;
    });

    const getTipoColor = (tipo) => {
        switch(tipo) {
            case 'preventivo': return '#34c759';
            case 'correctivo': return '#ff3b30';
            case 'programado': return '#007aff';
            default: return '#8e8e93';
        }
    };

    const getTipoTexto = (tipo) => {
        switch(tipo) {
            case 'preventivo': return '🔧 Preventivo';
            case 'correctivo': return '⚠️ Correctivo';
            case 'programado': return '📅 Programado';
            default: return tipo;
        }
    };

    if (loading) {
        return <div className="loading">Cargando mantenimientos...</div>;
    }

    return (
        <div className="modern-module">
            <div className="modern-header">
                <div className="modern-title">
                    <span className="title-icon">🔧</span>
                    <h1>Mantenimientos</h1>
                </div>
                <button className="modern-btn-primary" onClick={() => {
                    setMantenimientoSeleccionado(null);
                    setMostrarFormulario(true);
                }}>
                    + Registrar Mantenimiento
                </button>
            </div>

            <div className="modern-filters">
                <select 
                    value={filtroVehiculo} 
                    onChange={(e) => setFiltroVehiculo(e.target.value)}
                    className="modern-select"
                >
                    <option value="">Todos los vehículos</option>
                    {vehiculos.map(v => (
                        <option key={v.id} value={v.id}>
                            {v.placa} - {v.marca} {v.linea}
                        </option>
                    ))}
                </select>
                
                <select 
                    value={filtroTipo} 
                    onChange={(e) => setFiltroTipo(e.target.value)}
                    className="modern-select"
                >
                    <option value="">Todos los tipos</option>
                    <option value="preventivo">Preventivo</option>
                    <option value="correctivo">Correctivo</option>
                    <option value="programado">Programado</option>
                </select>
            </div>

            <div className="modern-table-container">
                <table className="modern-table">
                    <thead>
                        <tr>
                            <th>Fecha</th>
                            <th>Vehículo</th>
                            <th>Tipo</th>
                            <th>Descripción</th>
                            <th>Taller</th>
                            <th>Kilometraje</th>
                            <th>Valor</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {mantenimientosFiltrados.map(m => (
                            <tr key={m.id}>
                                <td>{formatearFecha(m.fecha_trabajo)}</td>
                                <td>
                                    <div className="vehiculo-cell">
                                        <span className="vehiculo-placa">{m.placa}</span>
                                        <span className="vehiculo-modelo">{m.marca}</span>
                                    </div>
                                </td>
                                <td style={{ color: getTipoColor(m.tipo), fontWeight: 500 }}>
                                    {getTipoTexto(m.tipo)}
                                </td>
                                <td>{m.descripcion}</td>
                                <td>{m.taller || '-'}</td>
                                <td>{m.kilometraje ? m.kilometraje.toLocaleString() + ' km' : '-'}</td>
                                <td className="valor-negative">{formatearNumero(m.valor)}</td>
                                <td>
                                    <div className="table-actions">
                                        <button 
                                            className="action-btn edit"
                                            onClick={() => {
                                                setMantenimientoSeleccionado(m);
                                                setMostrarFormulario(true);
                                            }}
                                            title="Editar"
                                        >
                                            ✏️
                                        </button>
                                        <button 
                                            className="action-btn delete"
                                            onClick={() => handleDelete(m.id)}
                                            title="Eliminar"
                                        >
                                            🗑️
                                        </button>
                                        {m.soporte_url && (
                                            <a 
                                                href={`http://localhost:3000${m.soporte_url}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="comprobante-link"
                                                title="Ver comprobante"
                                            >
                                                📄
                                            </a>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {mantenimientosFiltrados.length === 0 && (
                <div className="modern-empty">
                    <span>🔧</span>
                    <p>No hay mantenimientos registrados</p>
                    <button className="modern-btn-secondary" onClick={() => setMostrarFormulario(true)}>
                        + Registrar primer mantenimiento
                    </button>
                </div>
            )}

            {mostrarFormulario && (
                <FormularioMantenimiento 
                    mantenimiento={mantenimientoSeleccionado}
                    vehiculos={vehiculos}
                    onMantenimientoGuardado={() => {
                        setMostrarFormulario(false);
                        cargarDatos();
                    }}
                    onCancelar={() => setMostrarFormulario(false)}
                />
            )}
        </div>
    );
}

export default ListaMantenimientos;
import React, { useState, useEffect } from 'react';
import { getCargas, deleteCarga, getEstadisticas } from '../services/combustibleService';
import { getVehiculos } from '../services/vehiculosService';
import { getConductores } from '../services/conductoresService';
import FormularioCombustible from './FormularioCombustible';
import { formatearNumero, formatearFecha } from '../utils/formatters';

function ListaCombustible() {
    const [cargas, setCargas] = useState([]);
    const [vehiculos, setVehiculos] = useState([]);
    const [conductores, setConductores] = useState([]);
    const [estadisticas, setEstadisticas] = useState({});
    const [loading, setLoading] = useState(true);
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [cargaSeleccionada, setCargaSeleccionada] = useState(null);
    const [filtroVehiculo, setFiltroVehiculo] = useState('');
    const [fechaInicio, setFechaInicio] = useState('');
    const [fechaFin, setFechaFin] = useState('');

    const cargarDatos = async () => {
        try {
            const [cargasData, vehiculosData, conductoresData, statsData] = await Promise.all([
                getCargas(),
                getVehiculos(),
                getConductores(),
                getEstadisticas()
            ]);
            setCargas(cargasData);
            setVehiculos(vehiculosData);
            setConductores(conductoresData);
            setEstadisticas(statsData);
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
        if (window.confirm('¿Estás seguro de eliminar esta carga?')) {
            try {
                await deleteCarga(id);
                cargarDatos();
            } catch (error) {
                alert('Error al eliminar');
            }
        }
    };

    const cargasFiltradas = cargas.filter(carga => {
        if (filtroVehiculo && carga.vehiculo_id !== parseInt(filtroVehiculo)) return false;
        if (fechaInicio && carga.fecha < fechaInicio) return false;
        if (fechaFin && carga.fecha > fechaFin) return false;
        return true;
    });

    const totalGastado = cargasFiltradas.reduce((sum, c) => sum + (c.valor_total || 0), 0);
    const totalGalones = cargasFiltradas.reduce((sum, c) => sum + (c.galones || 0), 0);

    if (loading) {
        return <div className="loading">Cargando...</div>;
    }

    return (
        <div className="modern-module">
            <div className="modern-header">
                <div className="modern-title">
                    <span className="title-icon">⛽</span>
                    <h1>Control de Combustible</h1>
                </div>
                <button className="modern-btn-primary" onClick={() => {
                    setCargaSeleccionada(null);
                    setMostrarFormulario(true);
                }}>
                    + Registrar Carga
                </button>
            </div>

            {/* Tarjetas de estadísticas */}
            <div className="stats-cards-grid">
                <div className="stat-card-horizontal">
                    <div className="stat-card-icon">💰</div>
                    <div className="stat-card-content">
                        <span className="stat-card-label">Total Gastado</span>
                        <span className="stat-card-value">{formatearNumero(estadisticas.total_gastado)}</span>
                    </div>
                </div>
                <div className="stat-card-horizontal">
                    <div className="stat-card-icon">⛽</div>
                    <div className="stat-card-content">
                        <span className="stat-card-label">Total Galones</span>
                        <span className="stat-card-value">{estadisticas.total_galones?.toLocaleString() || 0}</span>
                    </div>
                </div>
                <div className="stat-card-horizontal">
                    <div className="stat-card-icon">📊</div>
                    <div className="stat-card-content">
                        <span className="stat-card-label">Precio Promedio</span>
                        <span className="stat-card-value">{formatearNumero(estadisticas.precio_promedio)}</span>
                    </div>
                </div>
                <div className="stat-card-horizontal">
                    <div className="stat-card-icon">📋</div>
                    <div className="stat-card-content">
                        <span className="stat-card-label">N° Cargas</span>
                        <span className="stat-card-value">{cargas.length}</span>
                    </div>
                </div>
            </div>

            {/* Filtros */}
            <div className="filtros-container">
                <select value={filtroVehiculo} onChange={(e) => setFiltroVehiculo(e.target.value)} className="filtro-select">
                    <option value="">Todos los vehículos</option>
                    {vehiculos.map(v => (
                        <option key={v.id} value={v.id}>{v.placa} - {v.marca} {v.linea}</option>
                    ))}
                </select>
                <input type="date" value={fechaInicio} onChange={(e) => setFechaInicio(e.target.value)} className="filtro-date" />
                <input type="date" value={fechaFin} onChange={(e) => setFechaFin(e.target.value)} className="filtro-date" />
            </div>

            {/* Resumen filtrado */}
            <div className="resumen-filtrado">
                <div className="resumen-item">
                    <span className="resumen-label">Total Gastado</span>
                    <span className="resumen-valor">{formatearNumero(totalGastado)}</span>
                </div>
                <div className="resumen-item">
                    <span className="resumen-label">Total Galones</span>
                    <span className="resumen-valor">{totalGalones.toLocaleString()} gl</span>
                </div>
                <div className="resumen-item">
                    <span className="resumen-label">N° Cargas</span>
                    <span className="resumen-valor">{cargasFiltradas.length}</span>
                </div>
            </div>

            {/* Tabla */}
            <div className="tabla-container">
                <table className="tabla">
                    <thead>
                        <tr>
                            <th>Fecha</th>
                            <th>Vehículo</th>
                            <th>Conductor</th>
                            <th>Galones</th>
                            <th>Precio/Gl</th>
                            <th>Total</th>
                            <th>Estación</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {cargasFiltradas.map(carga => (
                            <tr key={carga.id}>
                                <td>{formatearFecha(carga.fecha)}</td>
                                <td>{carga.placa} - {carga.marca}</td>
                                <td>{carga.conductor_nombre || '-'}</td>
                                <td>{carga.galones?.toLocaleString()} gl</td>
                                <td>{formatearNumero(carga.precio_galon)}</td>
                                <td className="valor-total">{formatearNumero(carga.valor_total)}</td>
                                <td>{carga.estacion_servicio || '-'}</td>
                                <td>
                                    <div className="acciones">
                                        <button className="btn-editar" onClick={() => {
                                            setCargaSeleccionada(carga);
                                            setMostrarFormulario(true);
                                        }}>✏️</button>
                                        <button className="btn-eliminar" onClick={() => handleDelete(carga.id)}>🗑️</button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {cargasFiltradas.length === 0 && (
                <div className="empty-state">
                    <span>⛽</span>
                    <p>No hay cargas registradas</p>
                    <button className="modern-btn-secondary" onClick={() => setMostrarFormulario(true)}>+ Registrar primera carga</button>
                </div>
            )}

            {mostrarFormulario && (
                <FormularioCombustible 
                    carga={cargaSeleccionada}
                    vehiculos={vehiculos}
                    conductores={conductores}
                    onCargaGuardada={() => {
                        setMostrarFormulario(false);
                        cargarDatos();
                    }}
                    onCancelar={() => setMostrarFormulario(false)}
                />
            )}
        </div>
    );
}

export default ListaCombustible;
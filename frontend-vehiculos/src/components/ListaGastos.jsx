import React, { useState, useEffect } from 'react';
import { getGastos, deleteGasto } from '../services/gastosService';
import { getVehiculos } from '../services/vehiculosService';
import FormularioGasto from './FormularioGasto';
import { formatearNumero, formatearFecha } from '../utils/formatters';

function ListaGastos() {
    const [gastos, setGastos] = useState([]);
    const [vehiculos, setVehiculos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [gastoSeleccionado, setGastoSeleccionado] = useState(null);
    const [filtroVehiculo, setFiltroVehiculo] = useState('');
    const [filtroCategoria, setFiltroCategoria] = useState('');
    const [fechaInicio, setFechaInicio] = useState('');
    const [fechaFin, setFechaFin] = useState('');

    const cargarDatos = async () => {
        try {
            const [gastosData, vehiculosData] = await Promise.all([
                getGastos(),
                getVehiculos()
            ]);
            setGastos(gastosData);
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
        if (window.confirm('¿Estás seguro de eliminar este gasto?')) {
            try {
                await deleteGasto(id);
                cargarDatos();
            } catch (error) {
                console.error('Error:', error);
                alert('Error al eliminar el gasto');
            }
        }
    };

    const gastosFiltrados = gastos.filter(gasto => {
        if (filtroVehiculo && gasto.vehiculo_id !== parseInt(filtroVehiculo)) return false;
        if (filtroCategoria && gasto.categoria !== filtroCategoria) return false;
        if (fechaInicio && gasto.fecha < fechaInicio) return false;
        if (fechaFin && gasto.fecha > fechaFin) return false;
        return true;
    });

    const totalGastos = gastosFiltrados.reduce((sum, gasto) => sum + gasto.valor, 0);

    const categorias = [...new Set(gastos.map(g => g.categoria).filter(Boolean))];

    if (loading) {
        return <div className="loading">Cargando gastos...</div>;
    }

    return (
        <div className="modern-module">
            <div className="modern-header">
                <div className="modern-title">
                    <span className="title-icon">💸</span>
                    <h1>Gastos</h1>
                </div>
                <button className="modern-btn-primary" onClick={() => {
                    setGastoSeleccionado(null);
                    setMostrarFormulario(true);
                }}>
                    + Registrar Gasto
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
                    value={filtroCategoria} 
                    onChange={(e) => setFiltroCategoria(e.target.value)}
                    className="modern-select"
                >
                    <option value="">Todas las categorías</option>
                    {categorias.map(c => (
                        <option key={c} value={c}>{c}</option>
                    ))}
                </select>
                
                <input
                    type="date"
                    value={fechaInicio}
                    onChange={(e) => setFechaInicio(e.target.value)}
                    className="modern-date"
                />
                
                <input
                    type="date"
                    value={fechaFin}
                    onChange={(e) => setFechaFin(e.target.value)}
                    className="modern-date"
                />
            </div>

            <div className="modern-summary">
                <div className="summary-card">
                    <div className="summary-icon">💸</div>
                    <div className="summary-info">
                        <span className="summary-label">Total Gastos</span>
                        <span className="summary-value negative">{formatearNumero(totalGastos)}</span>
                    </div>
                </div>
                <div className="summary-card">
                    <div className="summary-icon">📊</div>
                    <div className="summary-info">
                        <span className="summary-label">Número de Transacciones</span>
                        <span className="summary-value">{gastosFiltrados.length}</span>
                    </div>
                </div>
            </div>

            <div className="modern-table-container">
                <table className="modern-table">
                    <thead>
                        <tr>
                            <th>Fecha</th>
                            <th>Vehículo</th>
                            <th>Categoría</th>
                            <th>Descripción</th>
                            <th>Valor</th>
                            <th>Comprobante</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {gastosFiltrados.map(gasto => (
                            <tr key={gasto.id}>
                                <td>{formatearFecha(gasto.fecha)}</td>
                                <td>
                                    <div className="vehiculo-cell">
                                        <span className="vehiculo-placa">{gasto.placa}</span>
                                        <span className="vehiculo-modelo">{gasto.marca}</span>
                                    </div>
                                </td>
                                <td>
                                    <span className="categoria-badge">{gasto.categoria}</span>
                                </td>
                                <td>{gasto.descripcion}</td>
                                <td className="valor-negative">{formatearNumero(gasto.valor)}</td>
                                <td>
                                    {gasto.comprobante_url && (
                                        <a 
                                            href={`http://localhost:3000${gasto.comprobante_url}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="comprobante-link"
                                        >
                                            📄 Ver
                                        </a>
                                    )}
                                </td>
                                <td>
                                    <div className="table-actions">
                                        <button 
                                            className="action-btn edit"
                                            onClick={() => {
                                                setGastoSeleccionado(gasto);
                                                setMostrarFormulario(true);
                                            }}
                                            title="Editar"
                                        >
                                            ✏️
                                        </button>
                                        <button 
                                            className="action-btn delete"
                                            onClick={() => handleDelete(gasto.id)}
                                            title="Eliminar"
                                        >
                                            🗑️
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {gastosFiltrados.length === 0 && (
                <div className="modern-empty">
                    <span>📭</span>
                    <p>No hay gastos registrados</p>
                    <button className="modern-btn-secondary" onClick={() => setMostrarFormulario(true)}>
                        + Registrar primer gasto
                    </button>
                </div>
            )}

            {mostrarFormulario && (
                <FormularioGasto 
                    gasto={gastoSeleccionado}
                    vehiculos={vehiculos}
                    onGastoGuardado={() => {
                        setMostrarFormulario(false);
                        cargarDatos();
                    }}
                    onCancelar={() => setMostrarFormulario(false)}
                />
            )}
        </div>
    );
}

export default ListaGastos;
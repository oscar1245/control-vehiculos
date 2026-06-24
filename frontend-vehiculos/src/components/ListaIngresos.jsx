import React, { useState, useEffect } from 'react';
import { getIngresos, deleteIngreso } from '../services/ingresosService';
import { getVehiculos } from '../services/vehiculosService';
import FormularioIngreso from './FormularioIngreso';

// Función para formatear números
const formatearNumero = (numero) => {
    if (numero === undefined || numero === null) return '$0';
    let num = typeof numero === 'string' ? parseFloat(numero) : numero;
    if (isNaN(num)) return '$0';
    return '$' + num.toLocaleString('es-CO');
};

// Función para formatear fecha
const formatearFecha = (fecha) => {
    if (!fecha) return '-';
    return new Date(fecha).toLocaleDateString('es-CO');
};

function ListaIngresos() {
    const [ingresos, setIngresos] = useState([]);
    const [vehiculos, setVehiculos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [ingresoSeleccionado, setIngresoSeleccionado] = useState(null);
    const [filtroVehiculo, setFiltroVehiculo] = useState('');
    const [fechaInicio, setFechaInicio] = useState('');
    const [fechaFin, setFechaFin] = useState('');

    const cargarDatos = async () => {
        try {
            const [ingresosData, vehiculosData] = await Promise.all([
                getIngresos(),
                getVehiculos()
            ]);
            setIngresos(ingresosData);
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
        if (window.confirm('¿Estás seguro de eliminar este ingreso?')) {
            try {
                await deleteIngreso(id);
                cargarDatos();
            } catch (error) {
                console.error('Error:', error);
                alert('Error al eliminar el ingreso');
            }
        }
    };

    const ingresosFiltrados = ingresos.filter(ingreso => {
        if (filtroVehiculo && ingreso.vehiculo_id !== parseInt(filtroVehiculo)) return false;
        if (fechaInicio && ingreso.fecha < fechaInicio) return false;
        if (fechaFin && ingreso.fecha > fechaFin) return false;
        return true;
    });

    const totalIngresos = ingresosFiltrados.reduce((sum, ingreso) => sum + ingreso.valor, 0);

    if (loading) {
        return <div className="loading">Cargando ingresos...</div>;
    }

    return (
        <div className="modern-module">
            <div className="modern-header">
                <div className="modern-title">
                    <span className="title-icon">💰</span>
                    <h1>Ingresos</h1>
                </div>
                <button className="modern-btn-primary" onClick={() => {
                    setIngresoSeleccionado(null);
                    setMostrarFormulario(true);
                }}>
                    + Registrar Ingreso
                </button>
            </div>

            {/* Filtros modernos */}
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
                
                <input
                    type="date"
                    value={fechaInicio}
                    onChange={(e) => setFechaInicio(e.target.value)}
                    className="modern-date"
                    placeholder="Fecha inicio"
                />
                
                <input
                    type="date"
                    value={fechaFin}
                    onChange={(e) => setFechaFin(e.target.value)}
                    className="modern-date"
                    placeholder="Fecha fin"
                />
            </div>

            {/* Tarjetas de resumen modernas */}
            <div className="modern-summary">
                <div className="summary-card">
                    <div className="summary-icon">💰</div>
                    <div className="summary-info">
                        <span className="summary-label">Total Ingresos</span>
                        <span className="summary-value positive">{formatearNumero(totalIngresos)}</span>
                    </div>
                </div>
                <div className="summary-card">
                    <div className="summary-icon">📊</div>
                    <div className="summary-info">
                        <span className="summary-label">Número de Transacciones</span>
                        <span className="summary-value">{ingresosFiltrados.length}</span>
                    </div>
                </div>
            </div>

            {/* Tabla moderna */}
            <div className="modern-table-container">
                <table className="modern-table">
                    <thead>
                        <tr>
                            <th>Fecha</th>
                            <th>Vehículo</th>
                            <th>Concepto</th>
                            <th>Cliente/Empresa</th>
                            <th>Tipo Pago</th>
                            <th>Valor</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {ingresosFiltrados.map(ingreso => (
                            <tr key={ingreso.id}>
                                <td>{formatearFecha(ingreso.fecha)}</td>
                                <td>
                                    <div className="vehiculo-cell">
                                        <span className="vehiculo-placa">{ingreso.placa}</span>
                                        <span className="vehiculo-modelo">{ingreso.marca}</span>
                                    </div>
                                </td>
                                <td>{ingreso.concepto}</td>
                                <td>{ingreso.empresa_cliente || '-'}</td>
                                <td>
                                    <span className={`pago-badge pago-${ingreso.tipo_pago?.toLowerCase() || 'efectivo'}`}>
                                        {ingreso.tipo_pago || 'Efectivo'}
                                    </span>
                                </td>
                                <td className="valor-positive">{formatearNumero(ingreso.valor)}</td>
                                <td>
                                    <div className="table-actions">
                                        <button 
                                            className="action-btn edit"
                                            onClick={() => {
                                                setIngresoSeleccionado(ingreso);
                                                setMostrarFormulario(true);
                                            }}
                                            title="Editar"
                                        >
                                            ✏️
                                        </button>
                                        <button 
                                            className="action-btn delete"
                                            onClick={() => handleDelete(ingreso.id)}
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

            {ingresosFiltrados.length === 0 && (
                <div className="modern-empty">
                    <span>📭</span>
                    <p>No hay ingresos registrados</p>
                    <button className="modern-btn-secondary" onClick={() => setMostrarFormulario(true)}>
                        + Registrar primer ingreso
                    </button>
                </div>
            )}

            {mostrarFormulario && (
                <FormularioIngreso 
                    ingreso={ingresoSeleccionado}
                    vehiculos={vehiculos}
                    onIngresoGuardado={() => {
                        setMostrarFormulario(false);
                        cargarDatos();
                    }}
                    onCancelar={() => setMostrarFormulario(false)}
                />
            )}
        </div>
    );
}

export default ListaIngresos;
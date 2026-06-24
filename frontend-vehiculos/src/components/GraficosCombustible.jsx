import React, { useState, useEffect } from 'react';
import {
    BarChart, Bar, LineChart, Line,
    XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import {
    getConsumoCombustible,
    getTendenciaPrecios,
    getRendimientoCombustible,
    getResumenCombustible
} from '../services/dashboardService';

const formatearNumero = (numero) => {
    if (numero === undefined || numero === null) return '$0';
    let num = typeof numero === 'string' ? parseFloat(numero) : numero;
    if (isNaN(num)) return '$0';
    return '$' + num.toLocaleString('es-CO');
};

function GraficosCombustible() {
    const [consumo, setConsumo] = useState([]);
    const [tendencia, setTendencia] = useState([]);
    const [rendimiento, setRendimiento] = useState([]);
    const [resumen, setResumen] = useState({});
    const [loading, setLoading] = useState(true);
    const [tipoGrafico, setTipoGrafico] = useState('barras');

    useEffect(() => {
        cargarDatos();
    }, []);

    const cargarDatos = async () => {
        try {
            const [consumoData, tendenciaData, rendimientoData, resumenData] = await Promise.all([
                getConsumoCombustible(),
                getTendenciaPrecios(),
                getRendimientoCombustible(),
                getResumenCombustible()
            ]);
            setConsumo(consumoData.filter(c => c.total_gastado > 0));
            setTendencia(tendenciaData);
            setRendimiento(rendimientoData.filter(r => r.rendimiento_km_galon > 0));
            setResumen(resumenData);
            setLoading(false);
        } catch (error) {
            console.error('Error:', error);
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="loading">Cargando...</div>;
    }

    return (
        <div className="combustible-dashboard">
            <h3 style={{ fontSize: '16px', marginBottom: '16px' }}>⛽ Estadísticas de Combustible</h3>

            <div className="combustible-stats">
                <div className="stat-card-combustible">
                    <div className="stat-icon">⛽</div>
                    <div className="stat-info">
                        <span className="stat-label">Gasto del Mes</span>
                        <span className="stat-value">{formatearNumero(resumen.gasto_mes)}</span>
                    </div>
                </div>
                <div className="stat-card-combustible">
                    <div className="stat-icon">📊</div>
                    <div className="stat-info">
                        <span className="stat-label">Galones</span>
                        <span className="stat-value">{resumen.galones_mes?.toLocaleString() || 0}</span>
                    </div>
                </div>
                <div className="stat-card-combustible">
                    <div className="stat-icon">💰</div>
                    <div className="stat-info">
                        <span className="stat-label">Precio Promedio</span>
                        <span className="stat-value">{formatearNumero(resumen.precio_promedio)}</span>
                    </div>
                </div>
                {resumen.mayor_consumo && (
                    <div className="stat-card-combustible">
                        <div className="stat-icon">🏆</div>
                        <div className="stat-info">
                            <span className="stat-label">Mayor Consumo</span>
                            <span className="stat-value">{resumen.mayor_consumo.placa}</span>
                        </div>
                    </div>
                )}
            </div>

            <div className="grafico-selector">
                <button className={`selector-btn ${tipoGrafico === 'barras' ? 'active' : ''}`} onClick={() => setTipoGrafico('barras')}>
                    📊 Consumo por Vehículo
                </button>
                <button className={`selector-btn ${tipoGrafico === 'tendencia' ? 'active' : ''}`} onClick={() => setTipoGrafico('tendencia')}>
                    📈 Tendencia de Precios
                </button>
                <button className={`selector-btn ${tipoGrafico === 'rendimiento' ? 'active' : ''}`} onClick={() => setTipoGrafico('rendimiento')}>
                    🏎️ Rendimiento (km/galón)
                </button>
            </div>

            {tipoGrafico === 'barras' && (
                <div className="grafico-card">
                    {consumo.length > 0 ? (
                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={consumo}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="placa" />
                                <YAxis yAxisId="left" tickFormatter={(v) => `$${(v/1000).toFixed(0)}k`} />
                                <YAxis yAxisId="right" orientation="right" />
                                <Tooltip formatter={(value, name) => name === 'Gasto Total' ? formatearNumero(value) : `${value} gl`} />
                                <Legend />
                                <Bar yAxisId="left" dataKey="total_gastado" fill="#ff3b30" name="Gasto Total" />
                                <Bar yAxisId="right" dataKey="total_galones" fill="#007aff" name="Galones" />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="no-data">No hay datos</div>
                    )}
                </div>
            )}

            {tipoGrafico === 'tendencia' && (
                <div className="grafico-card">
                    {tendencia.length > 0 ? (
                        <ResponsiveContainer width="100%" height={250}>
                            <LineChart data={tendencia}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="mes" />
                                <YAxis tickFormatter={(v) => formatearNumero(v)} />
                                <Tooltip formatter={(v) => formatearNumero(v)} />
                                <Legend />
                                <Line type="monotone" dataKey="precio" stroke="#ff3b30" name="Precio" strokeWidth={2} />
                                <Line type="monotone" dataKey="galones" stroke="#34c759" name="Galones" strokeWidth={2} />
                            </LineChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="no-data">No hay datos</div>
                    )}
                </div>
            )}

            {tipoGrafico === 'rendimiento' && (
                <div className="grafico-card">
                    {rendimiento.length > 0 ? (
                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={rendimiento} layout="vertical" margin={{ left: 40 }}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis type="number" tickFormatter={(v) => `${v} km/gl`} />
                                <YAxis type="category" dataKey="placa" width={60} />
                                <Tooltip formatter={(v) => `${v} km/galón`} />
                                <Bar dataKey="rendimiento_km_galon" fill="#34c759" name="km/galón" />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="no-data">No hay datos</div>
                    )}
                </div>
            )}
        </div>
    );
}

export default GraficosCombustible;
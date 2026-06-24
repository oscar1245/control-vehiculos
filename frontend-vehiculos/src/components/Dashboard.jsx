import React, { useState, useEffect } from 'react';
import {
    LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
    AreaChart, Area, RadarChart, Radar, PolarGrid, PolarAngleAxis,
    PolarRadiusAxis, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import {
    getEstadisticas,
    getComparativoIngresosGastos,
    getGastosPorCategoria,
    getVehiculosTop,
    getAlertasRecientes,
    getRendimientoVehiculos,
    getActividadSemanal,
    getTendenciasCostos,
    getKPIs
} from '../services/dashboardService';
import GraficosCombustible from './GraficosCombustible';

const formatearNumero = (numero) => {
    if (numero === undefined || numero === null) return '$0';
    let num = typeof numero === 'string' ? parseFloat(numero) : numero;
    if (isNaN(num)) return '$0';
    return '$' + num.toLocaleString('es-CO');
};

function Dashboard() {
    const [estadisticas, setEstadisticas] = useState({});
    const [datosComparativos, setDatosComparativos] = useState([]);
    const [gastosPorCategoria, setGastosPorCategoria] = useState([]);
    const [vehiculosTop, setVehiculosTop] = useState([]);
    const [alertas, setAlertas] = useState([]);
    const [rendimientoVehiculos, setRendimientoVehiculos] = useState([]);
    const [actividadSemanal, setActividadSemanal] = useState([]);
    const [tendenciasCostos, setTendenciasCostos] = useState([]);
    const [kpis, setKpis] = useState({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        cargarDatos();
    }, []);

    const cargarDatos = async () => {
        try {
            const [
                stats, comparativo, gastosCat, topData, alertasData,
                rendimiento, actividad, tendencias, kpisData
            ] = await Promise.all([
                getEstadisticas(),
                getComparativoIngresosGastos(),
                getGastosPorCategoria(),
                getVehiculosTop(),
                getAlertasRecientes(),
                getRendimientoVehiculos(),
                getActividadSemanal(),
                getTendenciasCostos(),
                getKPIs()
            ]);
            
            const statsConvertidas = {
                ...stats,
                total_ingresos: typeof stats.total_ingresos === 'string' ? parseFloat(stats.total_ingresos) : (stats.total_ingresos || 0),
                total_gastos: typeof stats.total_gastos === 'string' ? parseFloat(stats.total_gastos) : (stats.total_gastos || 0),
                costo_mantenimiento: typeof stats.costo_mantenimiento === 'string' ? parseFloat(stats.costo_mantenimiento) : (stats.costo_mantenimiento || 0)
            };
            
            const gastosCatConvertidos = gastosCat.map(g => ({
                ...g,
                total: typeof g.total === 'string' ? parseFloat(g.total) : (g.total || 0)
            }));
            
            setEstadisticas(statsConvertidas);
            setDatosComparativos(comparativo);
            setGastosPorCategoria(gastosCatConvertidos);
            setVehiculosTop(topData);
            setAlertas(alertasData);
            setRendimientoVehiculos(rendimiento);
            setActividadSemanal(actividad);
            setTendenciasCostos(tendencias);
            setKpis(kpisData);
            setLoading(false);
        } catch (error) {
            console.error('Error:', error);
            setLoading(false);
        }
    };

    const COLORS = ['#007aff', '#34c759', '#ff3b30', '#ff9500', '#5856d6', '#af52de'];
    const gastosConDatos = gastosPorCategoria.filter(g => g.total > 0);
    const balanceNeto = estadisticas.total_ingresos - estadisticas.total_gastos - estadisticas.costo_mantenimiento;

    const radarData = rendimientoVehiculos.map(v => ({
        subject: v.placa,
        A: Math.min((v.ingresos / 1000000) * 100, 100),
        fullMark: 100
    }));

    const donutData = gastosConDatos.map((item, index) => ({
        name: item.categoria,
        value: item.total,
        fill: COLORS[index % COLORS.length]
    }));

    if (loading) {
        return <div className="loading">Cargando dashboard...</div>;
    }

    return (
        <div className="dashboard-layout">
            {/* Columna izquierda */}
            <div className="dashboard-stats-column">
                <div className="stats-section">
                    <h3>📊 KPIs</h3>
                    <div className="kpi-grid">
                        <div className="kpi-card">
                            <div className="kpi-icon">💰</div>
                            <div className="kpi-info">
                                <label>Ingresos Mensuales</label>
                                <span className="kpi-value">{formatearNumero(kpis.ingresos?.actual)}</span>
                                <span className={`kpi-tendencia ${kpis.ingresos?.tendencia >= 0 ? 'positiva' : 'negativa'}`}>
                                    {kpis.ingresos?.tendencia >= 0 ? '▲' : '▼'} {formatearNumero(Math.abs(kpis.ingresos?.tendencia || 0))}
                                </span>
                            </div>
                        </div>
                        <div className="kpi-card">
                            <div className="kpi-icon">💸</div>
                            <div className="kpi-info">
                                <label>Gastos Mensuales</label>
                                <span className="kpi-value">{formatearNumero(kpis.gastos?.actual)}</span>
                                <span className={`kpi-tendencia ${kpis.gastos?.tendencia <= 0 ? 'positiva' : 'negativa'}`}>
                                    {kpis.gastos?.tendencia <= 0 ? '▼' : '▲'} {formatearNumero(Math.abs(kpis.gastos?.tendencia || 0))}
                                </span>
                            </div>
                        </div>
                        <div className="kpi-card">
                            <div className="kpi-icon">⚡</div>
                            <div className="kpi-info">
                                <label>Eficiencia</label>
                                <span className="kpi-value">{kpis.eficiencia?.actual || 0}%</span>
                                <span className={`kpi-tendencia ${kpis.eficiencia?.tendencia <= 0 ? 'positiva' : 'negativa'}`}>
                                    {kpis.eficiencia?.tendencia <= 0 ? '▼' : '▲'} {Math.abs(kpis.eficiencia?.tendencia || 0)}%
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="stats-section">
                    <h3>📊 Flota</h3>
                    <div className="stat-card-mini">
                        <span className="stat-icon">🚗</span>
                        <div className="stat-content">
                            <label>Total Vehículos</label>
                            <span className="stat-value">{estadisticas.total_vehiculos}</span>
                        </div>
                    </div>
                    <div className="stat-card-mini">
                        <span className="stat-icon">👤</span>
                        <div className="stat-content">
                            <label>Total Conductores</label>
                            <span className="stat-value">{estadisticas.total_conductores}</span>
                        </div>
                    </div>
                    <div className="stat-card-mini">
                        <span className="stat-icon">🔧</span>
                        <div className="stat-content">
                            <label>Total Mantenimientos</label>
                            <span className="stat-value">{estadisticas.total_mantenimientos}</span>
                        </div>
                    </div>
                </div>

                <div className="stats-section">
                    <h3>💰 Finanzas (30 días)</h3>
                    <div className="stat-card-mini">
                        <span className="stat-icon">📈</span>
                        <div className="stat-content">
                            <label>Ingresos</label>
                            <span className="stat-value">{formatearNumero(estadisticas.total_ingresos)}</span>
                        </div>
                    </div>
                    <div className="stat-card-mini">
                        <span className="stat-icon">📉</span>
                        <div className="stat-content">
                            <label>Gastos</label>
                            <span className="stat-value">{formatearNumero(estadisticas.total_gastos)}</span>
                        </div>
                    </div>
                    <div className="stat-card-mini">
                        <span className="stat-icon">🔧</span>
                        <div className="stat-content">
                            <label>Mantenimiento</label>
                            <span className="stat-value">{formatearNumero(estadisticas.costo_mantenimiento)}</span>
                        </div>
                    </div>
                    <div className="stat-card-mini">
                        <span className="stat-icon">⚖️</span>
                        <div className="stat-content">
                            <label>Balance Neto</label>
                            <span className={`stat-value ${balanceNeto >= 0 ? 'positivo' : 'negativo'}`}>
                                {formatearNumero(balanceNeto)}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="stats-section">
                    <h3>⚠️ Alertas</h3>
                    <div className="alertas-mini">
                        {alertas.length > 0 ? (
                            alertas.slice(0, 5).map(alerta => (
                                <div key={alerta.id} className={`alerta-mini alerta-${alerta.tipo}`}>
                                    {alerta.mensaje}
                                </div>
                            ))
                        ) : (
                            <div className="no-alertas-mini">✅ Sin alertas pendientes</div>
                        )}
                    </div>
                </div>
            </div>

            {/* Columna derecha */}
            <div className="dashboard-charts-column">
                <div className="chart-card">
                    <h3>📈 Tendencia Ingresos vs Gastos</h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <AreaChart data={datosComparativos}>
                            <defs>
                                <linearGradient id="colorIngresos" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#34c759" stopOpacity={0.8}/>
                                    <stop offset="95%" stopColor="#34c759" stopOpacity={0}/>
                                </linearGradient>
                                <linearGradient id="colorGastos" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#ff3b30" stopOpacity={0.8}/>
                                    <stop offset="95%" stopColor="#ff3b30" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="mes" />
                            <YAxis />
                            <Tooltip formatter={(value) => formatearNumero(value)} />
                            <Legend />
                            <Area type="monotone" dataKey="ingresos" stroke="#34c759" fill="url(#colorIngresos)" name="Ingresos" />
                            <Area type="monotone" dataKey="gastos" stroke="#ff3b30" fill="url(#colorGastos)" name="Gastos" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                <div className="chart-card">
                    <h3>🥧 Gastos por Categoría</h3>
                    {donutData.length > 0 ? (
                        <div className="donut-container">
                            <ResponsiveContainer width="100%" height={220}>
                                <PieChart>
                                    <Pie
                                        data={donutData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="value"
                                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                    >
                                        {donutData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.fill} />
                                        ))}
                                    </Pie>
                                    <Tooltip formatter={(value) => formatearNumero(value)} />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="donut-total">
                                <div className="donut-total-label">Total Gastos</div>
                                <div className="donut-total-value">{formatearNumero(donutData.reduce((sum, d) => sum + d.value, 0))}</div>
                            </div>
                        </div>
                    ) : (
                        <div className="no-data">No hay datos</div>
                    )}
                </div>

                <div className="chart-card">
                    <h3>📊 Tendencias de Costos</h3>
                    {tendenciasCostos.length > 0 ? (
                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={tendenciasCostos}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="mes" />
                                <YAxis />
                                <Tooltip formatter={(value) => formatearNumero(value)} />
                                <Legend />
                                <Bar dataKey="combustible" stackId="a" fill="#ff9500" name="Combustible" />
                                <Bar dataKey="mantenimiento" stackId="a" fill="#ff3b30" name="Mantenimiento" />
                                <Bar dataKey="peajes" stackId="a" fill="#5856d6" name="Peajes" />
                                <Bar dataKey="viaticos" stackId="a" fill="#af52de" name="Viáticos" />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="no-data">Sin datos</div>
                    )}
                </div>

                {radarData.length > 0 && (
                    <div className="chart-card">
                        <h3>🎯 Rendimiento de Vehículos</h3>
                        <ResponsiveContainer width="100%" height={250}>
                            <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                                <PolarGrid />
                                <PolarAngleAxis dataKey="subject" />
                                <PolarRadiusAxis angle={30} domain={[0, 100]} />
                                <Radar name="Rendimiento" dataKey="A" stroke="#007aff" fill="#007aff" fillOpacity={0.6} />
                                <Tooltip />
                                <Legend />
                            </RadarChart>
                        </ResponsiveContainer>
                    </div>
                )}

                <div className="chart-card">
                    <h3>📅 Actividad Semanal</h3>
                    {actividadSemanal.length > 0 ? (
                        <ResponsiveContainer width="100%" height={200}>
                            <BarChart data={actividadSemanal}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="dia" />
                                <YAxis />
                                <Tooltip formatter={(value) => formatearNumero(value)} />
                                <Bar dataKey="ingresos" fill="#34c759" radius={[8, 8, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="no-data">Sin datos</div>
                    )}
                </div>

                <GraficosCombustible />

                <div className="chart-card">
                    <h3>🏆 Ranking de Vehículos</h3>
                    {vehiculosTop.filter(v => v.total_ingresos > 0).length > 0 ? (
                        <ResponsiveContainer width="100%" height={200}>
                            <BarChart data={vehiculosTop.filter(v => v.total_ingresos > 0)} layout="vertical" margin={{ left: 40 }}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis type="number" tickFormatter={(value) => formatearNumero(value)} />
                                <YAxis type="category" dataKey="placa" width={60} />
                                <Tooltip formatter={(value) => formatearNumero(value)} />
                                <Bar dataKey="total_ingresos" fill="#007aff" radius={[0, 8, 8, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="no-data">Sin datos</div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Dashboard;
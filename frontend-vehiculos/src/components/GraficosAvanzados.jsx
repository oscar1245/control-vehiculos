import React, { useState, useEffect } from 'react';
import {
    AreaChart, Area, RadarChart, Radar, PolarGrid, PolarAngleAxis,
    PolarRadiusAxis, RadialBarChart, RadialBar, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
    BarChart, Bar, LineChart, Line, ComposedChart
} from 'recharts';
import { getIngresosPorMes, getGastosPorMes, getGastosPorCategoria } from '../services/dashboardService';
import { getCargas } from '../services/combustibleService';
import { getMantenimientos } from '../services/mantenimientosService';

const formatearNumero = (numero) => {
    if (numero === undefined || numero === null) return '$0';
    return '$' + numero.toLocaleString('es-CO');
};

function GraficosAvanzados() {
    const [datosComparativos, setDatosComparativos] = useState([]);
    const [datosCombustible, setDatosCombustible] = useState([]);
    const [datosMantenimiento, setDatosMantenimiento] = useState([]);
    const [datosCategorias, setDatosCategorias] = useState([]);
    const [estadisticasCombustible, setEstadisticasCombustible] = useState({});
    const [estadisticasMantenimiento, setEstadisticasMantenimiento] = useState({});
    const [tipoGrafico, setTipoGrafico] = useState('comparativo');
    const [loading, setLoading] = useState(true);

    const COLORS = ['#007aff', '#34c759', '#ff3b30', '#ff9500', '#5856d6', '#af52de', '#ff2d55'];

    useEffect(() => {
        cargarDatos();
    }, []);

    const cargarDatos = async () => {
        setLoading(true);
        try {
            const [ingresos, gastos, gastosCat, combustible, mantenimiento] = await Promise.all([
                getIngresosPorMes(),
                getGastosPorMes(),
                getGastosPorCategoria(),
                getCargas(),
                getMantenimientos()
            ]);

            // Datos comparativos
            const mesesMap = new Map();
            const mesesNombres = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
            const hoy = new Date();
            
            for (let i = 5; i >= 0; i--) {
                const fecha = new Date(hoy.getFullYear(), hoy.getMonth() - i, 1);
                const mesStr = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}`;
                mesesMap.set(mesStr, { 
                    mes: mesesNombres[fecha.getMonth()], 
                    ingresos: 0, 
                    gastos: 0 
                });
            }
            
            ingresos.forEach(i => {
                if (mesesMap.has(i.mes)) {
                    mesesMap.get(i.mes).ingresos = parseFloat(i.total);
                }
            });
            
            gastos.forEach(g => {
                if (mesesMap.has(g.mes)) {
                    mesesMap.get(g.mes).gastos = parseFloat(g.total);
                }
            });
            
            setDatosComparativos(Array.from(mesesMap.values()));

            // Datos de categorías
            setDatosCategorias(gastosCat.filter(g => g.total > 0));

            // Datos de combustible
            if (combustible && combustible.length > 0) {
                const combustiblePorVehiculo = combustible.reduce((acc, c) => {
                    if (!acc[c.placa]) {
                        acc[c.placa] = { vehiculo: c.placa, total: 0, galones: 0, nombre: `${c.placa} - ${c.marca}` };
                    }
                    acc[c.placa].total += c.valor_total || 0;
                    acc[c.placa].galones += c.galones || 0;
                    return acc;
                }, {});
                setDatosCombustible(Object.values(combustiblePorVehiculo));
                
                const totalGastado = combustible.reduce((sum, c) => sum + (c.valor_total || 0), 0);
                const totalGalones = combustible.reduce((sum, c) => sum + (c.galones || 0), 0);
                setEstadisticasCombustible({ totalGastado, totalGalones, promedio: totalGastado / (totalGalones || 1) });
            } else {
                setDatosCombustible([]);
                setEstadisticasCombustible({ totalGastado: 0, totalGalones: 0, promedio: 0 });
            }

            // Datos de mantenimiento
            if (mantenimiento && mantenimiento.length > 0) {
                const mantenimientoPorTipo = mantenimiento.reduce((acc, m) => {
                    const tipo = m.tipo || 'Otros';
                    if (!acc[tipo]) {
                        acc[tipo] = { tipo: tipo, cantidad: 0, costo: 0 };
                    }
                    acc[tipo].cantidad++;
                    acc[tipo].costo += m.valor || 0;
                    return acc;
                }, {});
                setDatosMantenimiento(Object.values(mantenimientoPorTipo));
                
                const totalMantenimientos = mantenimiento.length;
                const totalCosto = mantenimiento.reduce((sum, m) => sum + (m.valor || 0), 0);
                setEstadisticasMantenimiento({ totalMantenimientos, totalCosto, promedio: totalCosto / (totalMantenimientos || 1) });
            } else {
                setDatosMantenimiento([]);
                setEstadisticasMantenimiento({ totalMantenimientos: 0, totalCosto: 0, promedio: 0 });
            }

            setLoading(false);
        } catch (error) {
            console.error('Error cargando datos:', error);
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="loading">Cargando gráficos avanzados...</div>;
    }

    return (
        <div className="graficos-avanzados">
            <div className="grafico-selector-avanzado">
                <button 
                    className={`selector-avanzado ${tipoGrafico === 'comparativo' ? 'active' : ''}`}
                    onClick={() => setTipoGrafico('comparativo')}
                >
                    📊 Evolución Financiera
                </button>
                <button 
                    className={`selector-avanzado ${tipoGrafico === 'combustible' ? 'active' : ''}`}
                    onClick={() => setTipoGrafico('combustible')}
                >
                    ⛽ Consumo Combustible
                </button>
                <button 
                    className={`selector-avanzado ${tipoGrafico === 'mantenimiento' ? 'active' : ''}`}
                    onClick={() => setTipoGrafico('mantenimiento')}
                >
                    🔧 Mantenimiento
                </button>
                <button 
                    className={`selector-avanzado ${tipoGrafico === 'categorias' ? 'active' : ''}`}
                    onClick={() => setTipoGrafico('categorias')}
                >
                    🥧 Gastos por Categoría
                </button>
            </div>

            {/* Gráfico Comparativo */}
            {tipoGrafico === 'comparativo' && (
                <div className="grafico-avanzado-card">
                    <h3>📈 Evolución Financiera - Últimos 6 meses</h3>
                    <ResponsiveContainer width="100%" height={350}>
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
                            <YAxis tickFormatter={(v) => formatearNumero(v)} />
                            <Tooltip formatter={(v) => formatearNumero(v)} />
                            <Legend />
                            <Area type="monotone" dataKey="ingresos" stroke="#34c759" fill="url(#colorIngresos)" name="Ingresos" />
                            <Area type="monotone" dataKey="gastos" stroke="#ff3b30" fill="url(#colorGastos)" name="Gastos" />
                        </AreaChart>
                    </ResponsiveContainer>
                    <div className="stats-mini">
                        <div className="stat-mini">
                            <span className="stat-mini-label">Total Ingresos 6m</span>
                            <span className="stat-mini-value positivo">{formatearNumero(datosComparativos.reduce((sum, d) => sum + d.ingresos, 0))}</span>
                        </div>
                        <div className="stat-mini">
                            <span className="stat-mini-label">Total Gastos 6m</span>
                            <span className="stat-mini-value negativo">{formatearNumero(datosComparativos.reduce((sum, d) => sum + d.gastos, 0))}</span>
                        </div>
                        <div className="stat-mini">
                            <span className="stat-mini-label">Balance</span>
                            <span className={`stat-mini-value ${datosComparativos.reduce((sum, d) => sum + d.ingresos - d.gastos, 0) >= 0 ? 'positivo' : 'negativo'}`}>
                                {formatearNumero(datosComparativos.reduce((sum, d) => sum + d.ingresos - d.gastos, 0))}
                            </span>
                        </div>
                    </div>
                </div>
            )}

            {/* Gráfico Combustible */}
            {tipoGrafico === 'combustible' && (
                <div className="grafico-avanzado-card">
                    <h3>⛽ Análisis de Consumo de Combustible</h3>
                    
                    <div className="stats-mini-grid">
                        <div className="stat-mini-card">
                            <div className="stat-mini-icon">💰</div>
                            <div>
                                <div className="stat-mini-label">Total Gastado</div>
                                <div className="stat-mini-value">{formatearNumero(estadisticasCombustible.totalGastado)}</div>
                            </div>
                        </div>
                        <div className="stat-mini-card">
                            <div className="stat-mini-icon">⛽</div>
                            <div>
                                <div className="stat-mini-label">Total Galones</div>
                                <div className="stat-mini-value">{estadisticasCombustible.totalGalones.toLocaleString()}</div>
                            </div>
                        </div>
                        <div className="stat-mini-card">
                            <div className="stat-mini-icon">📊</div>
                            <div>
                                <div className="stat-mini-label">Precio Promedio</div>
                                <div className="stat-mini-value">{formatearNumero(estadisticasCombustible.promedio)}</div>
                            </div>
                        </div>
                    </div>

                    {datosCombustible.length > 0 ? (
                        <>
                            <ResponsiveContainer width="100%" height={350}>
                                <RadarChart data={datosCombustible}>
                                    <PolarGrid />
                                    <PolarAngleAxis dataKey="nombre" tick={{ fontSize: 11 }} />
                                    <PolarRadiusAxis angle={30} domain={[0, 'auto']} />
                                    <Radar name="Gasto Total" dataKey="total" stroke="#ff3b30" fill="#ff3b30" fillOpacity={0.6} />
                                    <Radar name="Galones" dataKey="galones" stroke="#007aff" fill="#007aff" fillOpacity={0.6} />
                                    <Tooltip formatter={(v) => v.toLocaleString()} />
                                    <Legend />
                                </RadarChart>
                            </ResponsiveContainer>
                            <div className="lista-vehiculos">
                                <h4>Detalle por vehículo:</h4>
                                {datosCombustible.map((v, idx) => (
                                    <div key={idx} className="vehiculo-item">
                                        <span className="vehiculo-nombre">{v.nombre}</span>
                                        <span className="vehiculo-gasto">{formatearNumero(v.total)}</span>
                                        <span className="vehiculo-galones">{v.galones.toLocaleString()} gl</span>
                                    </div>
                                ))}
                            </div>
                        </>
                    ) : (
                        <div className="sin-datos-grafico">
                            <span>⛽</span>
                            <p>No hay datos de combustible registrados</p>
                            <small>Registra cargas de combustible en el módulo correspondiente</small>
                        </div>
                    )}
                </div>
            )}

            {/* Gráfico Mantenimiento */}
{tipoGrafico === 'mantenimiento' && (
    <div className="grafico-avanzado-card">
        <h3>🔧 Análisis de Mantenimiento</h3>
        
        <div className="stats-mini-grid">
            <div className="stat-mini-card">
                <div className="stat-mini-icon">🔧</div>
                <div>
                    <div className="stat-mini-label">Total Mantenimientos</div>
                    <div className="stat-mini-value">{estadisticasMantenimiento.totalMantenimientos}</div>
                </div>
            </div>
            <div className="stat-mini-card">
                <div className="stat-mini-icon">💰</div>
                <div>
                    <div className="stat-mini-label">Costo Total</div>
                    <div className="stat-mini-value">{formatearNumero(estadisticasMantenimiento.totalCosto)}</div>
                </div>
            </div>
            <div className="stat-mini-card">
                <div className="stat-mini-icon">📊</div>
                <div>
                    <div className="stat-mini-label">Promedio por Mantenimiento</div>
                    <div className="stat-mini-value">{formatearNumero(estadisticasMantenimiento.promedio)}</div>
                </div>
            </div>
        </div>

        {datosMantenimiento.length > 0 ? (
            <div className="mantenimiento-charts">
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={datosMantenimiento}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="tipo" />
                        <YAxis yAxisId="left" tickFormatter={(v) => formatearNumero(v)} />
                        <Tooltip formatter={(value, name) => {
                            if (name === 'costo') return formatearNumero(value);
                            return value;
                        }} />
                        <Legend />
                        <Bar yAxisId="left" dataKey="costo" fill="#ff3b30" name="Costo Total" radius={[8, 8, 0, 0]} />
                        <Bar yAxisId="left" dataKey="cantidad" fill="#007aff" name="Cantidad" radius={[8, 8, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
                <div className="lista-mantenimientos">
                    <h4>Detalle por tipo:</h4>
                    {datosMantenimiento.map((item, idx) => (
                        <div key={idx} className="mantenimiento-item">
                            <span className="mantenimiento-tipo">{item.tipo}</span>
                            <span className="mantenimiento-cantidad">{item.cantidad} mantenimientos</span>
                            <span className="mantenimiento-costo">{formatearNumero(item.costo)}</span>
                        </div>
                    ))}
                </div>
            </div>
        ) : (
            <div className="sin-datos-grafico">
                <span>🔧</span>
                <p>No hay datos de mantenimiento registrados</p>
                <small>Registra mantenimientos en el módulo correspondiente</small>
            </div>
        )}
    </div>
)}

            {/* Gráfico de Categorías */}
            {tipoGrafico === 'categorias' && (
                <div className="grafico-avanzado-card">
                    <h3>🥧 Distribución de Gastos por Categoría</h3>
                    {datosCategorias.length > 0 ? (
                        <>
                            <ResponsiveContainer width="100%" height={350}>
                                <PieChart>
                                    <Pie
                                        data={datosCategorias}
                                        dataKey="total"
                                        nameKey="categoria"
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={100}
                                        label={({ categoria, percent }) => `${categoria}: ${(percent * 100).toFixed(0)}%`}
                                    >
                                        {datosCategorias.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip formatter={(v) => formatearNumero(v)} />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="lista-categorias">
                                {datosCategorias.map((cat, idx) => (
                                    <div key={idx} className="categoria-detalle">
                                        <span className="categoria-color" style={{backgroundColor: COLORS[idx % COLORS.length]}}></span>
                                        <span className="categoria-nombre">{cat.categoria}</span>
                                        <span className="categoria-total">{formatearNumero(cat.total)}</span>
                                        <span className="categoria-porcentaje">
                                            {((cat.total / datosCategorias.reduce((s, c) => s + c.total, 0)) * 100).toFixed(1)}%
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </>
                    ) : (
                        <div className="sin-datos-grafico">
                            <span>🥧</span>
                            <p>No hay datos de gastos por categoría</p>
                            <small>Registra gastos con categorías para ver el análisis</small>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export default GraficosAvanzados;
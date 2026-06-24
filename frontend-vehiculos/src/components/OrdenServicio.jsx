import React, { useState, useEffect } from 'react';
import { getVehiculos } from '../services/vehiculosService';
import { getConductores } from '../services/conductoresService';
import { getOrdenes, createOrden, deleteOrden } from '../services/ordenesService';
import { createIngreso, getIngresos, deleteIngreso } from '../services/ingresosService';
import { formatearNumero, formatearFecha } from '../utils/formatters';

function OrdenServicio() {
    const [ordenes, setOrdenes] = useState([]);
    const [vehiculos, setVehiculos] = useState([]);
    const [conductores, setConductores] = useState([]);
    const [loading, setLoading] = useState(true);
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    
    const [filtros, setFiltros] = useState({
        empresa: '',
        conductor: '',
        vehiculo: '',
        fechaInicio: '',
        fechaFin: '',
        cliente: '',
        numero_orden: ''
    });

    const [formData, setFormData] = useState({
        numero_orden: '',
        fecha: new Date().toISOString().split('T')[0],
        empresa: '',
        solicitante: '',
        nombre_cliente: '',
        telefono: '',
        origen: '',
        destino: '',
        hora_salida: '',
        hora_llegada: '',
        observaciones: '',
        disponibilidad: '',
        conductor_id: '',
        vehiculo_id: '',
        atencion_conductor: 5,
        puntualidad: 5,
        aseo_vehiculo: 5,
        calidad_servicio: 5,
        firma_nombre: '',
        valor_servicio: '',
        tipo_pago: 'Efectivo'
    });

    const cargarDatos = async () => {
        try {
            const [ordenesData, vehiculosData, conductoresData] = await Promise.all([
                getOrdenes(),
                getVehiculos(),
                getConductores()
            ]);
            setOrdenes(ordenesData);
            setVehiculos(vehiculosData);
            setConductores(conductoresData);
            setLoading(false);
        } catch (error) {
            console.error('Error cargando datos:', error);
            setLoading(false);
        }
    };

    useEffect(() => {
        cargarDatos();
    }, []);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleFiltroChange = (e) => {
        setFiltros({
            ...filtros,
            [e.target.name]: e.target.value
        });
    };

    const handleRating = (campo, valor) => {
        setFormData({
            ...formData,
            [campo]: valor
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!formData.numero_orden) {
            alert('Ingrese el número de orden');
            return;
        }
        if (!formData.empresa) {
            alert('Ingrese la empresa');
            return;
        }
        if (!formData.nombre_cliente) {
            alert('Ingrese el nombre del cliente');
            return;
        }
        
        const conductor = conductores.find(c => c.id == formData.conductor_id);
        const vehiculo = vehiculos.find(v => v.id == formData.vehiculo_id);

        const ordenData = {
            ...formData,
            calificacion_promedio: (
                (parseFloat(formData.atencion_conductor) || 5) +
                (parseFloat(formData.puntualidad) || 5) +
                (parseFloat(formData.aseo_vehiculo) || 5) +
                (parseFloat(formData.calidad_servicio) || 5)
            ) / 4,
            conductor_nombre: conductor?.nombre || null,
            vehiculo_placa: vehiculo?.placa || null,
            vehiculo_marca: vehiculo?.marca || null
        };

        try {
            const ordenResponse = await createOrden(ordenData);
            const ordenId = ordenResponse.id;

            const nuevasOrdenes = await getOrdenes();
            setOrdenes(nuevasOrdenes);

            if (formData.valor_servicio && parseFloat(formData.valor_servicio) > 0) {
                try {
                    const ingresoData = {
                        vehiculo_id: formData.vehiculo_id || null,
                        fecha: formData.fecha,
                        concepto: `Orden de servicio #${formData.numero_orden} - ${formData.empresa}`,
                        valor: formData.valor_servicio,
                        tipo_pago: formData.tipo_pago || 'Efectivo',
                        empresa_cliente: formData.empresa
                    };
                    
                    await createIngreso(ingresoData);
                    alert(`✅ Orden #${formData.numero_orden} registrada. Ingreso de $${parseFloat(formData.valor_servicio).toLocaleString()} creado automáticamente.`);
                } catch (error) {
                    console.error('Error al crear ingreso:', error);
                    alert(`⚠️ Orden guardada pero hubo error al crear el ingreso: ${error.message}`);
                }
            } else {
                alert(`✅ Orden de servicio #${formData.numero_orden} registrada exitosamente`);
            }

            setMostrarFormulario(false);
            resetFormulario();
            cargarDatos();

        } catch (error) {
            console.error('Error al guardar:', error);
            alert(`Error al guardar la orden: ${error.message}`);
        }
    };

    const resetFormulario = () => {
        setFormData({
            numero_orden: '',
            fecha: new Date().toISOString().split('T')[0],
            empresa: '',
            solicitante: '',
            nombre_cliente: '',
            telefono: '',
            origen: '',
            destino: '',
            hora_salida: '',
            hora_llegada: '',
            observaciones: '',
            disponibilidad: '',
            conductor_id: '',
            vehiculo_id: '',
            atencion_conductor: 5,
            puntualidad: 5,
            aseo_vehiculo: 5,
            calidad_servicio: 5,
            firma_nombre: '',
            valor_servicio: '',
            tipo_pago: 'Efectivo'
        });
    };

    const handleDelete = async (id) => {
        const orden = ordenes.find(o => o.id === id);
        if (!orden) {
            alert('Orden no encontrada');
            return;
        }
        
        let mensajeConfirmacion = `¿Eliminar la orden #${orden.numero_orden}?`;
        if (orden.valor_servicio && parseFloat(orden.valor_servicio) > 0) {
            mensajeConfirmacion += `\n\n⚠️ Se eliminará también el ingreso asociado de $${parseFloat(orden.valor_servicio).toLocaleString()}`;
        }
        
        if (!window.confirm(mensajeConfirmacion)) return;
        
        try {
            await deleteOrden(id);
            
            if (orden.valor_servicio && parseFloat(orden.valor_servicio) > 0) {
                const ingresos = await getIngresos();
                
                const conceptoBusqueda = `Orden de servicio #${orden.numero_orden}`;
                let ingresoAsociado = ingresos.find(i => 
                    i.concepto && i.concepto.includes(conceptoBusqueda)
                );
                
                if (!ingresoAsociado) {
                    ingresoAsociado = ingresos.find(i => {
                        const coincideEmpresa = i.empresa_cliente === orden.empresa;
                        const coincideValor = Math.abs(parseFloat(i.valor) - parseFloat(orden.valor_servicio)) < 1;
                        return coincideEmpresa && coincideValor;
                    });
                }
                
                if (ingresoAsociado && ingresoAsociado.id) {
                    await deleteIngreso(ingresoAsociado.id);
                    alert(`✅ Orden #${orden.numero_orden} eliminada. Ingreso de $${parseFloat(orden.valor_servicio).toLocaleString()} eliminado.`);
                } else {
                    alert(`✅ Orden #${orden.numero_orden} eliminada. No se encontró el ingreso asociado.`);
                }
            } else {
                alert(`✅ Orden #${orden.numero_orden} eliminada correctamente.`);
            }
            
            const nuevasOrdenes = await getOrdenes();
            setOrdenes(nuevasOrdenes);
            
        } catch (error) {
            console.error('Error al eliminar:', error);
            alert(`Error al eliminar: ${error.message}`);
        }
    };

    const ordenesFiltradas = ordenes.filter(orden => {
        const matchEmpresa = !filtros.empresa || orden.empresa?.toLowerCase().includes(filtros.empresa.toLowerCase());
        const matchConductor = !filtros.conductor || (orden.conductor_nombre || '').toLowerCase().includes(filtros.conductor.toLowerCase());
        const matchVehiculo = !filtros.vehiculo || (orden.vehiculo_placa || '').toLowerCase().includes(filtros.vehiculo.toLowerCase());
        const matchCliente = !filtros.cliente || orden.nombre_cliente?.toLowerCase().includes(filtros.cliente.toLowerCase());
        const matchNumero = !filtros.numero_orden || orden.numero_orden?.includes(filtros.numero_orden);
        const matchFechaInicio = !filtros.fechaInicio || orden.fecha >= filtros.fechaInicio;
        const matchFechaFin = !filtros.fechaFin || orden.fecha <= filtros.fechaFin;
        
        return matchEmpresa && matchConductor && matchVehiculo && matchCliente && 
               matchNumero && matchFechaInicio && matchFechaFin;
    });

    const totalOrdenes = ordenesFiltradas.length;
    const totalValor = ordenesFiltradas.reduce((sum, o) => sum + (parseFloat(o.valor_servicio) || 0), 0);

    const RatingStars = ({ nombre, valor, onChange }) => {
        return (
            <div className="rating-stars">
                {[1, 2, 3, 4, 5].map(star => (
                    <span
                        key={star}
                        className={`star-display ${star <= valor ? 'active' : ''}`}
                        onClick={() => onChange(nombre, star)}
                        style={{ cursor: 'pointer' }}
                    >
                        ★
                    </span>
                ))}
            </div>
        );
    };

    if (loading) {
        return <div className="loading">Cargando datos...</div>;
    }

    return (
        <div className="modern-module">
            <div className="modern-header">
                <div className="modern-title">
                    <span className="title-icon">📋</span>
                    <h1>Órdenes de Servicio</h1>
                </div>
                <div className="header-actions">
                    <span className="total-ordenes">Total: {totalOrdenes} órdenes</span>
                    <span className="total-valor">💰 {formatearNumero(totalValor)}</span>
                    <button className="modern-btn-primary" onClick={() => setMostrarFormulario(true)}>
                        + Nueva Orden
                    </button>
                </div>
            </div>

            {/* Filtros */}
            <div className="filtros-ordenes-mejorado">
                <div className="filtros-grid-mejorado">
                    <div className="filtro-item">
                        <label>🔢 N° Orden</label>
                        <input type="text" name="numero_orden" value={filtros.numero_orden} onChange={handleFiltroChange} placeholder="Buscar..." className="filtro-input" />
                    </div>
                    <div className="filtro-item">
                        <label>🏢 Empresa</label>
                        <input type="text" name="empresa" value={filtros.empresa} onChange={handleFiltroChange} placeholder="Filtrar..." className="filtro-input" />
                    </div>
                    <div className="filtro-item">
                        <label>👤 Conductor</label>
                        <input type="text" name="conductor" value={filtros.conductor} onChange={handleFiltroChange} placeholder="Filtrar..." className="filtro-input" />
                    </div>
                    <div className="filtro-item">
                        <label>🚗 Vehículo</label>
                        <input type="text" name="vehiculo" value={filtros.vehiculo} onChange={handleFiltroChange} placeholder="Filtrar..." className="filtro-input" />
                    </div>
                    <div className="filtro-item">
                        <label>👤 Cliente</label>
                        <input type="text" name="cliente" value={filtros.cliente} onChange={handleFiltroChange} placeholder="Filtrar..." className="filtro-input" />
                    </div>
                    <div className="filtro-item">
                        <label>📅 Fecha inicio</label>
                        <input type="date" name="fechaInicio" value={filtros.fechaInicio} onChange={handleFiltroChange} className="filtro-input" />
                    </div>
                    <div className="filtro-item">
                        <label>📅 Fecha fin</label>
                        <input type="date" name="fechaFin" value={filtros.fechaFin} onChange={handleFiltroChange} className="filtro-input" />
                    </div>
                    <div className="filtro-item filtro-acciones">
                        <button className="btn-limpiar-filtros" onClick={() => setFiltros({ empresa: '', conductor: '', vehiculo: '', fechaInicio: '', fechaFin: '', cliente: '', numero_orden: '' })}>
                            🧹 Limpiar filtros
                        </button>
                    </div>
                </div>
            </div>

            {/* Tabla */}
            <div className="tabla-container">
                <table className="tabla">
                    <thead>
                        <tr>
                            <th>N° Orden</th>
                            <th>Fecha</th>
                            <th>Empresa</th>
                            <th>Cliente</th>
                            <th>Conductor</th>
                            <th>Vehículo</th>
                            <th>Calificación</th>
                            <th>Valor</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {ordenesFiltradas.length === 0 ? (
                            <tr>
                                <td colSpan="9" className="text-center">No hay órdenes que coincidan con los filtros</td>
                            </tr>
                        ) : (
                            ordenesFiltradas.map(orden => (
                                <tr key={orden.id}>
                                    <td><strong>{orden.numero_orden}</strong></td>
                                    <td>{formatearFecha(orden.fecha)}</td>
                                    <td>{orden.empresa}</td>
                                    <td>{orden.nombre_cliente}</td>
                                    <td>{orden.conductor_nombre || '-'}</td>
                                    <td>{orden.vehiculo_placa || '-'}</td>
                                    <td>
                                        <div className="rating-mini">
                                            <span>{orden.calificacion_promedio ? parseFloat(orden.calificacion_promedio).toFixed(1) : 0} ★</span>
                                        </div>
                                    </td>
                                    <td>{formatearNumero(orden.valor_servicio)}</td>
                                    <td>
                                        <div className="table-actions">
                                            <button 
                                                className="action-btn delete"
                                                onClick={() => handleDelete(orden.id)}
                                                title="Eliminar orden e ingreso asociado"
                                            >
                                                🗑️
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Modal de formulario */}
            {mostrarFormulario && (
                <div className="modal">
                    <div className="modal-content orden-modal">
                        <div className="modal-header">
                            <h2>📋 Nueva Orden de Servicio</h2>
                            <button className="btn-cerrar-modal" onClick={() => { setMostrarFormulario(false); resetFormulario(); }}>✖</button>
                        </div>

                        <form onSubmit={handleSubmit} className="orden-form">
                            <div className="form-seccion">
                                <div className="seccion-titulo">📋 Datos de la Orden</div>
                                <div className="form-row-3">
                                    <div className="campo">
                                        <label>N° Orden *</label>
                                        <input type="text" name="numero_orden" value={formData.numero_orden} onChange={handleChange} required />
                                    </div>
                                    <div className="campo">
                                        <label>📅 Fecha</label>
                                        <input type="date" name="fecha" value={formData.fecha} onChange={handleChange} />
                                    </div>
                                    <div className="campo">
                                        <label>💰 Valor</label>
                                        <input type="number" name="valor_servicio" value={formData.valor_servicio} onChange={handleChange} step="0.01" />
                                    </div>
                                </div>
                                <div className="form-row-3">
                                    <div className="campo">
                                        <label>🏢 Empresa *</label>
                                        <input type="text" name="empresa" value={formData.empresa} onChange={handleChange} required />
                                    </div>
                                    <div className="campo">
                                        <label>👤 Solicitante</label>
                                        <input type="text" name="solicitante" value={formData.solicitante} onChange={handleChange} />
                                    </div>
                                    <div className="campo">
                                        <label>👤 Cliente *</label>
                                        <input type="text" name="nombre_cliente" value={formData.nombre_cliente} onChange={handleChange} required />
                                    </div>
                                </div>
                                <div className="form-row-3">
                                    <div className="campo">
                                        <label>📱 Teléfono</label>
                                        <input type="text" name="telefono" value={formData.telefono} onChange={handleChange} />
                                    </div>
                                    <div className="campo">
                                        <label>💳 Tipo de pago</label>
                                        <select name="tipo_pago" value={formData.tipo_pago} onChange={handleChange}>
                                            <option value="Efectivo">Efectivo</option>
                                            <option value="Transferencia">Transferencia</option>
                                            <option value="Tarjeta">Tarjeta</option>
                                            <option value="Cheque">Cheque</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            <div className="form-seccion">
                                <div className="seccion-titulo">📍 Ruta</div>
                                <div className="form-row-3">
                                    <div className="campo">
                                        <label>🟢 Origen</label>
                                        <input type="text" name="origen" value={formData.origen} onChange={handleChange} />
                                    </div>
                                    <div className="campo">
                                        <label>🔴 Destino</label>
                                        <input type="text" name="destino" value={formData.destino} onChange={handleChange} />
                                    </div>
                                    <div className="campo">
                                        <label>🕐 Disponibilidad</label>
                                        <input type="text" name="disponibilidad" value={formData.disponibilidad} onChange={handleChange} />
                                    </div>
                                </div>
                                <div className="form-row-3">
                                    <div className="campo">
                                        <label>⏰ Hora Salida</label>
                                        <input type="time" name="hora_salida" value={formData.hora_salida} onChange={handleChange} />
                                    </div>
                                    <div className="campo">
                                        <label>⏰ Hora Llegada</label>
                                        <input type="time" name="hora_llegada" value={formData.hora_llegada} onChange={handleChange} />
                                    </div>
                                </div>
                                <div className="campo-full">
                                    <label>📝 Observaciones</label>
                                    <textarea name="observaciones" value={formData.observaciones} onChange={handleChange} rows="2" />
                                </div>
                            </div>

                            <div className="form-seccion">
                                <div className="seccion-titulo">🚗 Conductor y Vehículo</div>
                                <div className="form-row-3">
                                    <div className="campo">
                                        <label>👤 Conductor</label>
                                        <select name="conductor_id" value={formData.conductor_id} onChange={handleChange}>
                                            <option value="">Seleccione...</option>
                                            {conductores.map(c => (
                                                <option key={c.id} value={c.id}>{c.nombre} - {c.cedula}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="campo">
                                        <label>🚗 Vehículo</label>
                                        <select name="vehiculo_id" value={formData.vehiculo_id} onChange={handleChange}>
                                            <option value="">Seleccione...</option>
                                            {vehiculos.map(v => (
                                                <option key={v.id} value={v.id}>{v.placa} - {v.marca} {v.linea}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            </div>

                            <div className="form-seccion">
                                <div className="seccion-titulo">⭐ Evaluación</div>
                                <div className="rating-grid">
                                    <div className="rating-group">
                                        <label>Atención del conductor</label>
                                        <RatingStars nombre="atencion_conductor" valor={formData.atencion_conductor} onChange={handleRating} />
                                    </div>
                                    <div className="rating-group">
                                        <label>Puntualidad</label>
                                        <RatingStars nombre="puntualidad" valor={formData.puntualidad} onChange={handleRating} />
                                    </div>
                                    <div className="rating-group">
                                        <label>Aseo del vehículo</label>
                                        <RatingStars nombre="aseo_vehiculo" valor={formData.aseo_vehiculo} onChange={handleRating} />
                                    </div>
                                    <div className="rating-group">
                                        <label>Calidad del servicio</label>
                                        <RatingStars nombre="calidad_servicio" valor={formData.calidad_servicio} onChange={handleRating} />
                                    </div>
                                </div>
                                <div className="calificacion-promedio">
                                    <span>Promedio: </span>
                                    <strong>
                                        {((parseFloat(formData.atencion_conductor) + parseFloat(formData.puntualidad) + parseFloat(formData.aseo_vehiculo) + parseFloat(formData.calidad_servicio)) / 4).toFixed(1)} ★
                                    </strong>
                                </div>
                            </div>

                            <div className="form-seccion">
                                <div className="seccion-titulo">✍️ Firma</div>
                                <div className="campo">
                                    <label>Nombre del cliente</label>
                                    <input type="text" name="firma_nombre" value={formData.firma_nombre} onChange={handleChange} />
                                </div>
                            </div>

                            <div className="modal-buttons">
                                <button type="submit" className="btn-guardar">💾 Guardar Orden</button>
                                <button type="button" className="btn-cancelar" onClick={() => { setMostrarFormulario(false); resetFormulario(); }}>Cancelar</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default OrdenServicio;
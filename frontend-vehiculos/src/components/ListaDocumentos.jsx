import React, { useState, useEffect } from 'react';
import { getDocumentos, deleteDocumento } from '../services/documentosService';
import { getVehiculos } from '../services/vehiculosService';
import FormularioDocumento from './FormularioDocumento';
import { formatearNumero, formatearFecha } from '../utils/formatters';

function ListaDocumentos() {
    const [documentos, setDocumentos] = useState([]);
    const [vehiculos, setVehiculos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [documentoSeleccionado, setDocumentoSeleccionado] = useState(null);
    const [filtroVehiculo, setFiltroVehiculo] = useState('');
    const [filtroEstado, setFiltroEstado] = useState('todos');

    const cargarDatos = async () => {
        try {
            const [documentosData, vehiculosData] = await Promise.all([
                getDocumentos(),
                getVehiculos()
            ]);
            setDocumentos(documentosData);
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
        if (window.confirm('¿Estás seguro de eliminar este documento?')) {
            try {
                await deleteDocumento(id);
                cargarDatos();
            } catch (error) {
                console.error('Error:', error);
                alert('Error al eliminar el documento');
            }
        }
    };

    const getEstadoColor = (fechaVencimiento) => {
        const hoy = new Date();
        const vencimiento = new Date(fechaVencimiento);
        const diffDays = Math.ceil((vencimiento - hoy) / (1000 * 60 * 60 * 24));
        
        if (diffDays < 0) return { color: '#ff3b30', texto: 'VENCIDO' };
        if (diffDays <= 7) return { color: '#ff9500', texto: `Vence en ${diffDays} días` };
        if (diffDays <= 30) return { color: '#ffcc00', texto: `Vence en ${diffDays} días` };
        return { color: '#34c759', texto: 'Vigente' };
    };

    const documentosFiltrados = documentos.filter(doc => {
        if (filtroVehiculo && doc.vehiculo_id !== parseInt(filtroVehiculo)) return false;
        
        const hoy = new Date();
        const vencimiento = new Date(doc.fecha_vencimiento);
        const diffDays = Math.ceil((vencimiento - hoy) / (1000 * 60 * 60 * 24));
        
        if (filtroEstado === 'vigentes' && diffDays < 0) return false;
        if (filtroEstado === 'vencidos' && diffDays >= 0) return false;
        if (filtroEstado === 'por-vencer' && (diffDays < 0 || diffDays > 30)) return false;
        
        return true;
    });

    if (loading) {
        return <div className="loading">Cargando documentos...</div>;
    }

    return (
        <div className="modern-module">
            <div className="modern-header">
                <div className="modern-title">
                    <span className="title-icon">📄</span>
                    <h1>Documentos</h1>
                </div>
                <button className="modern-btn-primary" onClick={() => {
                    setDocumentoSeleccionado(null);
                    setMostrarFormulario(true);
                }}>
                    + Agregar Documento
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
                    value={filtroEstado} 
                    onChange={(e) => setFiltroEstado(e.target.value)}
                    className="modern-select"
                >
                    <option value="todos">Todos</option>
                    <option value="vigentes">Vigentes</option>
                    <option value="por-vencer">Por vencer (30 días)</option>
                    <option value="vencidos">Vencidos</option>
                </select>
            </div>

            <div className="modern-table-container">
                <table className="modern-table">
                    <thead>
                        <tr>
                            <th>Vehículo</th>
                            <th>Tipo</th>
                            <th>Número</th>
                            <th>Fecha Expedición</th>
                            <th>Fecha Vencimiento</th>
                            <th>Estado</th>
                            <th>Archivo</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {documentosFiltrados.map(doc => {
                            const estado = getEstadoColor(doc.fecha_vencimiento);
                            return (
                                <tr key={doc.id}>
                                    <td>
                                        <div className="vehiculo-cell">
                                            <span className="vehiculo-placa">{doc.placa}</span>
                                            <span className="vehiculo-modelo">{doc.marca}</span>
                                        </div>
                                    </td>
                                    <td><strong>{doc.tipo}</strong></td>
                                    <td>{doc.numero_documento || '-'}</td>
                                    <td>{doc.fecha_expedicion ? formatearFecha(doc.fecha_expedicion) : '-'}</td>
                                    <td>{formatearFecha(doc.fecha_vencimiento)}</td>
                                    <td style={{ color: estado.color, fontWeight: 500 }}>
                                        {estado.texto}
                                    </td>
                                    <td>
                                        {doc.archivo_url && (
                                            <a 
                                                href={`http://localhost:3000${doc.archivo_url}`}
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
                                                    setDocumentoSeleccionado(doc);
                                                    setMostrarFormulario(true);
                                                }}
                                                title="Editar"
                                            >
                                                ✏️
                                            </button>
                                            <button 
                                                className="action-btn delete"
                                                onClick={() => handleDelete(doc.id)}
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

            {documentosFiltrados.length === 0 && (
                <div className="modern-empty">
                    <span>📄</span>
                    <p>No hay documentos registrados</p>
                    <button className="modern-btn-secondary" onClick={() => setMostrarFormulario(true)}>
                        + Agregar primer documento
                    </button>
                </div>
            )}

            {mostrarFormulario && (
                <FormularioDocumento 
                    documento={documentoSeleccionado}
                    vehiculos={vehiculos}
                    onDocumentoGuardado={() => {
                        setMostrarFormulario(false);
                        cargarDatos();
                    }}
                    onCancelar={() => setMostrarFormulario(false)}
                />
            )}
        </div>
    );
}

export default ListaDocumentos;
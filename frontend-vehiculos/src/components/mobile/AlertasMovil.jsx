import React, { useState, useEffect } from 'react';
import { getAlertasRecientes } from '../../services/dashboardService';
import MobileLayout from './MobileLayout';

function AlertasMovil() {
    const [alertas, setAlertas] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        cargarAlertas();
    }, []);

    const cargarAlertas = async () => {
        try {
            const data = await getAlertasRecientes();
            setAlertas(data);
            setLoading(false);
        } catch (error) {
            console.error('Error:', error);
            setLoading(false);
        }
    };

    const getIcono = (tipo) => {
        switch(tipo) {
            case 'peligro': return '⚠️';
            case 'advertencia': return '📅';
            default: return 'ℹ️';
        }
    };

    if (loading) {
        return (
            <MobileLayout title="Alertas">
                <div className="loading">Cargando alertas...</div>
            </MobileLayout>
        );
    }

    return (
        <MobileLayout title="Mis Alertas">
            <div className="mobile-card">
                <h2>🔔 Notificaciones</h2>
                {alertas.length === 0 ? (
                    <div className="sin-alertas">
                        <span>✅</span>
                        <p>No hay alertas pendientes</p>
                    </div>
                ) : (
                    <div className="alertas-lista-movil">
                        {alertas.map((alerta, idx) => (
                            <div key={idx} className={`alerta-movil alerta-${alerta.tipo}`}>
                                <div className="alerta-icono">{getIcono(alerta.tipo)}</div>
                                <div className="alerta-contenido">
                                    <p>{alerta.mensaje}</p>
                                    {alerta.fecha && (
                                        <small>{new Date(alerta.fecha).toLocaleDateString()}</small>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
            
            <div className="mobile-card">
                <h2>📋 Recomendaciones</h2>
                <div className="recomendacion-item">
                    <span>🔧</span>
                    <p>Revisa el mantenimiento preventivo de tu vehículo</p>
                </div>
                <div className="recomendacion-item">
                    <span>📄</span>
                    <p>Mantén tus documentos al día</p>
                </div>
                <div className="recomendacion-item">
                    <span>⛽</span>
                    <p>Registra tus gastos de combustible</p>
                </div>
            </div>
        </MobileLayout>
    );
}

export default AlertasMovil;
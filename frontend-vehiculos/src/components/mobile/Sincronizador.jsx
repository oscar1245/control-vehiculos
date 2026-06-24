import React, { useState, useEffect } from 'react';
import { sincronizarDatos, getEstadoSincronizacion } from '../../services/syncService';

function Sincronizador() {
    const [estado, setEstado] = useState({ pendientes: 0, items: [] });
    const [sincronizando, setSincronizando] = useState(false);

    useEffect(() => {
        actualizarEstado();
        // Verificar cada 30 segundos si hay datos pendientes
        const interval = setInterval(() => {
            if (navigator.onLine) {
                actualizarEstado();
                if (estado.pendientes > 0) {
                    sincronizar();
                }
            }
        }, 30000);
        
        return () => clearInterval(interval);
    }, []);

    const actualizarEstado = () => {
        const estadoActual = getEstadoSincronizacion();
        setEstado(estadoActual);
    };

    const sincronizar = async () => {
        if (sincronizando || !navigator.onLine) return;
        
        setSincronizando(true);
        try {
            const resultado = await sincronizarDatos();
            console.log('Sincronización completada:', resultado);
            actualizarEstado();
        } catch (error) {
            console.error('Error en sincronización:', error);
        } finally {
            setSincronizando(false);
        }
    };

    if (estado.pendientes === 0) return null;

    return (
        <div className="sincronizador-banner" onClick={sincronizar}>
            <div className="sincronizador-icon">🔄</div>
            <div className="sincronizador-info">
                <span className="sincronizador-titulo">
                    {sincronizando ? 'Sincronizando...' : `${estado.pendientes} elemento(s) pendiente(s)`}
                </span>
                <span className="sincronizador-subtitulo">
                    {sincronizando ? 'Enviando datos al servidor' : 'Toca para sincronizar'}
                </span>
            </div>
            {!sincronizando && (
                <div className="sincronizador-accion">📡</div>
            )}
        </div>
    );
}

export default Sincronizador;
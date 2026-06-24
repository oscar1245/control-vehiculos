import React, { useState, useEffect } from 'react';
import { useTheme } from '../../context/ThemeContext';
import './MobileStyles.css';
import Sincronizador from './Sincronizador';

function MobileLayout({ children, title, onSync }) {
    const [isOnline, setIsOnline] = useState(navigator.onLine);
    const [pendingSync, setPendingSync] = useState(0);
    const { darkMode } = useTheme();

    useEffect(() => {
        const handleOnline = () => setIsOnline(true);
        const handleOffline = () => setIsOnline(false);
        
        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);
        
        // Cargar datos pendientes
        const pendientes = localStorage.getItem('pendingSync');
        if (pendientes) {
            setPendingSync(JSON.parse(pendientes).length);
        }
        
        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);

    return (
        <div className={`mobile-app ${darkMode ? 'dark' : 'light'}`}>
            <div className="mobile-header">
                <div className="header-title">
                    <span className="logo-icon">🚗</span>
                    <h1>{title || 'Control de Flota'}</h1>
                </div>
                <div className="header-status">
                    {!isOnline && (
                        <span className="offline-badge">📡 Sin conexión</span>
                    )}
                    {pendingSync > 0 && (
                        <button className="sync-btn" onClick={onSync}>
                            🔄 Sincronizar ({pendingSync})
                        </button>
                    )}
                </div>
            </div>
            <div className="mobile-content">
                {children}
            </div>
            <div className="mobile-bottom-nav">
                <button className="nav-btn" onClick={() => window.location.href = '/#/dashboard'}>
                    📊 Dashboard
                </button>
                <button className="nav-btn" onClick={() => window.location.href = '/#/viajes'}>
                    🚗 Viajes
                </button>
                <button className="nav-btn" onClick={() => window.location.href = '/#/gastos'}>
                    💸 Gastos
                </button>
                <button className="nav-btn" onClick={() => window.location.href = '/#/perfil'}>
                    👤 Perfil
                </button>
            </div>
        </div>
    );
}
<Sincronizador />

export default MobileLayout;
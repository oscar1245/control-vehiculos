import React, { useState, useEffect } from 'react';
import './index.css';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import ListaConductores from './components/ListaConductores';
import Vehiculos from './pages/Vehiculos';
import ListaIngresos from './components/ListaIngresos';
import ListaGastos from './components/ListaGastos';
import ListaMantenimientos from './components/ListaMantenimientos';
import ListaDocumentos from './components/ListaDocumentos';
import ListaCombustible from './components/ListaCombustible';
import Calendario from './components/Calendario';
import GraficosAvanzados from './components/GraficosAvanzados';
import OrdenServicio from './components/OrdenServicio';
import { isAuthenticated, getUsuarioActual, logout } from './services/authService';
import Usuarios from './components/Usuarios';
import Perfil from './components/Perfil';
import { useTheme } from './context/ThemeContext';

function App() {
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [usuario, setUsuario] = useState(null);
    const [vistaActual, setVistaActual] = useState('dashboard');
    const [menuAbierto, setMenuAbierto] = useState(false);
    const { darkMode, toggleDarkMode } = useTheme();
    
    // Estado para controlar grupos colapsados
    const [gruposColapsados, setGruposColapsados] = useState(() => {
        const saved = localStorage.getItem('gruposColapsados');
        if (saved) {
            return JSON.parse(saved);
        }
        // Por defecto: todos expandidos excepto Administración
        return {
            dashboard: false,
            flota: false,
            finanzas: false,
            administracion: true
        };
    });

    useEffect(() => {
        if (isAuthenticated()) {
            const user = getUsuarioActual();
            setUsuario(user);
            setIsLoggedIn(true);
        }
    }, []);

    const handleLogin = (user) => {
        setUsuario(user);
        setIsLoggedIn(true);
    };

    const handleLogout = () => {
        logout();
        setUsuario(null);
        setIsLoggedIn(false);
    };

    const toggleGrupo = (grupoKey) => {
        setGruposColapsados(prev => {
            const nuevo = { ...prev, [grupoKey]: !prev[grupoKey] };
            localStorage.setItem('gruposColapsados', JSON.stringify(nuevo));
            return nuevo;
        });
    };

    if (!isLoggedIn) {
        return <Login onLogin={handleLogin} />;
    }

    const menuGroups = [
        {
            key: 'dashboard',
            titulo: '📊 Dashboard',
            icono: '📊',
            items: [
                { id: 'dashboard', nombre: 'Dashboard', icono: '📊', roles: ['admin', 'operador'] }
            ]
        },
        {
            key: 'flota',
            titulo: '🚗 Gestión de Flota',
            icono: '🚗',
            items: [
                { id: 'vehiculos', nombre: 'Vehículos', icono: '🚗', roles: ['admin', 'operador'] },
                { id: 'conductores', nombre: 'Conductores', icono: '👤', roles: ['admin', 'operador'] },
                { id: 'combustible', nombre: 'Combustible', icono: '⛽', roles: ['admin', 'operador'] },
                { id: 'mantenimientos', nombre: 'Mantenimiento', icono: '🔧', roles: ['admin', 'operador'] }
            ]
        },
        {
            key: 'finanzas',
            titulo: '💰 Finanzas',
            icono: '💰',
            items: [
                { id: 'ingresos', nombre: 'Ingresos', icono: '💰', roles: ['admin', 'operador'] },
                { id: 'gastos', nombre: 'Gastos', icono: '💸', roles: ['admin', 'operador'] },
                { id: 'orden-servicio', nombre: 'Órdenes Servicio', icono: '📋', roles: ['admin', 'operador'] }
            ]
        },
        {
            key: 'administracion',
            titulo: '📄 Administración',
            icono: '📄',
            items: [
                { id: 'documentos', nombre: 'Documentos', icono: '📄', roles: ['admin', 'operador'] },
                { id: 'calendario', nombre: 'Calendario', icono: '📅', roles: ['admin', 'operador'] },
                { id: 'graficos-avanzados', nombre: 'Gráficos', icono: '📈', roles: ['admin', 'operador'] },
                { id: 'usuarios', nombre: 'Usuarios', icono: '👥', roles: ['admin'] }
            ]
        }
    ];

    return (
        <div className="app-modern">
            <aside className={`sidebar ${menuAbierto ? 'sidebar-open' : ''}`}>
                <div className="sidebar-header">
                    <div className="logo">
                        <span className="logo-icon">🚗</span>
                        <span className="logo-text">Control Flota</span>
                    </div>
                    <button className="sidebar-close" onClick={() => setMenuAbierto(false)}>✖</button>
                </div>

                <nav className="sidebar-nav">
                    {menuGroups.map((group) => {
                        const itemsPermitidos = group.items.filter(item => 
                            item.roles.includes(usuario?.rol)
                        );
                        
                        if (itemsPermitidos.length === 0) return null;
                        
                        const isCollapsed = gruposColapsados[group.key] || false;
                        
                        return (
                            <div key={group.key} className="menu-group">
                                <div 
                                    className="menu-group-header"
                                    onClick={() => toggleGrupo(group.key)}
                                >
                                    <span className="menu-group-title">
                                        {group.titulo}
                                    </span>
                                    <span className={`menu-group-arrow ${isCollapsed ? 'collapsed' : ''}`}>
                                        ▼
                                    </span>
                                </div>
                                <div className={`menu-group-items ${isCollapsed ? 'collapsed' : ''}`}>
                                    {itemsPermitidos.map((item) => (
                                        <button
                                            key={item.id}
                                            className={`nav-item ${vistaActual === item.id ? 'active' : ''}`}
                                            onClick={() => {
                                                setVistaActual(item.id);
                                                setMenuAbierto(false);
                                            }}
                                        >
                                            <span className="nav-icon">{item.icono}</span>
                                            <span className="nav-text">{item.nombre}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </nav>

                <div className="sidebar-footer">
                    <div className="user-info">
                        <div className="user-avatar">{usuario?.nombre?.charAt(0) || 'U'}</div>
                        <div className="user-details">
                            <span className="user-name">{usuario?.nombre}</span>
                            <span className={`user-role role-${usuario?.rol}`}>
                                {usuario?.rol === 'admin' ? 'Administrador' : 'Operador'}
                            </span>
                        </div>
                    </div>
                    
                    <button className="theme-toggle-sidebar" onClick={toggleDarkMode}>
                        <span className="nav-icon">{darkMode ? '☀️' : '🌙'}</span>
                        <span className="nav-text">{darkMode ? 'Modo Claro' : 'Modo Oscuro'}</span>
                    </button>
                    
                    <button className="btn-logout-sidebar" onClick={handleLogout}>
                        <span className="nav-icon">🚪</span>
                        <span className="nav-text">Cerrar Sesión</span>
                    </button>
                </div>
            </aside>

            <button className="menu-toggle" onClick={() => setMenuAbierto(true)}>☰</button>

            <main className="main-content">
                <div className="main-header">
                    <h2>
                        {menuGroups.flatMap(g => g.items).find(i => i.id === vistaActual)?.nombre || 'Dashboard'}
                    </h2>
                    <div className="user-avatar-small" onClick={() => setVistaActual('perfil')}>
                        {usuario?.nombre?.charAt(0) || 'U'}
                    </div>
                </div>
                
                <div className="content-area">
                    {vistaActual === 'dashboard' && <Dashboard />}
                    {vistaActual === 'ingresos' && <ListaIngresos />}
                    {vistaActual === 'gastos' && <ListaGastos />}
                    {vistaActual === 'mantenimientos' && <ListaMantenimientos />}
                    {vistaActual === 'combustible' && <ListaCombustible />}
                    {vistaActual === 'conductores' && <ListaConductores />}
                    {vistaActual === 'vehiculos' && <Vehiculos />}
                    {vistaActual === 'documentos' && <ListaDocumentos />}
                    {vistaActual === 'calendario' && <Calendario />}
                    {vistaActual === 'graficos-avanzados' && <GraficosAvanzados />}
                    {vistaActual === 'orden-servicio' && <OrdenServicio />}
                    {vistaActual === 'usuarios' && <Usuarios />}
                    {vistaActual === 'perfil' && <Perfil onClose={() => setVistaActual('dashboard')} />}
                </div>
            </main>

            {menuAbierto && <div className="sidebar-overlay" onClick={() => setMenuAbierto(false)}></div>}
        </div>
    );
}

export default App;
import React, { useState, useEffect } from 'react';
import { getPerfil, cambiarPassword, logout } from '../services/authService';

function Perfil({ onClose }) {
    const [usuario, setUsuario] = useState(null);
    const [cambiarPass, setCambiarPass] = useState(false);
    const [formData, setFormData] = useState({
        password_actual: '',
        password_nueva: '',
        password_confirm: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        cargarPerfil();
    }, []);

    const cargarPerfil = async () => {
        try {
            const data = await getPerfil();
            setUsuario(data);
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (formData.password_nueva !== formData.password_confirm) {
            setError('Las contraseñas nuevas no coinciden');
            return;
        }
        
        if (formData.password_nueva.length < 6) {
            setError('La contraseña debe tener al menos 6 caracteres');
            return;
        }

        setLoading(true);
        try {
            await cambiarPassword(formData.password_actual, formData.password_nueva);
            alert('Contraseña actualizada exitosamente');
            setCambiarPass(false);
            setFormData({ password_actual: '', password_nueva: '', password_confirm: '' });
        } catch (error) {
            setError(error.response?.data?.error || 'Error al cambiar contraseña');
        }
        setLoading(false);
    };

const handleLogout = () => {
    logout();
    window.location.reload(); // Recargar la página para volver al login
};
    if (!usuario) {
        return <div className="loading">Cargando...</div>;
    }

    return (
        <div className="modal">
            <div className="modal-content perfil-modal">
                <div className="modal-header">
                    <h2>👤 Mi Perfil</h2>
                    <button className="btn-cerrar-modal" onClick={onClose}>✖</button>
                </div>
                
                <div className="perfil-container">
                    <div className="perfil-avatar">
                        <div className="perfil-avatar-circle">
                            {usuario.nombre?.charAt(0).toUpperCase() || 'U'}
                        </div>
                        <h3>{usuario.nombre}</h3>
                        <span className={`perfil-rol rol-${usuario.rol}`}>
                            {usuario.rol === 'admin' ? 'Administrador' : 
                             usuario.rol === 'operador' ? 'Operador' : 'Consultor'}
                        </span>
                    </div>

                    <div className="perfil-info-grid">
                        <div className="perfil-info-item">
                            <label>📧 Email</label>
                            <p>{usuario.email}</p>
                        </div>
                        <div className="perfil-info-item">
                            <label>📅 Miembro desde</label>
                            <p>{new Date(usuario.created_at).toLocaleDateString()}</p>
                        </div>
                        {usuario.ultimo_acceso && (
                            <div className="perfil-info-item">
                                <label>🕐 Último acceso</label>
                                <p>{new Date(usuario.ultimo_acceso).toLocaleString()}</p>
                            </div>
                        )}
                    </div>

                    {!cambiarPass ? (
                        <div className="perfil-buttons">
                            <button className="perfil-btn cambiar-pass" onClick={() => setCambiarPass(true)}>
                                🔐 Cambiar Contraseña
                            </button>
                            <button className="perfil-btn cerrar-sesion" onClick={handleLogout}>
                                🚪 Cerrar Sesión
                            </button>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="cambiar-pass-form">
                            <h4>Cambiar Contraseña</h4>
                            
                            {error && <div className="error-message">{error}</div>}
                            
                            <div className="campo">
                                <label>Contraseña actual</label>
                                <input
                                    type="password"
                                    name="password_actual"
                                    value={formData.password_actual}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                            
                            <div className="campo">
                                <label>Nueva contraseña</label>
                                <input
                                    type="password"
                                    name="password_nueva"
                                    value={formData.password_nueva}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                            
                            <div className="campo">
                                <label>Confirmar nueva contraseña</label>
                                <input
                                    type="password"
                                    name="password_confirm"
                                    value={formData.password_confirm}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                            
                            <div className="modal-buttons">
                                <button type="submit" className="modern-btn-primary" disabled={loading}>
                                    {loading ? 'Guardando...' : 'Guardar'}
                                </button>
                                <button type="button" className="modern-btn-secondary" onClick={() => setCambiarPass(false)}>
                                    Cancelar
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Perfil;
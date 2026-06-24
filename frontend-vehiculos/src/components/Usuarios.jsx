import React, { useState, useEffect } from 'react';
import { getUsuarios, updateUsuario, deleteUsuario, register } from '../services/authService';
import { formatearFecha } from '../utils/formatters';

function Usuarios() {
    const [usuarios, setUsuarios] = useState([]);
    const [loading, setLoading] = useState(true);
    const [mostrarModal, setMostrarModal] = useState(false);
    const [formData, setFormData] = useState({
        nombre: '',
        email: '',
        password: '',
        rol: 'operador'
    });

    const cargarUsuarios = async () => {
        try {
            const data = await getUsuarios();
            console.log('Usuarios cargados:', data);
            setUsuarios(data);
            setLoading(false);
        } catch (error) {
            console.error('Error:', error);
            setLoading(false);
        }
    };

    useEffect(() => {
        cargarUsuarios();
    }, []);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await register(formData.nombre, formData.email, formData.password, formData.rol);
            alert('Usuario creado exitosamente');
            setMostrarModal(false);
            setFormData({ nombre: '', email: '', password: '', rol: 'operador' });
            cargarUsuarios();
        } catch (error) {
            alert(error.response?.data?.error || 'Error al crear usuario');
        }
    };

    const handleUpdateRol = async (id, rol) => {
        try {
            const usuario = usuarios.find(u => u.id === id);
            await updateUsuario(id, { nombre: usuario.nombre, email: usuario.email, rol, activo: usuario.activo });
            await cargarUsuarios();
            alert('Rol actualizado exitosamente');
        } catch (error) {
            console.error('Error:', error);
            alert('Error al actualizar rol');
        }
    };

    const handleToggleActivo = async (id, activo) => {
        try {
            const usuario = usuarios.find(u => u.id === id);
            await updateUsuario(id, { nombre: usuario.nombre, email: usuario.email, rol: usuario.rol, activo: !activo });
            await cargarUsuarios();
            alert(activo ? 'Usuario desactivado' : 'Usuario activado');
        } catch (error) {
            console.error('Error:', error);
            alert('Error al cambiar estado');
        }
    };

    const handleDelete = async (id, nombre) => {
        if (window.confirm(`¿Eliminar al usuario ${nombre}?`)) {
            try {
                await deleteUsuario(id);
                await cargarUsuarios();
                alert('Usuario eliminado');
            } catch (error) {
                alert(error.response?.data?.error || 'Error al eliminar');
            }
        }
    };

    const getRolNombre = (rol) => {
        switch(rol) {
            case 'admin': return 'Administrador';
            case 'operador': return 'Operador';
            case 'consultor': return 'Consultor';
            default: return rol;
        }
    };

    const getRolColor = (rol) => {
        switch(rol) {
            case 'admin': return '#ff4757';
            case 'operador': return '#34c759';
            case 'consultor': return '#ff9500';
            default: return '#6c757d';
        }
    };

    if (loading) {
        return <div className="loading">Cargando usuarios...</div>;
    }

    return (
        <div className="modern-module">
            <div className="modern-header">
                <div className="modern-title">
                    <span className="title-icon">👥</span>
                    <h1>Gestión de Usuarios</h1>
                </div>
                <button className="modern-btn-primary" onClick={() => setMostrarModal(true)}>
                    + Nuevo Usuario
                </button>
            </div>

            <div className="modern-table-container">
                <table className="modern-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Nombre</th>
                            <th>Email</th>
                            <th>Rol</th>
                            <th>Estado</th>
                            <th>Último Acceso</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {usuarios.map(user => (
                            <tr key={user.id}>
                                <td>{user.id}</td>
                                <td><strong>{user.nombre}</strong></td>
                                <td>{user.email}</td>
                                <td>
                                    <select 
                                        value={user.rol} 
                                        onChange={(e) => handleUpdateRol(user.id, e.target.value)}
                                        className="rol-select-modern"
                                        style={{ borderColor: getRolColor(user.rol) }}
                                    >
                                        <option value="admin">👑 Administrador</option>
                                        <option value="operador">🔧 Operador</option>
                                        <option value="consultor">📊 Consultor</option>
                                    </select>
                                </td>
                                <td>
                                    <button 
                                        className={`estado-btn-modern ${user.activo ? 'activo' : 'inactivo'}`}
                                        onClick={() => handleToggleActivo(user.id, user.activo)}
                                    >
                                        <span className="estado-dot"></span>
                                        {user.activo ? 'Activo' : 'Inactivo'}
                                    </button>
                                </td>
                                <td>{user.ultimo_acceso ? formatearFecha(user.ultimo_acceso) : '-'}</td>
                                <td>
                                    <div className="table-actions">
                                        <button 
                                            className="action-btn delete"
                                            onClick={() => handleDelete(user.id, user.nombre)}
                                            title="Eliminar"
                                        >
                                            🗑️
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {usuarios.length === 0 && (
                <div className="modern-empty">
                    <span>👥</span>
                    <p>No hay usuarios registrados</p>
                </div>
            )}

            {mostrarModal && (
                <div className="modal">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h2>Nuevo Usuario</h2>
                            <button className="btn-cerrar-modal" onClick={() => setMostrarModal(false)}>✖</button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="form-grid">
                                <div className="campo">
                                    <label>Nombre *</label>
                                    <input type="text" name="nombre" value={formData.nombre} onChange={handleChange} required />
                                </div>
                                <div className="campo">
                                    <label>Email *</label>
                                    <input type="email" name="email" value={formData.email} onChange={handleChange} required />
                                </div>
                                <div className="campo">
                                    <label>Contraseña *</label>
                                    <input type="password" name="password" value={formData.password} onChange={handleChange} required />
                                </div>
                                <div className="campo">
                                    <label>Rol *</label>
                                    <select name="rol" value={formData.rol} onChange={handleChange} className="rol-select-modern">
                                        <option value="admin">👑 Administrador</option>
                                        <option value="operador">🔧 Operador</option>
                                        <option value="consultor">📊 Consultor</option>
                                    </select>
                                </div>
                            </div>
                            <div className="modal-buttons">
                                <button type="submit" className="modern-btn-primary">Crear Usuario</button>
                                <button type="button" className="modern-btn-secondary" onClick={() => setMostrarModal(false)}>Cancelar</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Usuarios;
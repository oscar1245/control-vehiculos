import api from './api';

export const login = async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('usuario', JSON.stringify(response.data.usuario));
    }
    return response.data;
};

export const register = async (nombre, email, password, rol) => {
    const response = await api.post('/auth/register', { nombre, email, password, rol });
    return response.data;
};

export const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
};

export const getUsuarioActual = () => {
    const usuario = localStorage.getItem('usuario');
    return usuario ? JSON.parse(usuario) : null;
};

export const getPerfil = async () => {
    const response = await api.get('/auth/perfil');
    return response.data;
};

export const cambiarPassword = async (password_actual, password_nueva) => {
    const response = await api.put('/auth/cambiar-password', { password_actual, password_nueva });
    return response.data;
};

export const getUsuarios = async () => {
    const response = await api.get('/auth/usuarios');
    return response.data;
};

export const updateUsuario = async (id, usuario) => {
    const response = await api.put(`/auth/usuarios/${id}`, usuario);
    return response.data;
};

export const deleteUsuario = async (id) => {
    const response = await api.delete(`/auth/usuarios/${id}`);
    return response.data;
};

// Verificar si el usuario tiene un rol específico
export const tieneRol = (rol) => {
    const usuario = getUsuarioActual();
    return usuario && usuario.rol === rol;
};

// Verificar si el usuario está autenticado
export const isAuthenticated = () => {
    const token = localStorage.getItem('token');
    return !!token;
};
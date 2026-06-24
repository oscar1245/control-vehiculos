// src/services/syncService.js

export const sincronizarDatos = async () => {
    const pendientes = JSON.parse(localStorage.getItem('pendingSync') || '[]');
    
    if (pendientes.length === 0) {
        console.log('No hay datos pendientes de sincronización');
        return [];
    }
    
    const token = localStorage.getItem('token');
    if (!token) {
        console.log('No hay token de autenticación');
        return [];
    }
    
    console.log(`Sincronizando ${pendientes.length} elementos...`);
    
    const sincronizados = [];
    const errores = [];
    
    for (const item of pendientes) {
        try {
            let endpoint = '';
            let datosEnviar = {};
            
            switch (item.tipo) {
                case 'viaje_inicio':
                    endpoint = '/movil/viaje/iniciar';
                    datosEnviar = item.datos;
                    break;
                case 'viaje_fin':
                    endpoint = '/movil/viaje/finalizar';
                    datosEnviar = item.datos;
                    break;
                case 'gasto':
                    endpoint = '/movil/gastos';
                    datosEnviar = item.datos;
                    break;
                default:
                    console.log(`Tipo desconocido: ${item.tipo}`);
                    continue;
            }
            
            const response = await fetch(`http://localhost:3000/api${endpoint}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(datosEnviar)
            });
            
            if (response.ok) {
                const resultado = await response.json();
                sincronizados.push({ ...item, status: 'ok', resultado });
                console.log(`✅ Sincronizado: ${item.tipo}`);
            } else {
                const error = await response.json();
                errores.push({ ...item, status: 'error', error });
                console.log(`❌ Error sincronizando: ${item.tipo}`, error);
            }
        } catch (error) {
            console.error(`Error de red sincronizando ${item.tipo}:`, error);
            errores.push({ ...item, status: 'error', error: error.message });
        }
    }
    
    // Actualizar localStorage con los pendientes (eliminar los sincronizados)
    const nuevosPendientes = pendientes.filter(p => 
        !sincronizados.some(s => s.id === p.id)
    );
    localStorage.setItem('pendingSync', JSON.stringify(nuevosPendientes));
    
    console.log(`Sincronización completada. Éxitos: ${sincronizados.length}, Errores: ${errores.length}`);
    
    return { exitosos: sincronizados, fallidos: errores };
};

// Función para agregar un elemento a la cola de sincronización
export const agregarASincronizacion = (tipo, datos) => {
    const pendientes = JSON.parse(localStorage.getItem('pendingSync') || '[]');
    const nuevoItem = {
        id: Date.now(),
        tipo,
        datos,
        fecha: new Date().toISOString()
    };
    pendientes.push(nuevoItem);
    localStorage.setItem('pendingSync', JSON.stringify(pendientes));
    console.log(`📦 Agregado a cola de sincronización: ${tipo}`);
    return nuevoItem;
};

// Función para obtener el estado de sincronización
export const getEstadoSincronizacion = () => {
    const pendientes = JSON.parse(localStorage.getItem('pendingSync') || '[]');
    return {
        pendientes: pendientes.length,
        items: pendientes
    };
};

// Función para limpiar la cola (útil para pruebas)
export const limpiarColaSincronizacion = () => {
    localStorage.removeItem('pendingSync');
    console.log('🧹 Cola de sincronización limpiada');
};
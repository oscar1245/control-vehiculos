import React, { useState, useEffect } from 'react';
import { getVehiculos } from '../../services/vehiculosService';
import MobileLayout from './MobileLayout';

function RegistroViaje() {
    const [vehiculos, setVehiculos] = useState([]);
    const [viaje, setViaje] = useState({
        vehiculo_id: '',
        fecha_inicio: new Date().toISOString().slice(0, 16),
        kilometraje_inicio: '',
        fecha_fin: '',
        kilometraje_fin: '',
        destino: '',
        observaciones: ''
    });
    const [viajeActivo, setViajeActivo] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        cargarVehiculos();
        cargarViajeActivo();
    }, []);

    const cargarVehiculos = async () => {
        try {
            const data = await getVehiculos();
            setVehiculos(data);
            setLoading(false);
        } catch (error) {
            console.error('Error:', error);
            setLoading(false);
        }
    };

    const cargarViajeActivo = () => {
        const activo = localStorage.getItem('viajeActivo');
        if (activo) {
            setViajeActivo(JSON.parse(activo));
        }
    };

    const handleChange = (e) => {
        setViaje({
            ...viaje,
            [e.target.name]: e.target.value
        });
    };

    const iniciarViaje = async () => {
        if (!viaje.vehiculo_id) {
            alert('Seleccione un vehículo');
            return;
        }
        if (!viaje.kilometraje_inicio) {
            alert('Ingrese el kilometraje inicial');
            return;
        }

        const nuevoViaje = {
            ...viaje,
            id: Date.now(),
            iniciado: new Date().toISOString()
        };
        
        localStorage.setItem('viajeActivo', JSON.stringify(nuevoViaje));
        setViajeActivo(nuevoViaje);
        
        // Guardar en cola de sincronización
        guardarEnCola('viaje_inicio', nuevoViaje);
        
        alert('🚗 Viaje iniciado correctamente');
    };

    const finalizarViaje = async () => {
        if (!viaje.kilometraje_fin) {
            alert('Ingrese el kilometraje final');
            return;
        }

        const viajeCompleto = {
            ...viajeActivo,
            fecha_fin: new Date().toISOString(),
            kilometraje_fin: viaje.kilometraje_fin,
            destino: viaje.destino,
            observaciones: viaje.observaciones,
            kilometros_recorridos: viaje.kilometraje_fin - viajeActivo.kilometraje_inicio
        };

        // Guardar en cola de sincronización
        guardarEnCola('viaje_fin', viajeCompleto);
        
        localStorage.removeItem('viajeActivo');
        setViajeActivo(null);
        
        alert(`✅ Viaje finalizado. Recorrido: ${viajeCompleto.kilometros_recorridos} km`);
    };

    const guardarEnCola = (tipo, datos) => {
        const pendientes = JSON.parse(localStorage.getItem('pendingSync') || '[]');
        pendientes.push({ tipo, datos, fecha: new Date().toISOString() });
        localStorage.setItem('pendingSync', JSON.stringify(pendientes));
    };

    if (loading) {
        return <div className="loading">Cargando...</div>;
    }

    return (
        <MobileLayout title="Registro de Viajes">
            <div className="mobile-card">
                <h2>🚗 {viajeActivo ? 'Viaje en curso' : 'Iniciar Nuevo Viaje'}</h2>
                
                {!viajeActivo ? (
                    <>
                        <div className="form-group">
                            <label>🚗 Vehículo</label>
                            <select name="vehiculo_id" value={viaje.vehiculo_id} onChange={handleChange}>
                                <option value="">Seleccione un vehículo</option>
                                {vehiculos.map(v => (
                                    <option key={v.id} value={v.id}>
                                        {v.placa} - {v.marca} {v.linea}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label>📅 Fecha y hora inicio</label>
                            <input type="datetime-local" name="fecha_inicio" value={viaje.fecha_inicio} onChange={handleChange} />
                        </div>

                        <div className="form-group">
                            <label>📊 Kilometraje inicial (km)</label>
                            <input type="number" name="kilometraje_inicio" value={viaje.kilometraje_inicio} onChange={handleChange} placeholder="Ej: 50000" />
                        </div>

                        <button className="btn-primary" onClick={iniciarViaje}>
                            🚀 Iniciar Viaje
                        </button>
                    </>
                ) : (
                    <>
                        <div className="viaje-activo-card">
                            <div className="viaje-info">
                                <span>🚗 {vehiculos.find(v => v.id == viajeActivo.vehiculo_id)?.placa}</span>
                                <span>📅 Inicio: {new Date(viajeActivo.fecha_inicio).toLocaleString()}</span>
                                <span>📊 Km inicio: {viajeActivo.kilometraje_inicio} km</span>
                            </div>
                        </div>

                        <div className="form-group">
                            <label>📍 Destino</label>
                            <input type="text" name="destino" value={viaje.destino} onChange={handleChange} placeholder="Ingrese el destino" />
                        </div>

                        <div className="form-group">
                            <label>📊 Kilometraje final (km)</label>
                            <input type="number" name="kilometraje_fin" value={viaje.kilometraje_fin} onChange={handleChange} placeholder="Ej: 50450" />
                        </div>

                        <div className="form-group">
                            <label>📝 Observaciones</label>
                            <textarea name="observaciones" value={viaje.observaciones} onChange={handleChange} rows="2" />
                        </div>

                        <button className="btn-success" onClick={finalizarViaje}>
                            🏁 Finalizar Viaje
                        </button>
                    </>
                )}
            </div>
        </MobileLayout>
    );
}

export default RegistroViaje;
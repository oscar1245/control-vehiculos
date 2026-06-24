import React, { useState } from 'react';
import { createVehiculo } from '../services/vehiculosService';

function FormularioVehiculo({ onVehiculoCreado, onCancelar }) {
    const [formData, setFormData] = useState({
        placa: '',
        movil: '',
        clase: '',
        marca: '',
        linea: '',
        modelo: '',
        color: '',
        capacidad: '',
        combustible: '',
        numero_motor: '',
        numero_chasis: '',
        carroceria: '',
        propietario: '',
        cedula_propietario: '',
        empresa_afiliada: ''
    });

    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await createVehiculo(formData);
            alert('Vehículo creado exitosamente');
            onVehiculoCreado();
        } catch (error) {
            console.error('Error:', error);
            alert('Error al crear el vehículo');
        }
        setLoading(false);
    };

    return (
        <div className="modal">
            <div className="modal-content">
                <h2>Agregar Nuevo Vehículo</h2>
                <form onSubmit={handleSubmit}>
                    <div className="form-grid">
                        <input type="text" name="placa" placeholder="Placa *" onChange={handleChange} required />
                        <input type="text" name="movil" placeholder="Móvil" onChange={handleChange} />
                        <input type="text" name="marca" placeholder="Marca" onChange={handleChange} />
                        <input type="text" name="linea" placeholder="Línea" onChange={handleChange} />
                        <input type="number" name="modelo" placeholder="Modelo" onChange={handleChange} />
                        <input type="text" name="color" placeholder="Color" onChange={handleChange} />
                        <input type="text" name="propietario" placeholder="Propietario" onChange={handleChange} />
                        <input type="text" name="cedula_propietario" placeholder="Cédula" onChange={handleChange} />
                    </div>
                    <div className="modal-buttons">
                        <button type="submit" disabled={loading}>
                            {loading ? 'Guardando...' : 'Guardar'}
                        </button>
                        <button type="button" onClick={onCancelar}>Cancelar</button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default FormularioVehiculo;
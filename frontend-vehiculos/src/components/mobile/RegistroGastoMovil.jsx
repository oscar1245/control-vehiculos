import React, { useState, useEffect } from 'react';
import MobileLayout from './MobileLayout';

function RegistroGastoMovil() {
    const [gasto, setGasto] = useState({
        tipo: 'combustible',
        valor: '',
        descripcion: '',
        fecha: new Date().toISOString().split('T')[0],
        km_actual: '',
        foto: null
    });
    const [fotoPreview, setFotoPreview] = useState(null);

    const tiposGasto = [
        { value: 'combustible', label: '⛽ Combustible', icon: '⛽' },
        { value: 'peaje', label: '🛣️ Peaje', icon: '🛣️' },
        { value: 'lavado', label: '🧼 Lavado', icon: '🧼' },
        { value: 'reparacion', label: '🔧 Reparación', icon: '🔧' },
        { value: 'otros', label: '📦 Otros', icon: '📦' }
    ];

    const handleChange = (e) => {
        setGasto({
            ...gasto,
            [e.target.name]: e.target.value
        });
    };

    const handleFoto = (e) => {
        const file = e.target.files[0];
        if (file) {
            setGasto({ ...gasto, foto: file });
            const reader = new FileReader();
            reader.onloadend = () => {
                setFotoPreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const tomarFoto = () => {
        document.getElementById('foto-input').click();
    };

    const guardarGasto = () => {
        if (!gasto.valor) {
            alert('Ingrese el valor del gasto');
            return;
        }

        const nuevoGasto = {
            ...gasto,
            id: Date.now(),
            sincronizado: false
        };

        const pendientes = JSON.parse(localStorage.getItem('pendingSync') || '[]');
        pendientes.push({ tipo: 'gasto', datos: nuevoGasto });
        localStorage.setItem('pendingSync', JSON.stringify(pendientes));
        
        alert('✅ Gasto guardado localmente. Se sincronizará cuando tenga conexión.');
        
        setGasto({
            tipo: 'combustible',
            valor: '',
            descripcion: '',
            fecha: new Date().toISOString().split('T')[0],
            km_actual: '',
            foto: null
        });
        setFotoPreview(null);
    };

    return (
        <MobileLayout title="Registro de Gastos">
            <div className="mobile-card">
                <h2>💸 Registrar Gasto</h2>

                <div className="form-group">
                    <label>Tipo de gasto</label>
                    <div className="tipo-gasto-grid">
                        {tiposGasto.map(tg => (
                            <button
                                key={tg.value}
                                className={`tipo-btn ${gasto.tipo === tg.value ? 'active' : ''}`}
                                onClick={() => setGasto({ ...gasto, tipo: tg.value })}
                            >
                                {tg.icon} {tg.label}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="form-group">
                    <label>💰 Valor</label>
                    <input type="number" name="valor" value={gasto.valor} onChange={handleChange} placeholder="0.00" step="0.01" />
                </div>

                <div className="form-group">
                    <label>📝 Descripción</label>
                    <textarea name="descripcion" value={gasto.descripcion} onChange={handleChange} rows="2" placeholder="Detalle del gasto..." />
                </div>

                <div className="form-group">
                    <label>📅 Fecha</label>
                    <input type="date" name="fecha" value={gasto.fecha} onChange={handleChange} />
                </div>

                <div className="form-group">
                    <label>📊 Kilometraje actual (km)</label>
                    <input type="number" name="km_actual" value={gasto.km_actual} onChange={handleChange} placeholder="Ej: 50200" />
                </div>

                <div className="form-group">
                    <label>📸 Comprobante (opcional)</label>
                    <input type="file" accept="image/*" onChange={handleFoto} id="foto-input" style={{ display: 'none' }} />
                    <button className="btn-camera" onClick={tomarFoto}>
                        📷 Tomar foto / Seleccionar
                    </button>
                    {fotoPreview && (
                        <div className="foto-preview">
                            <img src={fotoPreview} alt="Vista previa" />
                        </div>
                    )}
                </div>

                <button className="btn-primary" onClick={guardarGasto}>
                    💾 Guardar Gasto
                </button>
            </div>
        </MobileLayout>
    );
}

export default RegistroGastoMovil;
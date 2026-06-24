import React, { useState } from 'react';
import { uploadFoto } from '../services/vehiculosService';

function SubirFoto({ vehiculoId, onFotoSubida }) {
    const [foto, setFoto] = useState(null);
    const [preview, setPreview] = useState(null);
    const [subiendo, setSubiendo] = useState(false);

    const handleFileChange = (e) => {
        const archivo = e.target.files[0];
        if (archivo) {
            setFoto(archivo);
            // Crear vista previa
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreview(reader.result);
            };
            reader.readAsDataURL(archivo);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!foto) return;

        setSubiendo(true);
        try {
            await uploadFoto(vehiculoId, foto);
            alert('¡Foto subida exitosamente!');
            if (onFotoSubida) onFotoSubida();
        } catch (error) {
            console.error('Error al subir foto:', error);
            alert('Error al subir la foto');
        }
        setSubiendo(false);
    };

    return (
        <div className="subir-foto">
            <form onSubmit={handleSubmit}>
                <div className="foto-preview">
                    {preview ? (
                        <img src={preview} alt="Vista previa" className="preview-img" />
                    ) : (
                        <div className="preview-placeholder">📷</div>
                    )}
                </div>
                
                <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="file-input"
                    id="foto"
                />
                <label htmlFor="foto" className="btn-seleccionar">
                    Seleccionar foto
                </label>
                
                {foto && (
                    <button type="submit" disabled={subiendo} className="btn-subir">
                        {subiendo ? 'Subiendo...' : 'Subir foto'}
                    </button>
                )}
            </form>
        </div>
    );
}

export default SubirFoto;
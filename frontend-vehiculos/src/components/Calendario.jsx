import React, { useState, useEffect } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { getDocumentos } from '../services/documentosService';
import { getMantenimientos } from '../services/mantenimientosService';

function Calendario() {
    const [eventos, setEventos] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        cargarEventos();
    }, []);

    const cargarEventos = async () => {
        try {
            const [documentos, mantenimientos] = await Promise.all([
                getDocumentos(),
                getMantenimientos()
            ]);

            const eventosLista = [];

            // Eventos de documentos
            documentos.forEach(doc => {
                const hoy = new Date();
                const vencimiento = new Date(doc.fecha_vencimiento);
                const esVencido = vencimiento < hoy;
                const diasRestantes = Math.ceil((vencimiento - hoy) / (1000 * 60 * 60 * 24));
                
                eventosLista.push({
                    id: `doc_${doc.id}`,
                    title: `${esVencido ? '⚠️' : '📄'} ${doc.tipo} - ${doc.placa}`,
                    start: doc.fecha_vencimiento,
                    backgroundColor: esVencido ? '#ff3b30' : '#ff9500',
                    borderColor: esVencido ? '#ff3b30' : '#ff9500',
                    textColor: 'white',
                    extendedProps: {
                        tipo: 'documento',
                        placa: doc.placa,
                        vencido: esVencido,
                        dias: Math.abs(diasRestantes)
                    }
                });
            });

            // Eventos de mantenimientos
            mantenimientos.forEach(m => {
                eventosLista.push({
                    id: `man_${m.id}`,
                    title: `🔧 ${m.tipo} - ${m.placa}`,
                    start: m.fecha_trabajo,
                    backgroundColor: '#34c759',
                    borderColor: '#34c759',
                    textColor: 'white',
                    extendedProps: {
                        tipo: 'mantenimiento',
                        placa: m.placa,
                        descripcion: m.descripcion
                    }
                });

                // Próximo mantenimiento
                if (m.fecha_proximo) {
                    eventosLista.push({
                        id: `man_p_${m.id}`,
                        title: `📅 Próximo mantenimiento - ${m.placa}`,
                        start: m.fecha_proximo,
                        backgroundColor: '#007aff',
                        borderColor: '#007aff',
                        textColor: 'white',
                        extendedProps: {
                            tipo: 'mantenimiento_proximo',
                            placa: m.placa,
                            kilometraje: m.kilometraje_proximo
                        }
                    });
                }
            });

            setEventos(eventosLista);
            setLoading(false);
        } catch (error) {
            console.error('Error:', error);
            setLoading(false);
        }
    };

    const handleEventClick = (info) => {
        const evento = info.event;
        const props = evento.extendedProps;
        let mensaje = `📅 ${evento.title}\n\n`;
        
        if (props.tipo === 'documento') {
            mensaje += props.vencido 
                ? `⚠️ Documento VENCIDO hace ${props.dias} días\n`
                : `📄 Documento vence en ${props.dias} días\n`;
            mensaje += `Vehículo: ${props.placa}`;
        } else if (props.tipo === 'mantenimiento') {
            mensaje += `🔧 Tipo: ${evento.title.split(' - ')[0].replace('🔧 ', '')}\n`;
            mensaje += `Vehículo: ${props.placa}\n`;
            mensaje += `Descripción: ${props.descripcion || 'Sin detalles'}`;
        } else if (props.tipo === 'mantenimiento_proximo') {
            mensaje += `📅 Mantenimiento programado\n`;
            mensaje += `Vehículo: ${props.placa}\n`;
            mensaje += `Próximo kilometraje: ${props.kilometraje?.toLocaleString()} km`;
        }
        
        alert(mensaje);
    };

    if (loading) {
        return <div className="loading">Cargando calendario...</div>;
    }

    return (
        <div className="calendario-container">
            <div className="modern-header">
                <div className="modern-title">
                    <span className="title-icon">📅</span>
                    <h1>Calendario de Eventos</h1>
                </div>
            </div>

            <div className="calendario-leyenda">
                <div className="leyenda-item">
                    <span className="leyenda-color" style={{background: '#ff9500'}}></span>
                    <span>Documentos por vencer</span>
                </div>
                <div className="leyenda-item">
                    <span className="leyenda-color" style={{background: '#ff3b30'}}></span>
                    <span>Documentos vencidos</span>
                </div>
                <div className="leyenda-item">
                    <span className="leyenda-color" style={{background: '#34c759'}}></span>
                    <span>Mantenimientos</span>
                </div>
                <div className="leyenda-item">
                    <span className="leyenda-color" style={{background: '#007aff'}}></span>
                    <span>Próximos mantenimientos</span>
                </div>
            </div>

            <FullCalendar
                plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                headerToolbar={{
                    left: 'prev,next today',
                    center: 'title',
                    right: 'dayGridMonth,timeGridWeek,timeGridDay'
                }}
                initialView="dayGridMonth"
                locale="es"
                events={eventos}
                eventClick={handleEventClick}
                height="calc(100vh - 280px)"
                eventDisplay="block"
                weekends={true}
                nowIndicator={true}
            />
        </div>
    );
}

export default Calendario;
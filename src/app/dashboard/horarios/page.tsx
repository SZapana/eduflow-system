'use client';

import { useState, useEffect } from 'react';
import {
    Plus, Calendar, Clock, MapPin, User, BookOpen,
    X, Save, ChevronDown, AlertCircle, Trash2
} from 'lucide-react';

interface Seccion {
    id_seccion: string;
    codigo: string;
    grado_nombre: string;
    ano_nombre: string;
    capacidad_maxima: number;
}

interface HorarioBase {
    id_horario_base: string;
    id_seccion: string;
    id_ano_escolar: string;
    estado: string;
    seccion_codigo?: string;
    grado_nombre?: string;
}

interface DetalleHorario {
    id_detalle_horario: string;
    id_horario_base: string;
    id_dia: string;
    id_hora: string;
    id_curso: string;
    id_docente: string;
    id_ambiente: string;
    dia_nombre?: string;
    hora_inicio?: string;
    hora_fin?: string;
    curso_nombre?: string;
    docente_nombre?: string;
    ambiente_nombre?: string;
}

interface Dia {
    id_dia: string;
    nombre: string;
    abreviacion: string;
    orden: number;
}

interface Hora {
    id_hora: string;
    hora_inicio: string;
    hora_fin: string;
    numero_hora: number;
}

interface Curso {
    id_curso: string;
    nombre: string;
}

interface Docente {
    id_docente: string;
    nombres: string;
    apellidos: string;
    especialidad: string;
}

interface Ambiente {
    id_ambiente: string;
    nombre: string;
    tipo: string;
    capacidad: number;
}

interface AnoEscolar {
    id_ano_escolar: string;
    nombre: string;
    estado: string;
}

export default function HorariosPage() {
    const [secciones, setSecciones] = useState<Seccion[]>([]);
    const [horariosBase, setHorariosBase] = useState<HorarioBase[]>([]);
    const [detalles, setDetalles] = useState<DetalleHorario[]>([]);
    const [dias, setDias] = useState<Dia[]>([]);
    const [horas, setHoras] = useState<Hora[]>([]);
    const [cursos, setCursos] = useState<Curso[]>([]);
    const [docentes, setDocentes] = useState<Docente[]>([]);
    const [ambientes, setAmbientes] = useState<Ambiente[]>([]);
    const [anos, setAnos] = useState<AnoEscolar[]>([]);

    const [loading, setLoading] = useState(true);
    const [selectedSeccion, setSelectedSeccion] = useState<string>('');
    const [selectedHorario, setSelectedHorario] = useState<HorarioBase | null>(null);

    // Modal state
    const [showModal, setShowModal] = useState(false);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [selectedSlot, setSelectedSlot] = useState<{ dia: string; hora: string } | null>(null);
    const [slotFormData, setSlotFormData] = useState({
        id_curso: '',
        id_docente: '',
        id_ambiente: '',
    });
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchInitialData();
    }, []);

    useEffect(() => {
        if (selectedSeccion) {
            fetchHorarioForSeccion(selectedSeccion);
        }
    }, [selectedSeccion]);

    async function fetchInitialData() {
        try {
            const [secRes, diasRes, horasRes, cursosRes, docentesRes, ambientesRes, anosRes] = await Promise.all([
                fetch('/api/secciones'),
                fetch('/api/dias'),
                fetch('/api/horas'),
                fetch('/api/cursos'),
                fetch('/api/docentes'),
                fetch('/api/ambientes'),
                fetch('/api/anos'),
            ]);

            if (secRes.ok) setSecciones(await secRes.json());
            if (diasRes.ok) setDias(await diasRes.json());
            if (horasRes.ok) setHoras(await horasRes.json());
            if (cursosRes.ok) setCursos(await cursosRes.json());
            if (docentesRes.ok) setDocentes(await docentesRes.json());
            if (ambientesRes.ok) setAmbientes(await ambientesRes.json());
            if (anosRes.ok) setAnos(await anosRes.json());
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    }

    async function fetchHorarioForSeccion(seccionId: string) {
        try {
            const res = await fetch(`/api/horarios?seccion=${seccionId}`);
            if (res.ok) {
                const data = await res.json();
                if (data.horario) {
                    setSelectedHorario(data.horario);
                    setDetalles(data.detalles || []);
                } else {
                    setSelectedHorario(null);
                    setDetalles([]);
                }
            }
        } catch (error) {
            console.error('Error fetching horario:', error);
        }
    }

    const handleCreateHorario = async () => {
        if (!selectedSeccion) return;
        setSaving(true);

        try {
            const anoActivo = anos.find(a => a.estado === 'EN_CURSO');
            if (!anoActivo) {
                alert('No hay un año escolar activo');
                return;
            }

            const res = await fetch('/api/horarios', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id_seccion: selectedSeccion,
                    id_ano_escolar: anoActivo.id_ano_escolar,
                }),
            });

            if (res.ok) {
                await fetchHorarioForSeccion(selectedSeccion);
                setShowCreateModal(false);
            }
        } catch (error) {
            console.error('Error creating horario:', error);
        } finally {
            setSaving(false);
        }
    };

    const handleOpenSlot = (diaId: string, horaId: string) => {
        const existingDetalle = detalles.find(d => d.id_dia === diaId && d.id_hora === horaId);

        if (existingDetalle) {
            setSlotFormData({
                id_curso: existingDetalle.id_curso,
                id_docente: existingDetalle.id_docente,
                id_ambiente: existingDetalle.id_ambiente,
            });
        } else {
            setSlotFormData({ id_curso: '', id_docente: '', id_ambiente: '' });
        }

        setSelectedSlot({ dia: diaId, hora: horaId });
        setError('');
        setShowModal(true);
    };

    const handleSaveSlot = async () => {
        if (!selectedHorario || !selectedSlot) return;
        setSaving(true);
        setError('');

        try {
            const existingDetalle = detalles.find(
                d => d.id_dia === selectedSlot.dia && d.id_hora === selectedSlot.hora
            );

            if (slotFormData.id_curso && slotFormData.id_docente && slotFormData.id_ambiente) {
                // Create or update
                const res = await fetch('/api/horarios/detalle', {
                    method: existingDetalle ? 'PUT' : 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        id_detalle_horario: existingDetalle?.id_detalle_horario,
                        id_horario_base: selectedHorario.id_horario_base,
                        id_dia: selectedSlot.dia,
                        id_hora: selectedSlot.hora,
                        ...slotFormData,
                    }),
                });

                if (!res.ok) {
                    const data = await res.json();
                    setError(data.error || 'Error al guardar');
                    return;
                }
            } else if (existingDetalle) {
                // Delete if clearing
                await fetch(`/api/horarios/detalle/${existingDetalle.id_detalle_horario}`, {
                    method: 'DELETE',
                });
            }

            await fetchHorarioForSeccion(selectedSeccion);
            setShowModal(false);
        } catch {
            setError('Error de conexión');
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteSlot = async () => {
        if (!selectedSlot) return;

        const existingDetalle = detalles.find(
            d => d.id_dia === selectedSlot.dia && d.id_hora === selectedSlot.hora
        );

        if (existingDetalle) {
            try {
                await fetch(`/api/horarios/detalle/${existingDetalle.id_detalle_horario}`, {
                    method: 'DELETE',
                });
                await fetchHorarioForSeccion(selectedSeccion);
                setShowModal(false);
            } catch (error) {
                console.error('Error deleting:', error);
            }
        }
    };

    const getDetalleForSlot = (diaId: string, horaId: string) => {
        return detalles.find(d => d.id_dia === diaId && d.id_hora === horaId);
    };

    const selectedSeccionData = secciones.find(s => s.id_seccion === selectedSeccion);

    return (
        <div className="space-y-6 animate-fadeIn">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold mb-1 flex items-center gap-2">
                        <Calendar className="w-7 h-7 text-primary" />
                        Gestión de Horarios
                    </h1>
                    <p className="text-muted">Programación de clases por sección</p>
                </div>
            </div>

            {/* Section Selector */}
            <div className="glass-card p-4">
                <div className="flex flex-col sm:flex-row gap-4 items-end">
                    <div className="flex-1">
                        <label className="block text-sm font-medium mb-2">Seleccionar Sección</label>
                        <select
                            value={selectedSeccion}
                            onChange={(e) => setSelectedSeccion(e.target.value)}
                            className="input-field w-full"
                        >
                            <option value="">Seleccione una sección...</option>
                            {secciones.map(s => (
                                <option key={s.id_seccion} value={s.id_seccion}>
                                    {s.grado_nombre} - Sección {s.codigo} ({s.ano_nombre})
                                </option>
                            ))}
                        </select>
                    </div>
                    {selectedSeccion && !selectedHorario && (
                        <button
                            onClick={() => setShowCreateModal(true)}
                            className="btn-primary flex items-center gap-2"
                        >
                            <Plus className="w-4 h-4" />
                            Crear Horario
                        </button>
                    )}
                </div>
            </div>

            {/* Schedule Grid */}
            {loading ? (
                <div className="glass-card p-12 text-center">
                    <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin mx-auto" />
                </div>
            ) : !selectedSeccion ? (
                <div className="glass-card p-12 text-center text-muted">
                    <Calendar className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>Seleccione una sección para ver o crear su horario</p>
                </div>
            ) : !selectedHorario ? (
                <div className="glass-card p-12 text-center text-muted">
                    <AlertCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p className="mb-4">No existe un horario para esta sección</p>
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="btn-primary"
                    >
                        Crear Horario
                    </button>
                </div>
            ) : (
                <div className="glass-card overflow-hidden">
                    <div className="p-4 border-b border-border flex items-center justify-between">
                        <div>
                            <h3 className="font-bold">{selectedSeccionData?.grado_nombre} - Sección {selectedSeccionData?.codigo}</h3>
                            <p className="text-sm text-muted">Año {selectedSeccionData?.ano_nombre}</p>
                        </div>
                        <span className={`px-3 py-1 text-sm rounded-full ${selectedHorario.estado === 'ACTIVO'
                                ? 'bg-green-500/20 text-green-400'
                                : 'bg-amber-500/20 text-amber-400'
                            }`}>
                            {selectedHorario.estado}
                        </span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse min-w-[800px]">
                            <thead>
                                <tr>
                                    <th className="p-3 bg-secondary/50 border-b border-r border-border text-left w-24">
                                        <Clock className="w-4 h-4 inline mr-2" />
                                        Hora
                                    </th>
                                    {dias.map(dia => (
                                        <th key={dia.id_dia} className="p-3 bg-secondary/50 border-b border-r border-border text-center">
                                            {dia.nombre}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {horas.map(hora => (
                                    <tr key={hora.id_hora}>
                                        <td className="p-2 border-b border-r border-border bg-secondary/30 text-center">
                                            <div className="text-sm font-medium">{hora.hora_inicio}</div>
                                            <div className="text-xs text-muted">{hora.hora_fin}</div>
                                        </td>
                                        {dias.map(dia => {
                                            const detalle = getDetalleForSlot(dia.id_dia, hora.id_hora);
                                            return (
                                                <td
                                                    key={`${dia.id_dia}-${hora.id_hora}`}
                                                    className="p-1 border-b border-r border-border"
                                                >
                                                    <button
                                                        onClick={() => handleOpenSlot(dia.id_dia, hora.id_hora)}
                                                        className={`w-full h-full min-h-[80px] p-2 rounded-lg transition-all text-left ${detalle
                                                                ? 'bg-primary/20 hover:bg-primary/30 border border-primary/30'
                                                                : 'bg-secondary/20 hover:bg-secondary/50 border border-transparent'
                                                            }`}
                                                    >
                                                        {detalle ? (
                                                            <div className="space-y-1">
                                                                <p className="font-medium text-sm text-primary truncate">
                                                                    {detalle.curso_nombre}
                                                                </p>
                                                                <p className="text-xs text-muted flex items-center gap-1 truncate">
                                                                    <User className="w-3 h-3" />
                                                                    {detalle.docente_nombre}
                                                                </p>
                                                                <p className="text-xs text-muted flex items-center gap-1 truncate">
                                                                    <MapPin className="w-3 h-3" />
                                                                    {detalle.ambiente_nombre}
                                                                </p>
                                                            </div>
                                                        ) : (
                                                            <div className="flex items-center justify-center h-full text-muted/50">
                                                                <Plus className="w-5 h-5" />
                                                            </div>
                                                        )}
                                                    </button>
                                                </td>
                                            );
                                        })}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Create Horario Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
                    <div className="glass-card w-full max-w-md animate-fadeIn">
                        <div className="p-6 border-b border-border">
                            <h2 className="text-xl font-bold">Crear Horario Base</h2>
                            <p className="text-sm text-muted mt-1">
                                Se creará un horario vacío para la sección seleccionada
                            </p>
                        </div>
                        <div className="p-6">
                            <p className="mb-4">
                                <strong>Sección:</strong> {selectedSeccionData?.grado_nombre} - {selectedSeccionData?.codigo}
                            </p>
                            <p className="mb-4">
                                <strong>Año Escolar:</strong> {anos.find(a => a.estado === 'EN_CURSO')?.nombre || 'No hay año activo'}
                            </p>
                        </div>
                        <div className="p-6 border-t border-border flex justify-end gap-3">
                            <button
                                onClick={() => setShowCreateModal(false)}
                                className="px-4 py-2 border border-border rounded-lg hover:bg-primary/10"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={handleCreateHorario}
                                disabled={saving}
                                className="btn-primary flex items-center gap-2"
                            >
                                {saving ? (
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                ) : (
                                    <Save className="w-4 h-4" />
                                )}
                                Crear Horario
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Edit Slot Modal */}
            {showModal && selectedSlot && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
                    <div className="glass-card w-full max-w-md animate-fadeIn">
                        <div className="p-6 border-b border-border flex items-center justify-between">
                            <div>
                                <h2 className="text-xl font-bold">Asignar Clase</h2>
                                <p className="text-sm text-muted">
                                    {dias.find(d => d.id_dia === selectedSlot.dia)?.nombre} - {' '}
                                    {horas.find(h => h.id_hora === selectedSlot.hora)?.hora_inicio}
                                </p>
                            </div>
                            <button
                                onClick={() => setShowModal(false)}
                                className="p-2 hover:bg-primary/10 rounded-lg"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    <BookOpen className="w-4 h-4 inline mr-2" />
                                    Curso
                                </label>
                                <select
                                    value={slotFormData.id_curso}
                                    onChange={(e) => setSlotFormData(prev => ({ ...prev, id_curso: e.target.value }))}
                                    className="input-field"
                                >
                                    <option value="">Seleccionar curso...</option>
                                    {cursos.map(c => (
                                        <option key={c.id_curso} value={c.id_curso}>{c.nombre}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    <User className="w-4 h-4 inline mr-2" />
                                    Docente
                                </label>
                                <select
                                    value={slotFormData.id_docente}
                                    onChange={(e) => setSlotFormData(prev => ({ ...prev, id_docente: e.target.value }))}
                                    className="input-field"
                                >
                                    <option value="">Seleccionar docente...</option>
                                    {docentes.map(d => (
                                        <option key={d.id_docente} value={d.id_docente}>
                                            {d.apellidos}, {d.nombres} ({d.especialidad})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    <MapPin className="w-4 h-4 inline mr-2" />
                                    Ambiente / Aula
                                </label>
                                <select
                                    value={slotFormData.id_ambiente}
                                    onChange={(e) => setSlotFormData(prev => ({ ...prev, id_ambiente: e.target.value }))}
                                    className="input-field"
                                >
                                    <option value="">Seleccionar ambiente...</option>
                                    {ambientes.map(a => (
                                        <option key={a.id_ambiente} value={a.id_ambiente}>
                                            {a.nombre} ({a.tipo} - Cap: {a.capacidad})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {error && (
                                <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm flex items-center gap-2">
                                    <AlertCircle className="w-4 h-4" />
                                    {error}
                                </div>
                            )}
                        </div>

                        <div className="p-6 border-t border-border flex justify-between">
                            <button
                                onClick={handleDeleteSlot}
                                className="px-4 py-2 text-red-400 hover:bg-red-500/10 rounded-lg flex items-center gap-2"
                            >
                                <Trash2 className="w-4 h-4" />
                                Eliminar
                            </button>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => setShowModal(false)}
                                    className="px-4 py-2 border border-border rounded-lg hover:bg-primary/10"
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={handleSaveSlot}
                                    disabled={saving}
                                    className="btn-primary flex items-center gap-2"
                                >
                                    {saving ? (
                                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    ) : (
                                        <Save className="w-4 h-4" />
                                    )}
                                    Guardar
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

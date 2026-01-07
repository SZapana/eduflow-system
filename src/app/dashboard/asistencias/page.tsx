'use client';

import { useState, useEffect } from 'react';
import {
    CheckCircle, XCircle, Clock, AlertTriangle, Calendar,
    Search, RefreshCw, Users, Plus, Save, ChevronDown, ChevronRight
} from 'lucide-react';

interface Estudiante {
    id_estudiante: string;
    codigo_estudiante: string;
    nombres: string;
    apellidos: string;
}

interface Asistencia {
    id_asistencia: string;
    id_estudiante: string;
    fecha: string;
    estado: string;
    codigo_estudiante: string;
    nombres: string;
    apellidos: string;
    curso_nombre: string;
    dia_nombre: string;
    hora_inicio: string;
    hora_fin: string;
    seccion_codigo: string;
    grado_nombre: string;
}

interface Seccion {
    id_seccion: string;
    codigo: string;
    grado_nombre: string;
    nivel_nombre: string;
    ano_nombre: string;
}

interface DetalleHorario {
    id_detalle_horario: string;
    curso_nombre: string;
    hora_inicio: string;
    hora_fin: string;
    dia_nombre: string;
}

interface EstudianteAsistencia {
    estudiante: Estudiante;
    estado: 'PRESENTE' | 'TARDANZA' | 'FALTA' | 'JUSTIFICADO' | null;
    id_asistencia?: string;
}

interface Estadistica {
    estado: string;
    total: number;
}

type TabMode = 'consultar' | 'registrar';

export default function AsistenciasPage() {
    const [activeTab, setActiveTab] = useState<TabMode>('consultar');

    // Consulta state
    const [asistencias, setAsistencias] = useState<Asistencia[]>([]);
    const [estadisticas, setEstadisticas] = useState<Estadistica[]>([]);
    const [secciones, setSecciones] = useState<Seccion[]>([]);
    const [loading, setLoading] = useState(true);
    const [fecha, setFecha] = useState(new Date().toISOString().split('T')[0]);
    const [selectedSeccion, setSelectedSeccion] = useState('');
    const [search, setSearch] = useState('');

    // Registro state
    const [registroSeccion, setRegistroSeccion] = useState('');
    const [registroFecha, setRegistroFecha] = useState(new Date().toISOString().split('T')[0]);
    const [registroHorario, setRegistroHorario] = useState('');
    const [estudiantesSeccion, setEstudiantesSeccion] = useState<EstudianteAsistencia[]>([]);
    const [horariosSeccion, setHorariosSeccion] = useState<DetalleHorario[]>([]);
    const [saving, setSaving] = useState(false);
    const [loadingEstudiantes, setLoadingEstudiantes] = useState(false);

    useEffect(() => {
        fetchSecciones();
    }, []);

    useEffect(() => {
        if (activeTab === 'consultar') {
            fetchAsistencias();
        }
    }, [fecha, selectedSeccion, activeTab]);

    useEffect(() => {
        if (registroSeccion && activeTab === 'registrar') {
            fetchEstudiantesYHorarios();
        }
    }, [registroSeccion]);

    async function fetchSecciones() {
        try {
            const res = await fetch('/api/secciones');
            if (res.ok) {
                const data = await res.json();
                setSecciones(data);
            }
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    }

    async function fetchAsistencias() {
        setLoading(true);
        try {
            let url = '/api/asistencias?';
            if (fecha) url += `fecha=${fecha}&`;
            if (selectedSeccion) url += `seccion=${selectedSeccion}`;

            const res = await fetch(url);
            if (res.ok) {
                const data = await res.json();
                setAsistencias(data.asistencias || []);
                setEstadisticas(data.estadisticas || []);
            }
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    }

    async function fetchEstudiantesYHorarios() {
        setLoadingEstudiantes(true);
        try {
            // Obtener estudiantes de la sección
            const estRes = await fetch(`/api/secciones/${registroSeccion}/estudiantes`);
            // Obtener horarios de la sección
            const horRes = await fetch(`/api/horarios?seccion=${registroSeccion}`);

            if (estRes.ok) {
                const estudiantes = await estRes.json();
                setEstudiantesSeccion(estudiantes.map((e: Estudiante) => ({
                    estudiante: e,
                    estado: null,
                    id_asistencia: undefined
                })));
            }

            if (horRes.ok) {
                const horData = await horRes.json();
                setHorariosSeccion(horData.detalles || []);
            }
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoadingEstudiantes(false);
        }
    }

    const handleChangeEstado = async (id: string, nuevoEstado: string) => {
        try {
            const res = await fetch('/api/asistencias', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id_asistencia: id, estado: nuevoEstado }),
            });

            if (res.ok) {
                setAsistencias(prev =>
                    prev.map(a => a.id_asistencia === id ? { ...a, estado: nuevoEstado } : a)
                );
            }
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const setEstadoEstudiante = (idEstudiante: string, estado: 'PRESENTE' | 'TARDANZA' | 'FALTA' | 'JUSTIFICADO') => {
        setEstudiantesSeccion(prev =>
            prev.map(ea =>
                ea.estudiante.id_estudiante === idEstudiante
                    ? { ...ea, estado }
                    : ea
            )
        );
    };

    const marcarTodos = (estado: 'PRESENTE' | 'TARDANZA' | 'FALTA' | 'JUSTIFICADO') => {
        setEstudiantesSeccion(prev =>
            prev.map(ea => ({ ...ea, estado }))
        );
    };

    const guardarAsistencia = async () => {
        if (!registroHorario) {
            alert('Seleccione una hora de clase');
            return;
        }

        const registros = estudiantesSeccion
            .filter(ea => ea.estado !== null)
            .map(ea => ({
                id_estudiante: ea.estudiante.id_estudiante,
                id_detalle_horario: registroHorario,
                fecha: registroFecha,
                estado: ea.estado
            }));

        if (registros.length === 0) {
            alert('Marque al menos un estudiante');
            return;
        }

        setSaving(true);
        try {
            const res = await fetch('/api/asistencias', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(registros),
            });

            if (res.ok) {
                const data = await res.json();
                alert(`✅ Se registraron ${data.registrados} asistencias correctamente`);
                // Limpiar estados
                setEstudiantesSeccion(prev => prev.map(ea => ({ ...ea, estado: null })));
            } else {
                alert('Error al registrar asistencias');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Error al registrar asistencias');
        } finally {
            setSaving(false);
        }
    };

    const filteredAsistencias = asistencias.filter(a =>
        `${a.nombres} ${a.apellidos}`.toLowerCase().includes(search.toLowerCase()) ||
        a.codigo_estudiante.toLowerCase().includes(search.toLowerCase())
    );

    const getEstadoIcon = (estado: string) => {
        switch (estado) {
            case 'PRESENTE': return <CheckCircle className="w-4 h-4 text-green-400" />;
            case 'TARDANZA': return <Clock className="w-4 h-4 text-yellow-400" />;
            case 'FALTA': return <XCircle className="w-4 h-4 text-red-400" />;
            case 'JUSTIFICADO': return <AlertTriangle className="w-4 h-4 text-blue-400" />;
            default: return null;
        }
    };

    const getEstadoStyle = (estado: string | null) => {
        switch (estado) {
            case 'PRESENTE': return 'bg-green-500/20 text-green-400 border-green-500/30';
            case 'TARDANZA': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
            case 'FALTA': return 'bg-red-500/20 text-red-400 border-red-500/30';
            case 'JUSTIFICADO': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
            default: return 'bg-gray-500/10 text-muted border-gray-500/20';
        }
    };

    // Stats
    const totalPresente = estadisticas.find(e => e.estado === 'PRESENTE')?.total || 0;
    const totalTardanza = estadisticas.find(e => e.estado === 'TARDANZA')?.total || 0;
    const totalFalta = estadisticas.find(e => e.estado === 'FALTA')?.total || 0;
    const totalJustificado = estadisticas.find(e => e.estado === 'JUSTIFICADO')?.total || 0;
    const total = totalPresente + totalTardanza + totalFalta + totalJustificado;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold flex items-center gap-3">
                        <CheckCircle className="w-8 h-8 text-primary" />
                        Control de Asistencia
                    </h1>
                    <p className="text-muted mt-1">Registro y consulta de asistencia diaria</p>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2">
                <button
                    onClick={() => setActiveTab('consultar')}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${activeTab === 'consultar'
                            ? 'bg-primary text-white'
                            : 'bg-primary/10 hover:bg-primary/20'
                        }`}
                >
                    <Search className="w-4 h-4" />
                    Consultar Asistencia
                </button>
                <button
                    onClick={() => setActiveTab('registrar')}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${activeTab === 'registrar'
                            ? 'bg-green-600 text-white'
                            : 'bg-green-600/10 hover:bg-green-600/20 text-green-400'
                        }`}
                >
                    <Plus className="w-4 h-4" />
                    Nueva Asistencia
                </button>
            </div>

            {/* TAB: Consultar */}
            {activeTab === 'consultar' && (
                <>
                    {/* Stats */}
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                        <div className="glass-card p-4 text-center">
                            <Users className="w-5 h-5 mx-auto mb-2 text-primary" />
                            <p className="text-2xl font-bold">{total}</p>
                            <p className="text-xs text-muted">Total Registros</p>
                        </div>
                        <div className="glass-card p-4 text-center border-l-2 border-green-500">
                            <p className="text-2xl font-bold text-green-400">{totalPresente}</p>
                            <p className="text-xs text-muted">Presentes</p>
                            {total > 0 && <p className="text-xs text-green-400">{((totalPresente / total) * 100).toFixed(0)}%</p>}
                        </div>
                        <div className="glass-card p-4 text-center border-l-2 border-yellow-500">
                            <p className="text-2xl font-bold text-yellow-400">{totalTardanza}</p>
                            <p className="text-xs text-muted">Tardanzas</p>
                            {total > 0 && <p className="text-xs text-yellow-400">{((totalTardanza / total) * 100).toFixed(0)}%</p>}
                        </div>
                        <div className="glass-card p-4 text-center border-l-2 border-red-500">
                            <p className="text-2xl font-bold text-red-400">{totalFalta}</p>
                            <p className="text-xs text-muted">Faltas</p>
                            {total > 0 && <p className="text-xs text-red-400">{((totalFalta / total) * 100).toFixed(0)}%</p>}
                        </div>
                        <div className="glass-card p-4 text-center border-l-2 border-blue-500">
                            <p className="text-2xl font-bold text-blue-400">{totalJustificado}</p>
                            <p className="text-xs text-muted">Justificados</p>
                            {total > 0 && <p className="text-xs text-blue-400">{((totalJustificado / total) * 100).toFixed(0)}%</p>}
                        </div>
                    </div>

                    {/* Filters */}
                    <div className="glass-card p-4">
                        <div className="flex flex-wrap gap-4 items-center">
                            <div className="flex items-center gap-2">
                                <Calendar className="w-5 h-5 text-primary" />
                                <input
                                    type="date"
                                    value={fecha}
                                    onChange={e => setFecha(e.target.value)}
                                    className="input-field"
                                />
                            </div>
                            <select
                                value={selectedSeccion}
                                onChange={e => setSelectedSeccion(e.target.value)}
                                className="input-field min-w-[220px]"
                            >
                                <option value="">Todas las secciones</option>
                                {secciones.map(s => (
                                    <option key={s.id_seccion} value={s.id_seccion}>
                                        {s.grado_nombre} - Sección {s.codigo}
                                    </option>
                                ))}
                            </select>
                            <div className="flex-1 min-w-[200px]">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" />
                                    <input
                                        type="text"
                                        placeholder="Buscar estudiante..."
                                        value={search}
                                        onChange={e => setSearch(e.target.value)}
                                        className="input-field pl-10 w-full"
                                    />
                                </div>
                            </div>
                            <button onClick={fetchAsistencias} className="btn-secondary flex items-center gap-2">
                                <RefreshCw className="w-4 h-4" /> Actualizar
                            </button>
                        </div>
                    </div>

                    {/* Table */}
                    <div className="glass-card overflow-hidden">
                        {loading ? (
                            <div className="p-12 text-center">
                                <div className="w-10 h-10 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto" />
                            </div>
                        ) : (
                            <div className="overflow-x-auto max-h-[450px]">
                                <table className="w-full">
                                    <thead className="sticky top-0 bg-background/95 backdrop-blur-sm">
                                        <tr className="border-b border-border">
                                            <th className="text-left p-4 text-sm font-semibold">Estudiante</th>
                                            <th className="text-left p-4 text-sm font-semibold">Sección</th>
                                            <th className="text-left p-4 text-sm font-semibold">Curso</th>
                                            <th className="text-left p-4 text-sm font-semibold">Hora</th>
                                            <th className="text-left p-4 text-sm font-semibold">Estado</th>
                                            <th className="text-left p-4 text-sm font-semibold">Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredAsistencias.length === 0 ? (
                                            <tr>
                                                <td colSpan={6} className="p-8 text-center text-muted">
                                                    <Calendar className="w-12 h-12 mx-auto mb-2 opacity-50" />
                                                    <p>No hay registros para esta fecha/sección</p>
                                                    <p className="text-xs mt-1">Seleccione otra fecha o use "Nueva Asistencia"</p>
                                                </td>
                                            </tr>
                                        ) : (
                                            filteredAsistencias.map(a => (
                                                <tr key={a.id_asistencia} className="border-b border-border/50 hover:bg-primary/5">
                                                    <td className="p-3">
                                                        <div className="flex items-center gap-2">
                                                            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold">
                                                                {a.nombres.charAt(0)}{a.apellidos.charAt(0)}
                                                            </div>
                                                            <div>
                                                                <p className="font-medium text-sm">{a.apellidos}, {a.nombres}</p>
                                                                <p className="text-xs text-muted">{a.codigo_estudiante}</p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="p-3 text-sm">
                                                        <p>{a.grado_nombre}</p>
                                                        <p className="text-xs text-muted">{a.seccion_codigo}</p>
                                                    </td>
                                                    <td className="p-3 text-sm">{a.curso_nombre}</td>
                                                    <td className="p-3 text-xs text-muted">
                                                        {a.hora_inicio?.slice(0, 5)} - {a.hora_fin?.slice(0, 5)}
                                                    </td>
                                                    <td className="p-3">
                                                        <span className={`px-2 py-1 text-xs rounded-full border flex items-center gap-1 w-fit ${getEstadoStyle(a.estado)}`}>
                                                            {getEstadoIcon(a.estado)}
                                                            {a.estado}
                                                        </span>
                                                    </td>
                                                    <td className="p-3">
                                                        <div className="flex items-center gap-1">
                                                            {['PRESENTE', 'TARDANZA', 'FALTA', 'JUSTIFICADO'].map(estado => (
                                                                <button
                                                                    key={estado}
                                                                    onClick={() => handleChangeEstado(a.id_asistencia, estado)}
                                                                    className={`p-1.5 rounded transition-colors ${a.estado === estado ? getEstadoStyle(estado) : 'hover:bg-gray-500/10'
                                                                        }`}
                                                                    title={estado}
                                                                >
                                                                    {getEstadoIcon(estado)}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        )}
                        <div className="p-3 border-t border-border text-sm text-muted">
                            Mostrando {filteredAsistencias.length} registros
                        </div>
                    </div>
                </>
            )}

            {/* TAB: Registrar */}
            {activeTab === 'registrar' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Panel de configuración */}
                    <div className="glass-card p-6 space-y-4">
                        <h2 className="font-semibold flex items-center gap-2">
                            <Calendar className="w-5 h-5 text-green-400" />
                            Configuración de Registro
                        </h2>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">Fecha</label>
                                <input
                                    type="date"
                                    value={registroFecha}
                                    onChange={e => setRegistroFecha(e.target.value)}
                                    className="input-field w-full"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">Sección *</label>
                                <select
                                    value={registroSeccion}
                                    onChange={e => setRegistroSeccion(e.target.value)}
                                    className="input-field w-full"
                                >
                                    <option value="">Seleccione sección...</option>
                                    {secciones.map(s => (
                                        <option key={s.id_seccion} value={s.id_seccion}>
                                            {s.grado_nombre} - Sección {s.codigo}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {horariosSeccion.length > 0 && (
                                <div>
                                    <label className="block text-sm font-medium mb-1">Hora de Clase *</label>
                                    <select
                                        value={registroHorario}
                                        onChange={e => setRegistroHorario(e.target.value)}
                                        className="input-field w-full"
                                    >
                                        <option value="">Seleccione hora...</option>
                                        {horariosSeccion.map(h => (
                                            <option key={h.id_detalle_horario} value={h.id_detalle_horario}>
                                                {h.hora_inicio?.slice(0, 5)} - {h.hora_fin?.slice(0, 5)} | {h.curso_nombre}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}
                        </div>

                        <hr className="border-border" />

                        <div className="space-y-2">
                            <p className="text-sm font-medium">Marcar todos como:</p>
                            <div className="grid grid-cols-2 gap-2">
                                <button onClick={() => marcarTodos('PRESENTE')} className="btn-secondary text-xs py-2 flex items-center justify-center gap-1">
                                    <CheckCircle className="w-3 h-3 text-green-400" /> Presente
                                </button>
                                <button onClick={() => marcarTodos('TARDANZA')} className="btn-secondary text-xs py-2 flex items-center justify-center gap-1">
                                    <Clock className="w-3 h-3 text-yellow-400" /> Tardanza
                                </button>
                                <button onClick={() => marcarTodos('FALTA')} className="btn-secondary text-xs py-2 flex items-center justify-center gap-1">
                                    <XCircle className="w-3 h-3 text-red-400" /> Falta
                                </button>
                                <button onClick={() => marcarTodos('JUSTIFICADO')} className="btn-secondary text-xs py-2 flex items-center justify-center gap-1">
                                    <AlertTriangle className="w-3 h-3 text-blue-400" /> Justificado
                                </button>
                            </div>
                        </div>

                        <button
                            onClick={guardarAsistencia}
                            disabled={saving || !registroSeccion || !registroHorario}
                            className="w-full btn-primary flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                            {saving ? (
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <Save className="w-4 h-4" />
                            )}
                            {saving ? 'Guardando...' : 'Guardar Asistencia'}
                        </button>
                    </div>

                    {/* Lista de estudiantes */}
                    <div className="lg:col-span-2 glass-card overflow-hidden">
                        <div className="p-4 border-b border-border">
                            <h2 className="font-semibold flex items-center gap-2">
                                <Users className="w-5 h-5 text-primary" />
                                Estudiantes de la Sección
                                {estudiantesSeccion.length > 0 && (
                                    <span className="text-sm text-muted">({estudiantesSeccion.length})</span>
                                )}
                            </h2>
                        </div>

                        {loadingEstudiantes ? (
                            <div className="p-12 text-center">
                                <div className="w-10 h-10 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto" />
                            </div>
                        ) : !registroSeccion ? (
                            <div className="p-12 text-center text-muted">
                                <Users className="w-12 h-12 mx-auto mb-2 opacity-50" />
                                <p>Seleccione una sección para ver los estudiantes</p>
                            </div>
                        ) : estudiantesSeccion.length === 0 ? (
                            <div className="p-12 text-center text-muted">
                                <Users className="w-12 h-12 mx-auto mb-2 opacity-50" />
                                <p>No hay estudiantes en esta sección</p>
                            </div>
                        ) : (
                            <div className="max-h-[500px] overflow-y-auto">
                                <table className="w-full">
                                    <thead className="sticky top-0 bg-background/95">
                                        <tr className="border-b border-border">
                                            <th className="text-left p-3 text-sm">#</th>
                                            <th className="text-left p-3 text-sm">Estudiante</th>
                                            <th className="text-center p-3 text-sm">Estado</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {estudiantesSeccion.map((ea, idx) => (
                                            <tr key={ea.estudiante.id_estudiante} className="border-b border-border/50 hover:bg-primary/5">
                                                <td className="p-3 text-sm text-muted">{idx + 1}</td>
                                                <td className="p-3">
                                                    <div className="flex items-center gap-2">
                                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${getEstadoStyle(ea.estado)}`}>
                                                            {ea.estudiante.nombres.charAt(0)}{ea.estudiante.apellidos.charAt(0)}
                                                        </div>
                                                        <div>
                                                            <p className="font-medium text-sm">{ea.estudiante.apellidos}, {ea.estudiante.nombres}</p>
                                                            <p className="text-xs text-muted">{ea.estudiante.codigo_estudiante}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="p-3">
                                                    <div className="flex items-center justify-center gap-1">
                                                        {(['PRESENTE', 'TARDANZA', 'FALTA', 'JUSTIFICADO'] as const).map(estado => (
                                                            <button
                                                                key={estado}
                                                                onClick={() => setEstadoEstudiante(ea.estudiante.id_estudiante, estado)}
                                                                className={`p-2 rounded-lg transition-all ${ea.estado === estado
                                                                        ? getEstadoStyle(estado) + ' scale-110'
                                                                        : 'hover:bg-gray-500/10'
                                                                    }`}
                                                                title={estado}
                                                            >
                                                                {getEstadoIcon(estado)}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {estudiantesSeccion.length > 0 && (
                            <div className="p-3 border-t border-border flex items-center justify-between text-sm">
                                <span className="text-muted">
                                    Marcados: {estudiantesSeccion.filter(ea => ea.estado !== null).length} / {estudiantesSeccion.length}
                                </span>
                                <div className="flex gap-4 text-xs">
                                    <span className="text-green-400">
                                        P: {estudiantesSeccion.filter(ea => ea.estado === 'PRESENTE').length}
                                    </span>
                                    <span className="text-yellow-400">
                                        T: {estudiantesSeccion.filter(ea => ea.estado === 'TARDANZA').length}
                                    </span>
                                    <span className="text-red-400">
                                        F: {estudiantesSeccion.filter(ea => ea.estado === 'FALTA').length}
                                    </span>
                                    <span className="text-blue-400">
                                        J: {estudiantesSeccion.filter(ea => ea.estado === 'JUSTIFICADO').length}
                                    </span>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

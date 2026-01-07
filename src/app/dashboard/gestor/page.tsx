'use client';

import { useState, useEffect } from 'react';
import {
    ChevronRight, ChevronDown, Users, GraduationCap, BookOpen,
    Layers, Eye, Search, RefreshCw, User, Calendar, Download,
    FileText, X, Clock, CheckCircle, XCircle, AlertCircle
} from 'lucide-react';

interface Estudiante {
    id_estudiante: string;
    codigo_estudiante: string;
    nombres: string;
    apellidos: string;
    numero_documento: string;
    email: string | null;
    telefono: string | null;
    es_internacional: number;
    estado_matricula: string;
    fecha_matricula: string;
}

interface Seccion {
    id_seccion: string;
    codigo: string;
    capacidad: number;
    total_estudiantes: number;
    ano_escolar: string;
    estudiantes: Estudiante[];
}

interface Grado {
    id_grado: string;
    grado_nombre: string;
    orden: number;
    total_estudiantes: number;
    secciones: Seccion[];
}

interface Nivel {
    id_nivel: string;
    nivel_nombre: string;
    total_estudiantes: number;
    grados: Grado[];
}

interface Jerarquia {
    jerarquia: Nivel[];
    estadisticas: {
        total_niveles: number;
        total_grados: number;
        total_secciones: number;
        total_estudiantes_matriculados: number;
    };
}

interface DetalleHorario {
    dia: string;
    hora_inicio: string;
    hora_fin: string;
    curso: string;
    docente?: string;
    ambiente?: string;
    orden?: number;
}

interface EstudianteDetalle {
    notas: { valor: number; nombre_evaluacion: string; periodo_nombre: string; }[];
    asistencia: { presentes: number; tardanzas: number; faltas: number; total: number };
}

export default function GestorEstudiantesPage() {
    const [data, setData] = useState<Jerarquia | null>(null);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    // Expanded states
    const [expandedNiveles, setExpandedNiveles] = useState<Set<string>>(new Set());
    const [expandedGrados, setExpandedGrados] = useState<Set<string>>(new Set());
    const [expandedSecciones, setExpandedSecciones] = useState<Set<string>>(new Set());

    // Selected states
    const [selectedSeccion, setSelectedSeccion] = useState<string | null>(null);

    // Modals
    const [showHorarioModal, setShowHorarioModal] = useState(false);
    const [showEstudianteModal, setShowEstudianteModal] = useState(false);
    const [horarioData, setHorarioData] = useState<DetalleHorario[]>([]);
    const [selectedEstudiante, setSelectedEstudiante] = useState<Estudiante | null>(null);
    const [estudianteDetalle, setEstudianteDetalle] = useState<EstudianteDetalle | null>(null);
    const [loadingModal, setLoadingModal] = useState(false);

    useEffect(() => {
        fetchJerarquia();
    }, []);

    async function fetchJerarquia() {
        setLoading(true);
        try {
            const res = await fetch('/api/academico/jerarquia');
            if (res.ok) {
                const json = await res.json();
                setData(json);
                if (json.jerarquia.length > 0) {
                    setExpandedNiveles(new Set(json.jerarquia.map((n: Nivel) => n.id_nivel)));
                }
            }
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    }

    const toggleNivel = (id: string) => {
        setExpandedNiveles(prev => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    };

    const toggleGrado = (id: string) => {
        setExpandedGrados(prev => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    };

    const toggleSeccion = (id: string) => {
        setExpandedSecciones(prev => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
        setSelectedSeccion(id);
    };

    const getSelectedStudents = (): Estudiante[] => {
        if (!selectedSeccion || !data) return [];
        for (const nivel of data.jerarquia) {
            for (const grado of nivel.grados) {
                for (const seccion of grado.secciones) {
                    if (seccion.id_seccion === selectedSeccion) {
                        return seccion.estudiantes;
                    }
                }
            }
        }
        return [];
    };

    const getSelectedSeccionInfo = () => {
        if (!selectedSeccion || !data) return null;
        for (const nivel of data.jerarquia) {
            for (const grado of nivel.grados) {
                for (const seccion of grado.secciones) {
                    if (seccion.id_seccion === selectedSeccion) {
                        return { nivel, grado, seccion };
                    }
                }
            }
        }
        return null;
    };

    const selectedStudents = getSelectedStudents();
    const selectedInfo = getSelectedSeccionInfo();

    const filteredStudents = selectedStudents.filter(e =>
        `${e.nombres} ${e.apellidos}`.toLowerCase().includes(search.toLowerCase()) ||
        e.codigo_estudiante.toLowerCase().includes(search.toLowerCase()) ||
        e.numero_documento.includes(search)
    );

    // Ver Horario
    const handleVerHorario = async () => {
        if (!selectedSeccion) return;
        setLoadingModal(true);
        setShowHorarioModal(true);
        try {
            const res = await fetch(`/api/secciones/${selectedSeccion}/preview`);
            if (res.ok) {
                const data = await res.json();
                setHorarioData(data.horario || []);
            }
        } catch (error) {
            console.error('Error fetching horario:', error);
        } finally {
            setLoadingModal(false);
        }
    };

    // Ver Detalle Estudiante
    const handleVerEstudiante = async (est: Estudiante) => {
        setSelectedEstudiante(est);
        setShowEstudianteModal(true);
        setLoadingModal(true);
        try {
            // Fetch notas y asistencia en paralelo
            const [notasRes, asistRes] = await Promise.all([
                fetch(`/api/estudiantes/${est.id_estudiante}/calificaciones`),
                fetch(`/api/estudiantes/${est.id_estudiante}/asistencia-resumen`)
            ]);
            const notasData = notasRes.ok ? await notasRes.json() : { calificaciones: [] };
            const asist = asistRes.ok ? await asistRes.json() : { presentes: 0, tardanzas: 0, faltas: 0, total: 0 };

            setEstudianteDetalle({
                notas: notasData.calificaciones || [],
                asistencia: asist
            });
        } catch (error) {
            console.error('Error:', error);
            setEstudianteDetalle({ notas: [], asistencia: { presentes: 0, tardanzas: 0, faltas: 0, total: 0 } });
        } finally {
            setLoadingModal(false);
        }
    };

    // Exportar CSV
    const exportCSV = () => {
        if (filteredStudents.length === 0) return;
        const headers = ['N°', 'Código', 'Apellidos', 'Nombres', 'Documento', 'Email', 'Teléfono', 'Fecha Matrícula'];
        const rows = filteredStudents.map((e, i) => [
            i + 1, e.codigo_estudiante, e.apellidos, e.nombres, e.numero_documento,
            e.email || '', e.telefono || '', e.fecha_matricula
        ]);
        const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `lista_${selectedInfo?.seccion.codigo || 'estudiantes'}.csv`;
        link.click();
    };

    // Exportar PDF (simple HTML print)
    const exportPDF = () => {
        if (filteredStudents.length === 0) return;
        const printWindow = window.open('', '_blank');
        if (!printWindow) return;
        const html = `
            <html>
            <head>
                <title>Lista de Estudiantes - ${selectedInfo?.grado.grado_nombre} ${selectedInfo?.seccion.codigo}</title>
                <style>
                    body { font-family: Arial, sans-serif; padding: 20px; }
                    h1 { font-size: 18px; margin-bottom: 5px; }
                    h2 { font-size: 14px; color: #666; margin-bottom: 20px; }
                    table { width: 100%; border-collapse: collapse; font-size: 12px; }
                    th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                    th { background: #f5f5f5; }
                </style>
            </head>
            <body>
                <h1>${selectedInfo?.grado.grado_nombre} - Sección ${selectedInfo?.seccion.codigo}</h1>
                <h2>${selectedInfo?.nivel.nivel_nombre} • ${selectedInfo?.seccion.ano_escolar}</h2>
                <table>
                    <tr><th>N°</th><th>Código</th><th>Apellidos y Nombres</th><th>Documento</th><th>Contacto</th></tr>
                    ${filteredStudents.map((e, i) => `
                        <tr>
                            <td>${i + 1}</td>
                            <td>${e.codigo_estudiante}</td>
                            <td>${e.apellidos}, ${e.nombres}</td>
                            <td>${e.numero_documento}</td>
                            <td>${e.email || e.telefono || '-'}</td>
                        </tr>
                    `).join('')}
                </table>
                <script>window.print();</script>
            </body>
            </html>
        `;
        printWindow.document.write(html);
        printWindow.document.close();
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold flex items-center gap-3">
                        <Layers className="w-8 h-8 text-primary" />
                        Gestor de Estudiantes
                    </h1>
                    <p className="text-muted mt-1">Organización jerárquica por niveles, grados y secciones</p>
                </div>
                <button onClick={fetchJerarquia} className="btn-secondary flex items-center gap-2">
                    <RefreshCw className="w-4 h-4" /> Actualizar
                </button>
            </div>

            {/* Stats */}
            {data && (
                <div className="grid grid-cols-4 gap-4">
                    <div className="glass-card p-4 text-center">
                        <p className="text-3xl font-bold text-primary">{data.estadisticas.total_niveles}</p>
                        <p className="text-xs text-muted">Niveles</p>
                    </div>
                    <div className="glass-card p-4 text-center">
                        <p className="text-3xl font-bold text-blue-400">{data.estadisticas.total_grados}</p>
                        <p className="text-xs text-muted">Grados</p>
                    </div>
                    <div className="glass-card p-4 text-center">
                        <p className="text-3xl font-bold text-green-400">{data.estadisticas.total_secciones}</p>
                        <p className="text-xs text-muted">Secciones</p>
                    </div>
                    <div className="glass-card p-4 text-center">
                        <p className="text-3xl font-bold text-yellow-400">{data.estadisticas.total_estudiantes_matriculados}</p>
                        <p className="text-xs text-muted">Estudiantes</p>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Hierarchy Tree */}
                <div className="lg:col-span-1 glass-card overflow-hidden">
                    <div className="p-4 border-b border-border">
                        <h2 className="font-semibold flex items-center gap-2">
                            <BookOpen className="w-5 h-5 text-primary" />
                            Estructura Académica
                        </h2>
                    </div>
                    <div className="p-2 max-h-[600px] overflow-y-auto">
                        {data?.jerarquia.map(nivel => (
                            <div key={nivel.id_nivel} className="mb-1">
                                <button
                                    onClick={() => toggleNivel(nivel.id_nivel)}
                                    className="w-full flex items-center gap-2 p-2 hover:bg-primary/10 rounded-lg transition-colors text-left"
                                >
                                    {expandedNiveles.has(nivel.id_nivel) ? (
                                        <ChevronDown className="w-4 h-4 text-primary" />
                                    ) : (
                                        <ChevronRight className="w-4 h-4" />
                                    )}
                                    <Layers className="w-4 h-4 text-primary" />
                                    <span className="font-medium flex-1">{nivel.nivel_nombre}</span>
                                    <span className="text-xs bg-primary/20 px-2 py-0.5 rounded-full">
                                        {nivel.total_estudiantes}
                                    </span>
                                </button>

                                {expandedNiveles.has(nivel.id_nivel) && (
                                    <div className="ml-4">
                                        {nivel.grados.map(grado => (
                                            <div key={grado.id_grado}>
                                                <button
                                                    onClick={() => toggleGrado(grado.id_grado)}
                                                    className="w-full flex items-center gap-2 p-2 hover:bg-primary/10 rounded-lg transition-colors text-left"
                                                >
                                                    {expandedGrados.has(grado.id_grado) ? (
                                                        <ChevronDown className="w-4 h-4 text-blue-400" />
                                                    ) : (
                                                        <ChevronRight className="w-4 h-4" />
                                                    )}
                                                    <GraduationCap className="w-4 h-4 text-blue-400" />
                                                    <span className="flex-1">{grado.grado_nombre}</span>
                                                    <span className="text-xs bg-blue-500/20 px-2 py-0.5 rounded-full text-blue-400">
                                                        {grado.total_estudiantes}
                                                    </span>
                                                </button>

                                                {expandedGrados.has(grado.id_grado) && (
                                                    <div className="ml-4">
                                                        {grado.secciones.map(seccion => (
                                                            <button
                                                                key={seccion.id_seccion}
                                                                onClick={() => toggleSeccion(seccion.id_seccion)}
                                                                className={`w-full flex items-center gap-2 p-2 rounded-lg transition-colors text-left ${selectedSeccion === seccion.id_seccion
                                                                    ? 'bg-green-500/20 border border-green-500/30'
                                                                    : 'hover:bg-primary/10'
                                                                    }`}
                                                            >
                                                                <Users className="w-4 h-4 text-green-400" />
                                                                <span className="flex-1">Sección {seccion.codigo}</span>
                                                                <span className="text-xs bg-green-500/20 px-2 py-0.5 rounded-full text-green-400">
                                                                    {seccion.total_estudiantes}/{seccion.capacidad}
                                                                </span>
                                                            </button>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Student List */}
                <div className="lg:col-span-2 glass-card overflow-hidden">
                    <div className="p-4 border-b border-border">
                        {selectedInfo ? (
                            <div className="flex items-center justify-between flex-wrap gap-3">
                                <div>
                                    <h2 className="font-semibold flex items-center gap-2">
                                        <Users className="w-5 h-5 text-green-400" />
                                        {selectedInfo.grado.grado_nombre} - Sección {selectedInfo.seccion.codigo}
                                    </h2>
                                    <p className="text-xs text-muted mt-1">
                                        {selectedInfo.nivel.nivel_nombre} • {selectedInfo.seccion.ano_escolar} •
                                        {selectedInfo.seccion.total_estudiantes}/{selectedInfo.seccion.capacidad} estudiantes
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={handleVerHorario}
                                        className="btn-secondary text-xs flex items-center gap-1"
                                    >
                                        <Calendar className="w-4 h-4" /> Horario
                                    </button>
                                    <button
                                        onClick={exportCSV}
                                        className="btn-secondary text-xs flex items-center gap-1"
                                        disabled={filteredStudents.length === 0}
                                    >
                                        <Download className="w-4 h-4" /> Excel
                                    </button>
                                    <button
                                        onClick={exportPDF}
                                        className="btn-secondary text-xs flex items-center gap-1"
                                        disabled={filteredStudents.length === 0}
                                    >
                                        <FileText className="w-4 h-4" /> PDF
                                    </button>
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                                        <input
                                            type="text"
                                            placeholder="Buscar..."
                                            value={search}
                                            onChange={e => setSearch(e.target.value)}
                                            className="input-field input-with-icon py-1.5 text-sm w-40"
                                        />
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <h2 className="font-semibold text-muted">
                                Selecciona una sección para ver sus estudiantes
                            </h2>
                        )}
                    </div>

                    <div className="max-h-[520px] overflow-y-auto">
                        {!selectedSeccion ? (
                            <div className="p-12 text-center text-muted">
                                <Users className="w-16 h-16 mx-auto mb-4 opacity-30" />
                                <p>Selecciona una sección del árbol</p>
                                <p className="text-xs mt-1">para ver la lista de estudiantes</p>
                            </div>
                        ) : filteredStudents.length === 0 ? (
                            <div className="p-12 text-center text-muted">
                                <User className="w-16 h-16 mx-auto mb-4 opacity-30" />
                                <p>No hay estudiantes en esta sección</p>
                            </div>
                        ) : (
                            <table className="w-full">
                                <thead className="sticky top-0 bg-background/90 backdrop-blur-sm">
                                    <tr className="border-b border-border">
                                        <th className="text-left p-3 text-sm font-semibold">#</th>
                                        <th className="text-left p-3 text-sm font-semibold">Estudiante</th>
                                        <th className="text-left p-3 text-sm font-semibold">Documento</th>
                                        <th className="text-left p-3 text-sm font-semibold">Contacto</th>
                                        <th className="text-left p-3 text-sm font-semibold">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredStudents.map((est, index) => (
                                        <tr key={est.id_estudiante} className="border-b border-border/50 hover:bg-primary/5">
                                            <td className="p-3 text-sm text-muted">{index + 1}</td>
                                            <td className="p-3">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                                                        <span className="text-xs font-bold">
                                                            {est.nombres.charAt(0)}{est.apellidos.charAt(0)}
                                                        </span>
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-sm">{est.apellidos}, {est.nombres}</p>
                                                        <p className="text-xs text-muted">{est.codigo_estudiante}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-3 text-sm">{est.numero_documento}</td>
                                            <td className="p-3 text-xs">
                                                {est.email && <p>{est.email}</p>}
                                                {est.telefono && <p>{est.telefono}</p>}
                                                {!est.email && !est.telefono && <span className="text-muted">-</span>}
                                            </td>
                                            <td className="p-3">
                                                <button
                                                    onClick={() => handleVerEstudiante(est)}
                                                    className="px-2 py-1 text-xs bg-accent/20 text-accent rounded hover:bg-accent/30 flex items-center gap-1"
                                                >
                                                    <Eye className="w-3 h-3" /> Ver
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>

                    {selectedSeccion && filteredStudents.length > 0 && (
                        <div className="p-3 border-t border-border text-sm text-muted">
                            Mostrando {filteredStudents.length} estudiantes
                        </div>
                    )}
                </div>
            </div>

            {/* Modal Horario Visual */}
            {showHorarioModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
                    <div className="glass-card w-full max-w-5xl animate-fadeIn relative flex flex-col max-h-[90vh]">
                        <div className="p-4 border-b border-border flex items-center justify-between">
                            <h2 className="font-semibold flex items-center gap-2">
                                <Calendar className="w-5 h-5 text-primary" />
                                Horario - {selectedInfo?.grado.grado_nombre} Sección {selectedInfo?.seccion.codigo}
                            </h2>
                            <button onClick={() => setShowHorarioModal(false)} className="text-muted hover:text-foreground">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="p-4 overflow-auto">
                            {loadingModal ? (
                                <div className="flex justify-center p-8">
                                    <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                                </div>
                            ) : horarioData.length === 0 ? (
                                <p className="text-center text-muted py-8">No hay horario asignado para esta sección</p>
                            ) : (
                                <div className="min-w-[700px]">
                                    {/* Header - Días */}
                                    <div className="grid grid-cols-6 gap-1 mb-2">
                                        <div className="p-2 text-center text-xs font-bold text-muted">HORA</div>
                                        {['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'].map(dia => (
                                            <div key={dia} className="p-2 text-center text-xs font-bold bg-primary/20 rounded-lg text-primary">
                                                {dia.toUpperCase()}
                                            </div>
                                        ))}
                                    </div>
                                    {/* Grid de Horario */}
                                    {(() => {
                                        // Extraer horas únicas
                                        const horasUnicas = Array.from(new Set(horarioData.map(h => h.hora_inicio))).sort();
                                        const colores = [
                                            'bg-blue-500/20 border-blue-500/40 text-blue-300',
                                            'bg-green-500/20 border-green-500/40 text-green-300',
                                            'bg-purple-500/20 border-purple-500/40 text-purple-300',
                                            'bg-orange-500/20 border-orange-500/40 text-orange-300',
                                            'bg-pink-500/20 border-pink-500/40 text-pink-300',
                                            'bg-cyan-500/20 border-cyan-500/40 text-cyan-300',
                                            'bg-yellow-500/20 border-yellow-500/40 text-yellow-300',
                                            'bg-red-500/20 border-red-500/40 text-red-300',
                                        ];
                                        const cursoColorMap: Record<string, string> = {};
                                        let colorIndex = 0;
                                        horarioData.forEach(h => {
                                            if (!cursoColorMap[h.curso]) {
                                                cursoColorMap[h.curso] = colores[colorIndex % colores.length];
                                                colorIndex++;
                                            }
                                        });

                                        return horasUnicas.map((hora, index) => {
                                            const horaData = horarioData.find(h => h.hora_inicio === hora);
                                            const horaFin = horaData?.hora_fin || '';

                                            return (
                                                <div key={index} className="grid grid-cols-6 gap-1 mb-1">
                                                    {/* Columna de hora */}
                                                    <div className="p-2 text-center text-xs bg-secondary-light rounded-lg">
                                                        <span className="font-bold">{hora}</span>
                                                        <span className="text-muted block">{horaFin}</span>
                                                    </div>
                                                    {/* Columnas de días */}
                                                    {['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'].map(dia => {
                                                        const clase = horarioData.find(
                                                            h => h.dia === dia && h.hora_inicio === hora
                                                        );
                                                        if (clase) {
                                                            return (
                                                                <div
                                                                    key={dia}
                                                                    className={`p-2 rounded-lg border ${cursoColorMap[clase.curso]} transition-transform hover:scale-105`}
                                                                >
                                                                    <p className="font-bold text-xs truncate">{clase.curso}</p>
                                                                    {clase.docente && <p className="text-[10px] opacity-70 truncate">👨‍🏫 {clase.docente}</p>}
                                                                    {clase.ambiente && <p className="text-[10px] opacity-70 truncate">📍 {clase.ambiente}</p>}
                                                                </div>
                                                            );
                                                        }
                                                        return (
                                                            <div
                                                                key={dia}
                                                                className="p-2 rounded-lg bg-secondary/50 border border-border/30 flex items-center justify-center"
                                                            >
                                                                <span className="text-xs text-muted/50">—</span>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            );
                                        });
                                    })()}
                                    {/* Leyenda de colores */}
                                    <div className="mt-4 pt-4 border-t border-border">
                                        <p className="text-xs text-muted mb-2">📚 Cursos:</p>
                                        <div className="flex flex-wrap gap-2">
                                            {Array.from(new Set(horarioData.map(h => h.curso))).map((curso, i) => {
                                                const colores = [
                                                    'bg-blue-500/20 text-blue-300',
                                                    'bg-green-500/20 text-green-300',
                                                    'bg-purple-500/20 text-purple-300',
                                                    'bg-orange-500/20 text-orange-300',
                                                    'bg-pink-500/20 text-pink-300',
                                                    'bg-cyan-500/20 text-cyan-300',
                                                    'bg-yellow-500/20 text-yellow-300',
                                                    'bg-red-500/20 text-red-300',
                                                ];
                                                return (
                                                    <span key={curso} className={`px-2 py-1 rounded text-xs ${colores[i % colores.length]}`}>
                                                        {curso}
                                                    </span>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Detalle Estudiante */}
            {showEstudianteModal && selectedEstudiante && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
                    <div className="glass-card w-full max-w-2xl animate-fadeIn relative flex flex-col max-h-[90vh] overflow-y-auto">
                        <div className="p-4 border-b border-border flex items-center justify-between">
                            <div>
                                <h2 className="font-semibold">{selectedEstudiante.apellidos}, {selectedEstudiante.nombres}</h2>
                                <p className="text-xs text-muted">{selectedEstudiante.codigo_estudiante}</p>
                            </div>
                            <button onClick={() => setShowEstudianteModal(false)} className="text-muted hover:text-foreground">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="p-4">
                            {loadingModal ? (
                                <div className="flex justify-center p-8">
                                    <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                                </div>
                            ) : (
                                <div className="grid grid-cols-2 gap-4">
                                    {/* Asistencia */}
                                    <div className="glass-card p-4">
                                        <h3 className="font-semibold mb-3 flex items-center gap-2">
                                            <Clock className="w-4 h-4 text-accent" /> Asistencia
                                        </h3>
                                        <div className="grid grid-cols-3 gap-2 text-center">
                                            <div className="p-2 rounded-lg bg-green-500/10">
                                                <CheckCircle className="w-5 h-5 text-green-400 mx-auto mb-1" />
                                                <p className="text-lg font-bold text-green-400">{estudianteDetalle?.asistencia.presentes || 0}</p>
                                                <p className="text-xs text-muted">Presentes</p>
                                            </div>
                                            <div className="p-2 rounded-lg bg-yellow-500/10">
                                                <AlertCircle className="w-5 h-5 text-yellow-400 mx-auto mb-1" />
                                                <p className="text-lg font-bold text-yellow-400">{estudianteDetalle?.asistencia.tardanzas || 0}</p>
                                                <p className="text-xs text-muted">Tardanzas</p>
                                            </div>
                                            <div className="p-2 rounded-lg bg-red-500/10">
                                                <XCircle className="w-5 h-5 text-red-400 mx-auto mb-1" />
                                                <p className="text-lg font-bold text-red-400">{estudianteDetalle?.asistencia.faltas || 0}</p>
                                                <p className="text-xs text-muted">Faltas</p>
                                            </div>
                                        </div>
                                    </div>
                                    {/* Notas */}
                                    <div className="glass-card p-4">
                                        <h3 className="font-semibold mb-3 flex items-center gap-2">
                                            <BookOpen className="w-4 h-4 text-primary" /> Últimas Notas
                                        </h3>
                                        {estudianteDetalle?.notas.length === 0 ? (
                                            <p className="text-sm text-muted text-center py-4">Sin notas registradas</p>
                                        ) : (
                                            <div className="space-y-2 max-h-32 overflow-auto">
                                                {estudianteDetalle?.notas.slice(0, 5).map((n, i) => (
                                                    <div key={i} className="flex items-center justify-between p-2 bg-secondary/20 rounded border border-border/50">
                                                        <div className="flex flex-col">
                                                            <span className="text-sm font-medium">{n.nombre_evaluacion}</span>
                                                            <span className="text-xs text-muted">{n.periodo_nombre}</span>
                                                        </div>
                                                        <span className={`px-2 py-0.5 rounded text-sm font-bold ${n.valor >= 11 ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                                                            }`}>
                                                            {n.valor}
                                                        </span>
                                                    </div>
                                                ))}    </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

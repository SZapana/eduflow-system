'use client';

import { useState, useEffect } from 'react';
import {
    ChevronRight, ChevronDown, Users, GraduationCap, BookOpen,
    Layers, Eye, Plus, Search, RefreshCw, User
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
                // Auto-expand first level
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

    // Get selected section's students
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

    // Filter students by search
    const filteredStudents = selectedStudents.filter(e =>
        `${e.nombres} ${e.apellidos}`.toLowerCase().includes(search.toLowerCase()) ||
        e.codigo_estudiante.toLowerCase().includes(search.toLowerCase()) ||
        e.numero_documento.includes(search)
    );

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
                                {/* Nivel */}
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

                                {/* Grados */}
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

                                                {/* Secciones */}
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
                            <div className="flex items-center justify-between">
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
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                                    <input
                                        type="text"
                                        placeholder="Buscar..."
                                        value={search}
                                        onChange={e => setSearch(e.target.value)}
                                        className="input-field pl-9 py-1.5 text-sm w-48"
                                    />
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
                                        <th className="text-left p-3 text-sm font-semibold">F. Matrícula</th>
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
                                            <td className="p-3 text-sm text-muted">{est.fecha_matricula}</td>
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
        </div>
    );
}

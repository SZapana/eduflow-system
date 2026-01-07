'use client';

import { useState, useEffect } from 'react';
import {
    Plus, Search, Edit, Trash2, Eye, BookOpen, X, Save,
    Users, Calendar, GraduationCap, Filter, RefreshCw, CheckCircle, XCircle
} from 'lucide-react';

interface Matricula {
    id_matricula: string;
    id_estudiante: string;
    id_seccion: string;
    fecha_matricula: string;
    estado: string;
    codigo_estudiante: string;
    es_internacional: number;
    nombres: string;
    apellidos: string;
    numero_documento: string;
    seccion_codigo: string;
    grado_nombre: string;
    nivel_nombre: string;
    ano_escolar_nombre: string;
}

interface Seccion {
    id_seccion: string;
    codigo: string;
    capacidad: number;
    estado: string;
    grado_nombre: string;
    nivel_nombre: string;
    ano_escolar_nombre: string;
    id_ano_escolar: string;
    matriculados: number;
}

interface Estudiante {
    id_estudiante: string;
    codigo_estudiante: string;
    nombres: string;
    apellidos: string;
    numero_documento: string;
    estado: string;
}

export default function MatriculasPage() {
    const [matriculas, setMatriculas] = useState<Matricula[]>([]);
    const [secciones, setSecciones] = useState<Seccion[]>([]);
    const [estudiantes, setEstudiantes] = useState<Estudiante[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filterSeccion, setFilterSeccion] = useState('');
    const [filterEstado, setFilterEstado] = useState('');

    // Modal state
    const [showModal, setShowModal] = useState(false);
    const [showViewModal, setShowViewModal] = useState(false);
    const [selectedMatricula, setSelectedMatricula] = useState<Matricula | null>(null);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    // Form state
    const [formData, setFormData] = useState({
        id_estudiante: '',
        id_seccion: '',
        fecha_matricula: new Date().toISOString().split('T')[0],
    });

    useEffect(() => {
        fetchAll();
    }, []);

    async function fetchAll() {
        setLoading(true);
        await Promise.all([fetchMatriculas(), fetchSecciones(), fetchEstudiantes()]);
        setLoading(false);
    }

    async function fetchMatriculas() {
        try {
            const res = await fetch('/api/matriculas');
            if (res.ok) setMatriculas(await res.json());
        } catch (error) {
            console.error('Error fetching matriculas:', error);
        }
    }

    async function fetchSecciones() {
        try {
            const res = await fetch('/api/secciones');
            if (res.ok) setSecciones(await res.json());
        } catch (error) {
            console.error('Error fetching secciones:', error);
        }
    }

    async function fetchEstudiantes() {
        try {
            const res = await fetch('/api/estudiantes');
            if (res.ok) setEstudiantes(await res.json());
        } catch (error) {
            console.error('Error fetching estudiantes:', error);
        }
    }

    const filteredMatriculas = matriculas.filter(m => {
        const matchSearch =
            `${m.nombres} ${m.apellidos}`.toLowerCase().includes(search.toLowerCase()) ||
            m.codigo_estudiante.toLowerCase().includes(search.toLowerCase()) ||
            m.numero_documento.includes(search);
        const matchSeccion = !filterSeccion || m.id_seccion === filterSeccion;
        const matchEstado = !filterEstado || m.estado === filterEstado;
        return matchSearch && matchSeccion && matchEstado;
    });

    // Students without active matricula
    const estudiantesSinMatricula = estudiantes.filter(e =>
        !matriculas.some(m => m.id_estudiante === e.id_estudiante && m.estado === 'ACTIVA')
    );

    const handleOpenCreate = () => {
        setFormData({
            id_estudiante: '',
            id_seccion: '',
            fecha_matricula: new Date().toISOString().split('T')[0],
        });
        setError('');
        setShowModal(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSaving(true);

        try {
            const res = await fetch('/api/matriculas', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (!res.ok) {
                const data = await res.json();
                setError(data.error || 'Error al crear matrícula');
                return;
            }

            await fetchAll();
            setShowModal(false);
        } catch {
            setError('Error de conexión');
        } finally {
            setSaving(false);
        }
    };

    const handleChangeEstado = async (id: string, nuevoEstado: string) => {
        if (!confirm(`¿Cambiar estado de la matrícula a ${nuevoEstado}?`)) return;

        try {
            const res = await fetch(`/api/matriculas/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ estado: nuevoEstado }),
            });

            if (res.ok) {
                await fetchAll();
            }
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('¿Eliminar esta matrícula?')) return;

        try {
            const res = await fetch(`/api/matriculas/${id}`, { method: 'DELETE' });
            if (res.ok) await fetchAll();
        } catch (error) {
            console.error('Error:', error);
        }
    };

    // Stats
    const stats = {
        total: matriculas.length,
        activas: matriculas.filter(m => m.estado === 'ACTIVA').length,
        retiradas: matriculas.filter(m => m.estado === 'RETIRADO').length,
        pendientes: estudiantesSinMatricula.length,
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
                        <BookOpen className="w-8 h-8 text-primary" />
                        Gestión de Matrículas
                    </h1>
                    <p className="text-muted mt-1">Administra las matrículas de estudiantes por sección</p>
                </div>
                <button onClick={handleOpenCreate} className="btn-primary flex items-center gap-2">
                    <Plus className="w-5 h-5" /> Nueva Matrícula
                </button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="glass-card p-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                            <BookOpen className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold">{stats.total}</p>
                            <p className="text-xs text-muted">Total Matrículas</p>
                        </div>
                    </div>
                </div>
                <div className="glass-card p-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                            <CheckCircle className="w-5 h-5 text-green-400" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-green-400">{stats.activas}</p>
                            <p className="text-xs text-muted">Activas</p>
                        </div>
                    </div>
                </div>
                <div className="glass-card p-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-red-500/20 flex items-center justify-center">
                            <XCircle className="w-5 h-5 text-red-400" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-red-400">{stats.retiradas}</p>
                            <p className="text-xs text-muted">Retiradas</p>
                        </div>
                    </div>
                </div>
                <div className="glass-card p-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                            <Users className="w-5 h-5 text-yellow-400" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-yellow-400">{stats.pendientes}</p>
                            <p className="text-xs text-muted">Sin Matrícula</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="glass-card p-4">
                <div className="flex flex-wrap gap-4">
                    <div className="flex-1 min-w-[200px]">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" />
                            <input
                                type="text"
                                placeholder="Buscar por nombre, código o documento..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                className="input-field pl-10 w-full"
                            />
                        </div>
                    </div>
                    <select value={filterSeccion} onChange={e => setFilterSeccion(e.target.value)} className="input-field">
                        <option value="">Todas las secciones</option>
                        {secciones.map(s => (
                            <option key={s.id_seccion} value={s.id_seccion}>
                                {s.grado_nombre} - {s.codigo} ({s.matriculados}/{s.capacidad})
                            </option>
                        ))}
                    </select>
                    <select value={filterEstado} onChange={e => setFilterEstado(e.target.value)} className="input-field">
                        <option value="">Todos los estados</option>
                        <option value="ACTIVA">Activa</option>
                        <option value="RETIRADO">Retirado</option>
                        <option value="TRASLADADO">Trasladado</option>
                    </select>
                    <button onClick={fetchAll} className="p-2 hover:bg-primary/10 rounded-lg" title="Actualizar">
                        <RefreshCw className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* Table */}
            <div className="glass-card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-border">
                                <th className="text-left p-4 text-sm font-semibold">Estudiante</th>
                                <th className="text-left p-4 text-sm font-semibold">Documento</th>
                                <th className="text-left p-4 text-sm font-semibold">Sección</th>
                                <th className="text-left p-4 text-sm font-semibold">Año Escolar</th>
                                <th className="text-left p-4 text-sm font-semibold">Fecha</th>
                                <th className="text-left p-4 text-sm font-semibold">Estado</th>
                                <th className="text-left p-4 text-sm font-semibold">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredMatriculas.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="p-8 text-center text-muted">
                                        <BookOpen className="w-12 h-12 mx-auto mb-2 opacity-50" />
                                        <p>No se encontraron matrículas</p>
                                    </td>
                                </tr>
                            ) : (
                                filteredMatriculas.map(m => (
                                    <tr key={m.id_matricula} className="border-b border-border/50 hover:bg-primary/5">
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                                                    <span className="text-sm font-bold">
                                                        {m.nombres.charAt(0)}{m.apellidos.charAt(0)}
                                                    </span>
                                                </div>
                                                <div>
                                                    <p className="font-medium">{m.apellidos}, {m.nombres}</p>
                                                    <p className="text-xs text-muted">{m.codigo_estudiante}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4 text-sm">{m.numero_documento}</td>
                                        <td className="p-4">
                                            <p className="font-medium">{m.grado_nombre} - {m.seccion_codigo}</p>
                                            <p className="text-xs text-muted">{m.nivel_nombre}</p>
                                        </td>
                                        <td className="p-4 text-sm">{m.ano_escolar_nombre}</td>
                                        <td className="p-4 text-sm">{m.fecha_matricula}</td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 text-xs rounded-full ${m.estado === 'ACTIVA' ? 'bg-green-500/20 text-green-400' :
                                                    m.estado === 'RETIRADO' ? 'bg-red-500/20 text-red-400' :
                                                        'bg-yellow-500/20 text-yellow-400'
                                                }`}>
                                                {m.estado}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-1">
                                                {m.estado === 'ACTIVA' && (
                                                    <button
                                                        onClick={() => handleChangeEstado(m.id_matricula, 'RETIRADO')}
                                                        className="p-2 hover:bg-red-500/10 rounded-lg"
                                                        title="Retirar"
                                                    >
                                                        <XCircle className="w-4 h-4 text-red-400" />
                                                    </button>
                                                )}
                                                {m.estado === 'RETIRADO' && (
                                                    <button
                                                        onClick={() => handleChangeEstado(m.id_matricula, 'ACTIVA')}
                                                        className="p-2 hover:bg-green-500/10 rounded-lg"
                                                        title="Reactivar"
                                                    >
                                                        <CheckCircle className="w-4 h-4 text-green-400" />
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => handleDelete(m.id_matricula)}
                                                    className="p-2 hover:bg-red-500/10 rounded-lg"
                                                    title="Eliminar"
                                                >
                                                    <Trash2 className="w-4 h-4 text-red-400" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="p-4 border-t border-border">
                    <p className="text-sm text-muted">
                        Mostrando {filteredMatriculas.length} de {matriculas.length} matrículas
                    </p>
                </div>
            </div>

            {/* Create Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
                    <div className="glass-card w-full max-w-lg animate-fadeIn">
                        <div className="p-6 border-b border-border flex items-center justify-between">
                            <h2 className="text-xl font-bold">Nueva Matrícula</h2>
                            <button onClick={() => setShowModal(false)} className="p-2 hover:bg-primary/10 rounded-lg">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            {error && (
                                <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
                                    {error}
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-medium mb-2">Estudiante *</label>
                                <select
                                    value={formData.id_estudiante}
                                    onChange={e => setFormData({ ...formData, id_estudiante: e.target.value })}
                                    className="input-field w-full"
                                    required
                                >
                                    <option value="">Seleccionar estudiante...</option>
                                    {estudiantesSinMatricula.map(e => (
                                        <option key={e.id_estudiante} value={e.id_estudiante}>
                                            {e.apellidos}, {e.nombres} ({e.codigo_estudiante})
                                        </option>
                                    ))}
                                </select>
                                <p className="text-xs text-muted mt-1">
                                    {estudiantesSinMatricula.length} estudiantes sin matrícula activa
                                </p>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">Sección *</label>
                                <select
                                    value={formData.id_seccion}
                                    onChange={e => setFormData({ ...formData, id_seccion: e.target.value })}
                                    className="input-field w-full"
                                    required
                                >
                                    <option value="">Seleccionar sección...</option>
                                    {secciones.filter(s => s.matriculados < s.capacidad).map(s => (
                                        <option key={s.id_seccion} value={s.id_seccion}>
                                            {s.grado_nombre} - {s.codigo} ({s.matriculados}/{s.capacidad}) - {s.ano_escolar_nombre}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">Fecha de Matrícula</label>
                                <input
                                    type="date"
                                    value={formData.fecha_matricula}
                                    onChange={e => setFormData({ ...formData, fecha_matricula: e.target.value })}
                                    className="input-field w-full"
                                />
                            </div>

                            <div className="flex justify-end gap-3 pt-4">
                                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">
                                    Cancelar
                                </button>
                                <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
                                    {saving ? (
                                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    ) : (
                                        <Save className="w-4 h-4" />
                                    )}
                                    Matricular
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

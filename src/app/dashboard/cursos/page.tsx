'use client';

import { useState, useEffect } from 'react';
import {
    Plus, Search, Edit, Trash2, Eye, BookOpen, X, Save,
    Clock, Layers, GraduationCap, Tag, Check
} from 'lucide-react';

interface Curso {
    id_curso: string;
    id_area: string;
    nombre: string;
    horas_semanales: number;
    area_nombre?: string;
}

interface Area {
    id_area: string;
    nombre: string;
    cursos_count?: number;
}

interface Grado {
    id_grado: string;
    id_nivel: string;
    nombre: string;
    nivel_nombre?: string;
}

interface CursoGrado {
    id_curso_grado: string;
    id_curso: string;
    id_grado: string;
    grado_nombre: string;
    nivel_nombre: string;
}

const defaultFormData = {
    nombre: '',
    id_area: '',
    horas_semanales: 2,
};

export default function CursosPage() {
    const [cursos, setCursos] = useState<Curso[]>([]);
    const [areas, setAreas] = useState<Area[]>([]);
    const [grados, setGrados] = useState<Grado[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filterArea, setFilterArea] = useState('');

    // Modals
    const [showModal, setShowModal] = useState(false);
    const [showViewModal, setShowViewModal] = useState(false);
    const [showAreaModal, setShowAreaModal] = useState(false);
    const [showAssignModal, setShowAssignModal] = useState(false);
    const [selectedCurso, setSelectedCurso] = useState<Curso | null>(null);
    const [cursoGrados, setCursoGrados] = useState<CursoGrado[]>([]);

    // Form state
    const [formData, setFormData] = useState(defaultFormData);
    const [areaFormData, setAreaFormData] = useState({ nombre: '' });
    const [selectedGrados, setSelectedGrados] = useState<string[]>([]);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [isEditing, setIsEditing] = useState(false);

    useEffect(() => {
        fetchCursos();
        fetchAreas();
        fetchGrados();
    }, []);

    async function fetchCursos() {
        try {
            const res = await fetch('/api/cursos');
            if (res.ok) {
                const data = await res.json();
                setCursos(data);
            }
        } catch (error) {
            console.error('Error fetching cursos:', error);
        } finally {
            setLoading(false);
        }
    }

    async function fetchAreas() {
        try {
            const res = await fetch('/api/areas');
            if (res.ok) {
                const data = await res.json();
                setAreas(data);
            }
        } catch (error) {
            console.error('Error fetching areas:', error);
        }
    }

    async function fetchGrados() {
        try {
            const res = await fetch('/api/grados');
            if (res.ok) {
                const data = await res.json();
                setGrados(data);
            }
        } catch (error) {
            console.error('Error fetching grados:', error);
        }
    }

    async function fetchCursoGrados(cursoId: string) {
        try {
            const res = await fetch(`/api/cursos/${cursoId}/grados`);
            if (res.ok) {
                const data = await res.json();
                setCursoGrados(data);
                setSelectedGrados(data.map((g: CursoGrado) => g.id_grado));
            }
        } catch (error) {
            console.error('Error fetching curso grados:', error);
        }
    }

    const filteredCursos = cursos.filter(c => {
        const matchSearch = c.nombre.toLowerCase().includes(search.toLowerCase());
        const matchArea = !filterArea || c.id_area === filterArea;
        return matchSearch && matchArea;
    });

    const handleOpenCreate = () => {
        setFormData(defaultFormData);
        setIsEditing(false);
        setError('');
        setShowModal(true);
    };

    const handleOpenEdit = (curso: Curso) => {
        setFormData({
            nombre: curso.nombre,
            id_area: curso.id_area,
            horas_semanales: curso.horas_semanales,
        });
        setSelectedCurso(curso);
        setIsEditing(true);
        setError('');
        setShowModal(true);
    };

    const handleOpenView = async (curso: Curso) => {
        setSelectedCurso(curso);
        await fetchCursoGrados(curso.id_curso);
        setShowViewModal(true);
    };

    const handleOpenAssign = async (curso: Curso) => {
        setSelectedCurso(curso);
        await fetchCursoGrados(curso.id_curso);
        setShowAssignModal(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSaving(true);

        try {
            const url = isEditing
                ? `/api/cursos/${selectedCurso?.id_curso}`
                : '/api/cursos';

            const res = await fetch(url, {
                method: isEditing ? 'PUT' : 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (!res.ok) {
                const data = await res.json();
                setError(data.error || 'Error al guardar');
                return;
            }

            await fetchCursos();
            setShowModal(false);
        } catch {
            setError('Error de conexión');
        } finally {
            setSaving(false);
        }
    };

    const handleSubmitArea = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSaving(true);

        try {
            const res = await fetch('/api/areas', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(areaFormData),
            });

            if (!res.ok) {
                const data = await res.json();
                setError(data.error || 'Error al guardar');
                return;
            }

            await fetchAreas();
            setShowAreaModal(false);
            setAreaFormData({ nombre: '' });
        } catch {
            setError('Error de conexión');
        } finally {
            setSaving(false);
        }
    };

    const handleSaveGrados = async () => {
        if (!selectedCurso) return;
        setSaving(true);

        try {
            const res = await fetch(`/api/cursos/${selectedCurso.id_curso}/grados`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ grados: selectedGrados }),
            });

            if (res.ok) {
                setShowAssignModal(false);
                await fetchCursoGrados(selectedCurso.id_curso);
            }
        } catch (error) {
            console.error('Error saving grados:', error);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('¿Está seguro de eliminar este curso? Se eliminarán también sus asignaciones a grados.')) return;

        try {
            const res = await fetch(`/api/cursos/${id}`, {
                method: 'DELETE',
            });

            if (res.ok) {
                await fetchCursos();
            } else {
                const data = await res.json();
                alert(data.error || 'Error al eliminar');
            }
        } catch {
            alert('Error de conexión');
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: name === 'horas_semanales' ? parseInt(value) || 0 : value
        }));
    };

    const toggleGrado = (gradoId: string) => {
        setSelectedGrados(prev =>
            prev.includes(gradoId)
                ? prev.filter(id => id !== gradoId)
                : [...prev, gradoId]
        );
    };

    const stats = {
        total: cursos.length,
        areas: areas.length,
        horasTotal: cursos.reduce((sum, c) => sum + c.horas_semanales, 0),
    };

    // Group grados by nivel
    const gradosByNivel = grados.reduce((acc, grado) => {
        const nivel = grado.nivel_nombre || 'Sin nivel';
        if (!acc[nivel]) acc[nivel] = [];
        acc[nivel].push(grado);
        return acc;
    }, {} as Record<string, Grado[]>);

    return (
        <div className="space-y-6 animate-fadeIn">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold mb-1 flex items-center gap-2">
                        <BookOpen className="w-7 h-7 text-primary" />
                        Gestión de Cursos
                    </h1>
                    <p className="text-muted">Plan de estudios y áreas curriculares</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => setShowAreaModal(true)}
                        className="px-4 py-2 border border-border rounded-lg hover:bg-primary/10 transition-colors flex items-center gap-2"
                    >
                        <Layers className="w-4 h-4" />
                        Nueva Área
                    </button>
                    <button
                        onClick={handleOpenCreate}
                        className="btn-primary flex items-center gap-2"
                    >
                        <Plus className="w-4 h-4" />
                        Nuevo Curso
                    </button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="glass-card p-4 flex items-center justify-between">
                    <div>
                        <p className="text-muted text-sm">Total Cursos</p>
                        <p className="text-2xl font-bold">{stats.total}</p>
                    </div>
                    <BookOpen className="w-8 h-8 text-primary/50" />
                </div>
                <div className="glass-card p-4 flex items-center justify-between">
                    <div>
                        <p className="text-muted text-sm">Áreas Curriculares</p>
                        <p className="text-2xl font-bold text-accent">{stats.areas}</p>
                    </div>
                    <Layers className="w-8 h-8 text-accent/50" />
                </div>
                <div className="glass-card p-4 flex items-center justify-between">
                    <div>
                        <p className="text-muted text-sm">Horas Semanales Total</p>
                        <p className="text-2xl font-bold text-amber-400">{stats.horasTotal}</p>
                    </div>
                    <Clock className="w-8 h-8 text-amber-400/50" />
                </div>
            </div>

            {/* Search & Filters */}
            <div className="glass-card p-4">
                <div className="flex flex-col sm:flex-row gap-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                        <input
                            type="search"
                            placeholder="Buscar cursos..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="input-field pl-10 w-full"
                        />
                    </div>
                    <select
                        value={filterArea}
                        onChange={(e) => setFilterArea(e.target.value)}
                        className="input-field w-full sm:w-48"
                    >
                        <option value="">Todas las áreas</option>
                        {areas.map(a => (
                            <option key={a.id_area} value={a.id_area}>{a.nombre}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Cursos Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {loading ? (
                    <div className="col-span-full text-center py-12">
                        <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin mx-auto" />
                    </div>
                ) : filteredCursos.length === 0 ? (
                    <div className="col-span-full text-center py-12 text-muted">
                        No se encontraron cursos
                    </div>
                ) : (
                    filteredCursos.map((curso) => (
                        <div key={curso.id_curso} className="glass-card p-5 hover:border-primary/50 transition-all">
                            <div className="flex items-start justify-between mb-4">
                                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                                    <BookOpen className="w-6 h-6 text-primary" />
                                </div>
                                <span className="px-2 py-1 text-xs rounded-full bg-secondary text-muted">
                                    {curso.id_curso}
                                </span>
                            </div>

                            <h3 className="font-bold text-lg mb-2">{curso.nombre}</h3>

                            <div className="space-y-2 mb-4">
                                <div className="flex items-center gap-2 text-sm text-muted">
                                    <Tag className="w-4 h-4" />
                                    <span>{curso.area_nombre || 'Sin área'}</span>
                                </div>
                                <div className="flex items-center gap-2 text-sm text-muted">
                                    <Clock className="w-4 h-4" />
                                    <span>{curso.horas_semanales} horas/semana</span>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 pt-4 border-t border-border">
                                <button
                                    onClick={() => handleOpenView(curso)}
                                    className="flex-1 px-3 py-2 text-sm border border-border rounded-lg hover:bg-primary/10 transition-colors flex items-center justify-center gap-1"
                                >
                                    <Eye className="w-4 h-4" /> Ver
                                </button>
                                <button
                                    onClick={() => handleOpenAssign(curso)}
                                    className="flex-1 px-3 py-2 text-sm border border-border rounded-lg hover:bg-primary/10 transition-colors flex items-center justify-center gap-1"
                                >
                                    <GraduationCap className="w-4 h-4" /> Grados
                                </button>
                                <button
                                    onClick={() => handleOpenEdit(curso)}
                                    className="p-2 hover:bg-primary/10 rounded-lg transition-colors"
                                >
                                    <Edit className="w-4 h-4 text-muted" />
                                </button>
                                <button
                                    onClick={() => handleDelete(curso.id_curso)}
                                    className="p-2 hover:bg-red-500/10 rounded-lg transition-colors"
                                >
                                    <Trash2 className="w-4 h-4 text-red-400" />
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Create/Edit Curso Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
                    <div className="glass-card w-full max-w-md animate-fadeIn">
                        <div className="p-6 border-b border-border flex items-center justify-between">
                            <h2 className="text-xl font-bold">
                                {isEditing ? 'Editar Curso' : 'Nuevo Curso'}
                            </h2>
                            <button
                                onClick={() => setShowModal(false)}
                                className="p-2 hover:bg-primary/10 rounded-lg"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-2">Nombre del Curso *</label>
                                <input
                                    type="text"
                                    name="nombre"
                                    value={formData.nombre}
                                    onChange={handleChange}
                                    className="input-field"
                                    placeholder="Ej: Aritmética, Lectura..."
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">Área Curricular *</label>
                                <select
                                    name="id_area"
                                    value={formData.id_area}
                                    onChange={handleChange}
                                    className="input-field"
                                    required
                                >
                                    <option value="">Seleccionar área...</option>
                                    {areas.map(a => (
                                        <option key={a.id_area} value={a.id_area}>{a.nombre}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">Horas Semanales *</label>
                                <input
                                    type="number"
                                    name="horas_semanales"
                                    value={formData.horas_semanales}
                                    onChange={handleChange}
                                    className="input-field"
                                    min={1}
                                    max={20}
                                    required
                                />
                            </div>

                            {error && (
                                <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
                                    {error}
                                </div>
                            )}

                            <div className="flex justify-end gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="px-4 py-2 border border-border rounded-lg hover:bg-primary/10 transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="btn-primary flex items-center gap-2"
                                >
                                    {saving ? (
                                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    ) : (
                                        <Save className="w-4 h-4" />
                                    )}
                                    {isEditing ? 'Actualizar' : 'Guardar'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Create Area Modal */}
            {showAreaModal && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
                    <div className="glass-card w-full max-w-md animate-fadeIn">
                        <div className="p-6 border-b border-border flex items-center justify-between">
                            <h2 className="text-xl font-bold">Nueva Área Curricular</h2>
                            <button
                                onClick={() => setShowAreaModal(false)}
                                className="p-2 hover:bg-primary/10 rounded-lg"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmitArea} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-2">Nombre del Área *</label>
                                <input
                                    type="text"
                                    value={areaFormData.nombre}
                                    onChange={(e) => setAreaFormData({ nombre: e.target.value })}
                                    className="input-field"
                                    placeholder="Ej: Ciencias Sociales, Tecnología..."
                                    required
                                />
                            </div>

                            {error && (
                                <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
                                    {error}
                                </div>
                            )}

                            <div className="flex justify-end gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowAreaModal(false)}
                                    className="px-4 py-2 border border-border rounded-lg hover:bg-primary/10 transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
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
                        </form>
                    </div>
                </div>
            )}

            {/* View Curso Modal */}
            {showViewModal && selectedCurso && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
                    <div className="glass-card w-full max-w-lg animate-fadeIn">
                        <div className="p-6 border-b border-border flex items-center justify-between">
                            <h2 className="text-xl font-bold">Detalle del Curso</h2>
                            <button
                                onClick={() => setShowViewModal(false)}
                                className="p-2 hover:bg-primary/10 rounded-lg"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-6 space-y-6">
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                                    <BookOpen className="w-8 h-8 text-white" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold">{selectedCurso.nombre}</h3>
                                    <p className="text-muted">{selectedCurso.area_nombre}</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-4 rounded-lg bg-secondary/50">
                                    <p className="text-xs text-muted mb-1">Código</p>
                                    <p className="font-mono font-medium">{selectedCurso.id_curso}</p>
                                </div>
                                <div className="p-4 rounded-lg bg-secondary/50">
                                    <p className="text-xs text-muted mb-1">Horas Semanales</p>
                                    <p className="font-medium">{selectedCurso.horas_semanales} horas</p>
                                </div>
                            </div>

                            <div>
                                <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
                                    <GraduationCap className="w-4 h-4 text-primary" />
                                    Grados Asignados ({cursoGrados.length})
                                </h4>
                                {cursoGrados.length === 0 ? (
                                    <p className="text-sm text-muted">No hay grados asignados</p>
                                ) : (
                                    <div className="flex flex-wrap gap-2">
                                        {cursoGrados.map(cg => (
                                            <span
                                                key={cg.id_curso_grado}
                                                className="px-3 py-1 text-sm rounded-full bg-primary/20 text-primary"
                                            >
                                                {cg.grado_nombre}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="p-6 border-t border-border flex justify-end gap-3">
                            <button
                                onClick={() => {
                                    setShowViewModal(false);
                                    handleOpenAssign(selectedCurso);
                                }}
                                className="px-4 py-2 border border-border rounded-lg hover:bg-primary/10 transition-colors flex items-center gap-2"
                            >
                                <GraduationCap className="w-4 h-4" />
                                Asignar Grados
                            </button>
                            <button
                                onClick={() => {
                                    setShowViewModal(false);
                                    handleOpenEdit(selectedCurso);
                                }}
                                className="btn-primary flex items-center gap-2"
                            >
                                <Edit className="w-4 h-4" />
                                Editar
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Assign Grados Modal */}
            {showAssignModal && selectedCurso && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
                    <div className="glass-card w-full max-w-lg animate-fadeIn">
                        <div className="p-6 border-b border-border flex items-center justify-between">
                            <div>
                                <h2 className="text-xl font-bold">Asignar Grados</h2>
                                <p className="text-sm text-muted">{selectedCurso.nombre}</p>
                            </div>
                            <button
                                onClick={() => setShowAssignModal(false)}
                                className="p-2 hover:bg-primary/10 rounded-lg"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-6 space-y-4 max-h-96 overflow-y-auto">
                            {Object.entries(gradosByNivel).map(([nivel, gradosNivel]) => (
                                <div key={nivel}>
                                    <h4 className="text-sm font-semibold text-primary mb-2">{nivel}</h4>
                                    <div className="space-y-2">
                                        {gradosNivel.map(grado => (
                                            <label
                                                key={grado.id_grado}
                                                className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${selectedGrados.includes(grado.id_grado)
                                                        ? 'bg-primary/20 border border-primary/50'
                                                        : 'bg-secondary/50 border border-transparent hover:bg-secondary'
                                                    }`}
                                            >
                                                <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${selectedGrados.includes(grado.id_grado)
                                                        ? 'border-primary bg-primary'
                                                        : 'border-muted'
                                                    }`}>
                                                    {selectedGrados.includes(grado.id_grado) && (
                                                        <Check className="w-3 h-3 text-white" />
                                                    )}
                                                </div>
                                                <input
                                                    type="checkbox"
                                                    checked={selectedGrados.includes(grado.id_grado)}
                                                    onChange={() => toggleGrado(grado.id_grado)}
                                                    className="hidden"
                                                />
                                                <span className="font-medium">{grado.nombre}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="p-6 border-t border-border flex justify-between items-center">
                            <p className="text-sm text-muted">
                                {selectedGrados.length} grado(s) seleccionado(s)
                            </p>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => setShowAssignModal(false)}
                                    className="px-4 py-2 border border-border rounded-lg hover:bg-primary/10 transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={handleSaveGrados}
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

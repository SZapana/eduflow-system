'use client';

import { useState, useEffect } from 'react';
import {
    Plus, Search, Edit, Trash2, Eye, BookOpen, X, Save,
    Users, Calendar, GraduationCap, Filter, RefreshCw, CheckCircle, XCircle,
    AlertTriangle, DollarSign, FileText, ArrowRightCircle, Clock, Book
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

// Pagination constants
const ITEMS_PER_PAGE = 20;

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

// Interfaces for Preview
interface SectionPreview {
    seccion: any;
    cursos: any[];
    horario: any[];
    costo: any;
}

export default function MatriculasPage() {
    const [matriculas, setMatriculas] = useState<Matricula[]>([]);
    const [secciones, setSecciones] = useState<Seccion[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filterSeccion, setFilterSeccion] = useState('');
    const [filterEstado, setFilterEstado] = useState('');

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);

    // Modal state
    const [showModal, setShowModal] = useState(false);

    // New Enrollment Flow State
    const [step, setStep] = useState(1); // 1: Search Student, 2: Select Section & Confirm
    const [dniSearch, setDniSearch] = useState('');
    const [searchedStudent, setSearchedStudent] = useState<any>(null);
    const [searchError, setSearchError] = useState('');
    const [searching, setSearching] = useState(false);

    const [selectedSeccionId, setSelectedSeccionId] = useState('');
    const [sectionPreview, setSectionPreview] = useState<SectionPreview | null>(null);
    const [loadingPreview, setLoadingPreview] = useState(false);

    const [saving, setSaving] = useState(false);
    const [verificationWarnings, setVerificationWarnings] = useState<string[]>([]);

    const [formData, setFormData] = useState({
        fecha_matricula: new Date().toISOString().split('T')[0],
        generar_cobro: true
    });

    useEffect(() => {
        fetchAll();
    }, []);

    async function fetchAll() {
        setLoading(true);
        await Promise.all([fetchMatriculas(), fetchSecciones()]);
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

    const handleSearchStudent = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!dniSearch.trim()) return;

        setSearching(true);
        setSearchError('');
        setSearchedStudent(null);
        setVerificationWarnings([]);

        try {
            const res = await fetch(`/api/estudiantes/buscar?dni=${dniSearch}`);
            if (res.ok) {
                const student = await res.json();
                setSearchedStudent(student);

                // Verify student status (debts, etc)
                checkStudentStatus(student.id_estudiante);
            } else {
                setSearchError('Estudiante no encontrado. ¿Deseas registrarlo?');
            }
        } catch (error) {
            setSearchError('Error de conexión al buscar estudiante.');
        } finally {
            setSearching(false);
        }
    };

    const checkStudentStatus = async (id: string) => {
        const warnings = [];
        try {
            // Check Payments
            const resPagos = await fetch(`/api/estudiantes/${id}/pagos`);
            if (resPagos.ok) {
                const dataPagos = await resPagos.json();
                if (dataPagos.alertas?.tiene_deuda_vencida) {
                    warnings.push('Tiene deudas vencidas pendientes.');
                }
            }
        } catch (err) {
            console.error(err);
        }
        setVerificationWarnings(warnings);
    };

    const handleSectionChange = async (id: string) => {
        setSelectedSeccionId(id);
        setSectionPreview(null);

        if (!id) return;

        setLoadingPreview(true);
        try {
            const res = await fetch(`/api/secciones/${id}/preview`);
            if (res.ok) {
                setSectionPreview(await res.json());
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoadingPreview(false);
        }
    };

    const handleSubmit = async () => {
        if (!searchedStudent || !selectedSeccionId) return;

        setSaving(true);
        try {
            const res = await fetch('/api/matriculas', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id_estudiante: searchedStudent.id_estudiante,
                    id_seccion: selectedSeccionId,
                    fecha_matricula: formData.fecha_matricula,
                    generar_cobro: formData.generar_cobro
                }),
            });

            if (!res.ok) {
                const data = await res.json();
                alert(data.error || 'Error al crear matrícula'); // Simple alert for now or use specific error state
                return;
            }

            await fetchAll();
            handleCloseModal();
        } catch (error) {
            alert('Error de conexión');
        } finally {
            setSaving(false);
        }
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setStep(1);
        setDniSearch('');
        setSearchedStudent(null);
        setSelectedSeccionId('');
        setSectionPreview(null);
        setVerificationWarnings([]);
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

    // Derived State
    const filteredMatriculas = matriculas.filter(m => {
        const matchSearch =
            `${m.nombres} ${m.apellidos}`.toLowerCase().includes(search.toLowerCase()) ||
            m.codigo_estudiante.toLowerCase().includes(search.toLowerCase()) ||
            m.numero_documento.includes(search);
        const matchSeccion = !filterSeccion || m.id_seccion === filterSeccion;
        const matchEstado = !filterEstado || m.estado === filterEstado;
        return matchSearch && matchSeccion && matchEstado;
    });

    const totalPages = Math.ceil(filteredMatriculas.length / ITEMS_PER_PAGE);
    const paginatedMatriculas = filteredMatriculas.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE
    );

    // Stats
    const stats = {
        total: matriculas.length,
        activas: matriculas.filter(m => m.estado === 'ACTIVA').length,
        retiradas: matriculas.filter(m => m.estado === 'ANULADA').length,
    };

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
                <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
                    <Plus className="w-5 h-5" /> Nueva Matrícula
                </button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                            <p className="text-xs text-muted">Anuladas</p>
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
                                placeholder="Buscar..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                className="input-field input-with-icon w-full"
                            />
                        </div>
                    </div>
                    <select value={filterSeccion} onChange={e => setFilterSeccion(e.target.value)} className="input-field">
                        <option value="">Todas las secciones</option>
                        {secciones.map(s => (
                            <option key={s.id_seccion} value={s.id_seccion}>
                                {s.grado_nombre} - {s.codigo}
                            </option>
                        ))}
                    </select>
                    <select value={filterEstado} onChange={e => setFilterEstado(e.target.value)} className="input-field">
                        <option value="">Todos los estados</option>
                        <option value="ACTIVA">Activa</option>
                        <option value="ANULADA">Anulada</option>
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
                                paginatedMatriculas.map(m => (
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
                                                m.estado === 'ANULADA' ? 'bg-red-500/20 text-red-400' :
                                                    'bg-yellow-500/20 text-yellow-400'
                                                }`}>
                                                {m.estado}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-1">
                                                <a href={`/dashboard/estudiantes?view=${m.id_estudiante}`} className="p-2 hover:bg-blue-500/10 rounded-lg text-blue-400">
                                                    <Users className="w-4 h-4" />
                                                </a>
                                                {m.estado === 'ACTIVA' ? (
                                                    <button onClick={() => handleChangeEstado(m.id_matricula, 'ANULADA')} className="p-2 hover:bg-red-500/10 rounded-lg text-red-400">
                                                        <XCircle className="w-4 h-4" />
                                                    </button>
                                                ) : (
                                                    <button onClick={() => handleChangeEstado(m.id_matricula, 'ACTIVA')} className="p-2 hover:bg-green-500/10 rounded-lg text-green-400">
                                                        <CheckCircle className="w-4 h-4" />
                                                    </button>
                                                )}
                                                <button onClick={() => handleDelete(m.id_matricula)} className="p-2 hover:bg-red-500/10 rounded-lg text-red-400">
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="p-4 border-t border-border flex items-center justify-between">
                    <p className="text-sm text-muted">
                        Mostrando {paginatedMatriculas.length} de {filteredMatriculas.length} matrículas
                    </p>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                            disabled={currentPage === 1}
                            className="btn-secondary text-sm disabled:opacity-50"
                        >
                            Anterior
                        </button>
                        <span className="flex items-center text-sm">{currentPage} / {totalPages || 1}</span>
                        <button
                            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                            disabled={currentPage === totalPages || totalPages === 0}
                            className="btn-secondary text-sm disabled:opacity-50"
                        >
                            Siguiente
                        </button>
                    </div>
                </div>
            </div>

            {/* RICH ENROLLMENT MODAL */}
            {showModal && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
                    <div className="glass-card w-full max-w-4xl animate-fadeIn max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b border-border flex items-center justify-between bg-black/40 sticky top-0 backdrop-blur-md z-10">
                            <h2 className="text-xl font-bold flex items-center gap-2">
                                <GraduationCap className="w-6 h-6 text-primary" />
                                Nueva Matrícula
                            </h2>
                            <button onClick={handleCloseModal} className="p-2 hover:bg-primary/10 rounded-lg">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
                            {/* LEFT COLUMN: Student Info & Search */}
                            <div className="md:col-span-4 space-y-6">
                                <div className="space-y-4">
                                    <label className="text-sm font-medium">Buscar Estudiante</label>
                                    <form onSubmit={handleSearchStudent} className="flex gap-2">
                                        <input
                                            type="text"
                                            placeholder="Ingrese DNI..."
                                            value={dniSearch}
                                            onChange={e => setDniSearch(e.target.value)}
                                            className="input-field flex-1"
                                            autoFocus
                                        />
                                        <button type="submit" disabled={searching} className="btn-primary">
                                            <Search className="w-4 h-4" />
                                        </button>
                                    </form>
                                    {searchError && (
                                        <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                                            {searchError}
                                            {searchError.includes('no encontrado') && (
                                                <button
                                                    onClick={() => window.location.href = '/dashboard/estudiantes'}
                                                    className="mt-2 text-xs underline hover:text-red-300 block"
                                                >
                                                    Ir a registrar nuevo estudiante
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {searchedStudent && (
                                    <div className="p-4 rounded-xl bg-secondary/30 border border-border space-y-4 animate-slideIn">
                                        <div className="flex items-center gap-3 pb-4 border-b border-border">
                                            <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-lg font-bold text-primary">
                                                {searchedStudent.nombres.charAt(0)}{searchedStudent.apellidos.charAt(0)}
                                            </div>
                                            <div>
                                                <h3 className="font-bold leading-tight">{searchedStudent.nombres} {searchedStudent.apellidos}</h3>
                                                <p className="text-sm text-muted">{searchedStudent.codigo_estudiante}</p>
                                            </div>
                                        </div>
                                        <div className="space-y-2 text-sm">
                                            <p className="flex justify-between">
                                                <span className="text-muted">DNI:</span>
                                                <span>{searchedStudent.numero_documento}</span>
                                            </p>
                                            <p className="flex justify-between">
                                                <span className="text-muted">Edad:</span>
                                                <span>{searchedStudent.edad} años</span>
                                            </p>
                                            <p className="flex justify-between">
                                                <span className="text-muted">Condición:</span>
                                                <span className="px-2 py-0.5 bg-green-500/20 text-green-400 rounded-full text-xs">
                                                    {searchedStudent.estado === 'MATRICULADO' ? 'ALUMNO REGULAR' : searchedStudent.estado}
                                                </span>
                                            </p>
                                        </div>

                                        {verificationWarnings.length > 0 && (
                                            <div className="p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                                                <h4 className="flex items-center gap-2 text-xs font-bold text-yellow-500 mb-1">
                                                    <AlertTriangle className="w-3 h-3" /> Advertencias
                                                </h4>
                                                <ul className="list-disc list-inside text-xs text-yellow-400/80">
                                                    {verificationWarnings.map((w, i) => <li key={i}>{w}</li>)}
                                                </ul>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* RIGHT COLUMN: Section Selection & Preview */}
                            <div className="md:col-span-8 space-y-6">
                                <div className="opacity-50 pointer-events-none" style={{ opacity: searchedStudent ? 1 : 0.5, pointerEvents: searchedStudent ? 'auto' : 'none' }}>
                                    <div className="grid grid-cols-2 gap-4 mb-6">
                                        <div>
                                            <label className="block text-sm font-medium mb-2">Seleccionar Sección</label>
                                            <select
                                                value={selectedSeccionId}
                                                onChange={e => handleSectionChange(e.target.value)}
                                                className="input-field w-full"
                                            >
                                                <option value="">Seleccione...</option>
                                                {secciones.filter(s => s.matriculados < s.capacidad).map(s => (
                                                    <option key={s.id_seccion} value={s.id_seccion}>
                                                        {s.grado_nombre} "{s.codigo}" - {s.nivel_nombre} ({s.matriculados}/{s.capacidad})
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium mb-2">Fecha</label>
                                            <input
                                                type="date"
                                                value={formData.fecha_matricula}
                                                onChange={e => setFormData({ ...formData, fecha_matricula: e.target.value })}
                                                className="input-field w-full"
                                            />
                                        </div>
                                    </div>

                                    {loadingPreview && (
                                        <div className="flex justify-center p-8">
                                            <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                                        </div>
                                    )}

                                    {sectionPreview && (
                                        <div className="space-y-4 animate-fadeIn">
                                            {/* Cost preview */}
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
                                                    <h4 className="text-sm font-bold text-blue-400 mb-2 flex items-center gap-2">
                                                        <DollarSign className="w-4 h-4" /> Costo de Matrícula
                                                    </h4>
                                                    <div className="flex items-end justify-between">
                                                        <div>
                                                            <p className="text-2xl font-bold">
                                                                S/ {sectionPreview.costo?.monto_base || '0.00'}
                                                            </p>
                                                            <p className="text-xs text-muted">Pago único anual</p>
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            <input
                                                                type="checkbox"
                                                                id="gen_cobro"
                                                                checked={formData.generar_cobro}
                                                                onChange={e => setFormData({ ...formData, generar_cobro: e.target.checked })}
                                                                className="w-4 h-4 rounded border-gray-600"
                                                            />
                                                            <label htmlFor="gen_cobro" className="text-xs cursor-pointer select-none">Generar deuda</label>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/20">
                                                    <h4 className="text-sm font-bold text-purple-400 mb-2 flex items-center gap-2">
                                                        <Book className="w-4 h-4" /> Plan de Estudios
                                                    </h4>
                                                    <p className="text-2xl font-bold">{sectionPreview.cursos.length} Cursos</p>
                                                    <p className="text-xs text-muted leading-relaxed line-clamp-2">
                                                        {sectionPreview.cursos.map(c => c.nombre).join(', ')}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Schedule Preview */}
                                            <div className="rounded-xl border border-border overflow-hidden">
                                                <div className="bg-secondary/30 p-3 border-b border-border flex justify-between items-center">
                                                    <h4 className="text-sm font-bold flex items-center gap-2">
                                                        <Clock className="w-4 h-4" /> Horario Clases
                                                    </h4>
                                                    <span className="text-xs text-muted">Vista previa</span>
                                                </div>
                                                <div className="p-0">
                                                    {sectionPreview.horario.length === 0 ? (
                                                        <div className="p-8 text-center text-muted text-sm">
                                                            No hay horario configurado para esta sección
                                                        </div>
                                                    ) : (
                                                        <div className="divide-y divide-border">
                                                            {sectionPreview.horario.slice(0, 5).map((h, i) => (
                                                                <div key={i} className="flex p-3 text-sm hover:bg-white/5">
                                                                    <div className="w-24 font-bold text-primary">{h.dia}</div>
                                                                    <div className="w-24 text-muted font-mono text-xs pt-0.5">{h.hora_inicio}</div>
                                                                    <div className="flex-1 text-right truncate">{h.curso}</div>
                                                                </div>
                                                            ))}
                                                            {sectionPreview.horario.length > 5 && (
                                                                <div className="p-2 text-center text-xs text-muted italic bg-secondary/10">
                                                                    + {sectionPreview.horario.length - 5} bloques más...
                                                                </div>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Action Buttons */}
                                            <div className="pt-4 flex justify-end gap-3">
                                                <button onClick={handleCloseModal} className="btn-secondary">
                                                    Cancelar
                                                </button>
                                                <button
                                                    onClick={handleSubmit}
                                                    disabled={saving}
                                                    className="btn-primary px-6 py-2.5 shadow-lg shadow-primary/20"
                                                >
                                                    {saving ? 'Procesando...' : 'Confirmar Matrícula'}
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

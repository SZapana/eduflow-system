'use client';

import { useState, useEffect } from 'react';
import {
    Plus, Search, Edit, Trash2, Eye, GraduationCap, X, Save,
    User, Globe, Calendar, FileText, Phone, Mail, Users, BookOpen,
    Clock, CheckCircle, DollarSign, BarChart3, AlertTriangle, Building, Plane,
    ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight
} from 'lucide-react';

interface Estudiante {
    id_estudiante: string;
    id_persona: string;
    codigo_estudiante: string;
    fecha_ingreso: string;
    es_internacional: number;
    estado: string;
    id_pais_origen: string | null;
    // Persona data
    dni: string | null;
    nombres: string;
    apellidos: string;
    numero_documento: string;
    tipo_documento: string;
    email: string | null;
    telefono: string | null;
    genero: string | null;
    fecha_nacimiento: string | null;
    direccion: string | null;
    fecha_registro: string | null;
    id_pais: string | null;
    pais_residencia: string | null;
    nacionalidad_residencia: string | null;
    pais_origen: string | null;
    nacionalidad_origen: string | null;
}

interface Pais {
    id_pais: string;
    nombre: string;
    codigo_iso: string;
    nacionalidad: string;
}

interface Matricula {
    id_matricula: string;
    id_seccion: string;
    fecha_matricula: string;
    estado: string;
    seccion_codigo: string;
    grado_nombre: string;
    ano_nombre: string;
}

interface Apoderado {
    id_apoderado: string;
    id_persona: string;
    parentesco: string;
    nombres: string;
    apellidos: string;
    telefono: string | null;
    email: string | null;
    es_principal: number;
    ocupacion: string | null;
}

interface InfoMigratoria {
    id_info_migratoria: string;
    id_persona: string;
    tipo_visa: string | null;
    numero_visa: string | null;
    fecha_emision_visa: string | null;
    fecha_expiracion_visa: string | null;
    permiso_estudio: string | null;
    fecha_ingreso_pais: string | null;
    institucion_procedencia: string | null;
    pais_procedencia: string | null;
    pais_procedencia_nombre: string | null;
    observaciones: string | null;
}

interface HorarioData {
    matricula: { seccion_codigo: string; grado_nombre: string; nivel_nombre: string; ano_escolar_nombre: string } | null;
    horario: { dia_nombre: string; hora_inicio: string; hora_fin: string; curso_nombre: string; docente_nombres: string; docente_apellidos: string; ambiente_nombre: string; numero_hora: number }[];
    resumen: { total_horas: number; docentes: { nombres: string; apellidos: string; curso: string }[]; cursos: { nombre: string; area: string }[] };
}

interface CalificacionesData {
    calificaciones: { valor: number; nombre_evaluacion: string; periodo_nombre: string; fecha_evaluacion: string }[];
    estadisticas: { total: number; promedio_general: number };
}

interface AsistenciaData {
    asistencia: { fecha: string; estado: string; curso_nombre: string; hora_inicio: string }[];
    estadisticas: { total: number; presente: number; tardanza: number; falta: number; justificado: number; porcentaje_asistencia: number };
}

interface PagosData {
    obligaciones: { id_obligacion: string; concepto_nombre: string; monto_original: number; monto_pendiente: number; fecha_vencimiento: string; estado: string }[];
    pagos: { monto: number; fecha_pago: string; metodo_pago: string; concepto_nombre: string }[];
    estadisticas: { monto_pendiente: number; monto_vencido: number; total_pagado: number; deuda_total: number };
    alertas: { tiene_deuda_vencida: boolean; proximos_vencimientos: number };
}

const tiposDocumento = [
    { value: 'DNI', label: 'DNI' },
    { value: 'PASAPORTE', label: 'Pasaporte' },
    { value: 'CARNET_EXTRANJERIA', label: 'Carnet de Extranjería' },
    { value: 'OTRO', label: 'Otro' },
];

const defaultFormData = {
    // Persona data
    dni: '',
    tipo_documento: 'DNI',
    numero_documento: '',
    id_pais: 'PAIS-0001',
    apellidos: '',
    nombres: '',
    fecha_nacimiento: '',
    genero: '',
    telefono: '',
    email: '',
    direccion: '',
    // Estudiante data
    codigo_estudiante: '',
    fecha_ingreso: new Date().toISOString().split('T')[0],
    es_internacional: false,
    id_pais_origen: '',
};

type TabType = 'info' | 'matriculas' | 'apoderados' | 'horario' | 'calificaciones' | 'asistencia' | 'pagos' | 'migracion';

export default function EstudiantesPage() {
    const [estudiantes, setEstudiantes] = useState<Estudiante[]>([]);
    const [paises, setPaises] = useState<Pais[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filterEstado, setFilterEstado] = useState('');

    // Modals
    const [showModal, setShowModal] = useState(false);
    const [showViewModal, setShowViewModal] = useState(false);
    const [selectedEstudiante, setSelectedEstudiante] = useState<Estudiante | null>(null);
    const [matriculas, setMatriculas] = useState<Matricula[]>([]);
    const [apoderados, setApoderados] = useState<Apoderado[]>([]);
    const [infoMigratoria, setInfoMigratoria] = useState<InfoMigratoria | null>(null);
    const [horarioData, setHorarioData] = useState<HorarioData | null>(null);
    const [calificacionesData, setCalificacionesData] = useState<CalificacionesData | null>(null);
    const [asistenciaData, setAsistenciaData] = useState<AsistenciaData | null>(null);
    const [pagosData, setPagosData] = useState<PagosData | null>(null);
    const [loadingTab, setLoadingTab] = useState(false);

    // Form state
    const [formData, setFormData] = useState(defaultFormData);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [isEditing, setIsEditing] = useState(false);
    const [activeTab, setActiveTab] = useState<TabType>('info');
    const [buscandoPersona, setBuscandoPersona] = useState(false);
    const [personaEncontrada, setPersonaEncontrada] = useState<string | null>(null);

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 20;

    useEffect(() => {
        fetchEstudiantes();
        fetchPaises();
    }, []);

    async function fetchEstudiantes() {
        try {
            const res = await fetch('/api/estudiantes');
            if (res.ok) {
                const data = await res.json();
                setEstudiantes(data);
            }
        } catch (error) {
            console.error('Error fetching estudiantes:', error);
        } finally {
            setLoading(false);
        }
    }

    async function fetchPaises() {
        try {
            const res = await fetch('/api/paises');
            if (res.ok) {
                const data = await res.json();
                setPaises(data);
            }
        } catch (error) {
            console.error('Error fetching paises:', error);
        }
    }

    async function buscarPersona() {
        if (!formData.numero_documento) {
            setError('Ingrese un número de documento para buscar');
            return;
        }

        setBuscandoPersona(true);
        setError('');
        setPersonaEncontrada(null);

        try {
            const res = await fetch(`/api/personas/buscar?tipo=${formData.tipo_documento}&numero=${formData.numero_documento}`);
            const data = await res.json();

            if (data.found && data.persona) {
                // Verificar si ya es estudiante
                if (data.roles.es_estudiante) {
                    setError('Esta persona ya está registrada como estudiante');
                    return;
                }

                // Auto-rellenar formulario con datos de persona
                setFormData(prev => ({
                    ...prev,
                    dni: data.persona.dni || '',
                    apellidos: data.persona.apellidos,
                    nombres: data.persona.nombres,
                    fecha_nacimiento: data.persona.fecha_nacimiento || '',
                    genero: data.persona.genero || '',
                    telefono: data.persona.telefono || '',
                    email: data.persona.email || '',
                    direccion: data.persona.direccion || '',
                    id_pais: data.persona.id_pais || 'PAIS-0001',
                }));

                const roles = [];
                if (data.roles.es_docente) roles.push('Docente');
                if (data.roles.es_apoderado) roles.push('Apoderado');

                setPersonaEncontrada(
                    `✓ Persona encontrada: ${data.persona.nombres} ${data.persona.apellidos}` +
                    (roles.length > 0 ? ` (${roles.join(', ')})` : '')
                );
            } else {
                setPersonaEncontrada('No se encontró persona con ese documento. Se creará una nueva.');
            }
        } catch {
            setError('Error al buscar persona');
        } finally {
            setBuscandoPersona(false);
        }
    }

    async function fetchEstudianteDetails(id: string) {
        setLoadingTab(true);
        try {
            // Fetch matriculas
            const matriculasRes = await fetch(`/api/estudiantes/${id}/matriculas`);
            if (matriculasRes.ok) {
                setMatriculas(await matriculasRes.json());
            }

            // Fetch apoderados
            const apoderadosRes = await fetch(`/api/estudiantes/${id}/apoderados`);
            if (apoderadosRes.ok) {
                setApoderados(await apoderadosRes.json());
            }

            // Fetch info migratoria
            const migracionRes = await fetch(`/api/estudiantes/${id}/migracion`);
            if (migracionRes.ok) {
                setInfoMigratoria(await migracionRes.json());
            } else {
                setInfoMigratoria(null);
            }

            // Fetch horario
            const horarioRes = await fetch(`/api/estudiantes/${id}/horario`);
            if (horarioRes.ok) {
                setHorarioData(await horarioRes.json());
            } else {
                setHorarioData(null);
            }

            // Fetch calificaciones
            const calificacionesRes = await fetch(`/api/estudiantes/${id}/calificaciones`);
            if (calificacionesRes.ok) {
                setCalificacionesData(await calificacionesRes.json());
            } else {
                setCalificacionesData(null);
            }

            // Fetch asistencia
            const asistenciaRes = await fetch(`/api/estudiantes/${id}/asistencia`);
            if (asistenciaRes.ok) {
                setAsistenciaData(await asistenciaRes.json());
            } else {
                setAsistenciaData(null);
            }

            // Fetch pagos
            const pagosRes = await fetch(`/api/estudiantes/${id}/pagos`);
            if (pagosRes.ok) {
                setPagosData(await pagosRes.json());
            } else {
                setPagosData(null);
            }
        } catch (error) {
            console.error('Error fetching details:', error);
        } finally {
            setLoadingTab(false);
        }
    }

    const filteredEstudiantes = estudiantes.filter(e => {
        const matchSearch =
            `${e.nombres} ${e.apellidos}`.toLowerCase().includes(search.toLowerCase()) ||
            e.codigo_estudiante.toLowerCase().includes(search.toLowerCase()) ||
            e.numero_documento.includes(search);
        const matchEstado = !filterEstado || e.estado === filterEstado;
        return matchSearch && matchEstado;
    });

    const totalPages = Math.ceil(filteredEstudiantes.length / itemsPerPage);
    const paginatedEstudiantes = filteredEstudiantes.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    useEffect(() => {
        setCurrentPage(1);
    }, [search, filterEstado]);

    const handleOpenCreate = () => {
        const now = new Date();
        const year = now.getFullYear();
        const randomNum = Math.floor(Math.random() * 1000).toString().padStart(3, '0');

        setFormData({
            ...defaultFormData,
            codigo_estudiante: `EST-${year}-${randomNum}`,
            fecha_ingreso: now.toISOString().split('T')[0],
        });
        setIsEditing(false);
        setError('');
        setPersonaEncontrada(null);
        setShowModal(true);
    };

    const handleOpenEdit = (estudiante: Estudiante) => {
        setFormData({
            dni: '',
            tipo_documento: estudiante.tipo_documento,
            numero_documento: estudiante.numero_documento,
            id_pais: 'PAIS-0001',
            apellidos: estudiante.apellidos,
            nombres: estudiante.nombres,
            fecha_nacimiento: estudiante.fecha_nacimiento || '',
            genero: estudiante.genero || '',
            telefono: estudiante.telefono || '',
            email: estudiante.email || '',
            direccion: estudiante.direccion || '',
            codigo_estudiante: estudiante.codigo_estudiante,
            fecha_ingreso: estudiante.fecha_ingreso,
            es_internacional: estudiante.es_internacional === 1,
            id_pais_origen: estudiante.id_pais_origen || '',
        });
        setSelectedEstudiante(estudiante);
        setIsEditing(true);
        setError('');
        setShowModal(true);
    };

    const handleOpenView = async (estudiante: Estudiante) => {
        setSelectedEstudiante(estudiante);
        setActiveTab('info');
        await fetchEstudianteDetails(estudiante.id_estudiante);
        setShowViewModal(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSaving(true);

        try {
            const url = isEditing
                ? `/api/estudiantes/${selectedEstudiante?.id_estudiante}`
                : '/api/estudiantes';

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

            await fetchEstudiantes();
            setShowModal(false);
        } catch {
            setError('Error de conexión');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('¿Está seguro de eliminar este estudiante? Esta acción también eliminará sus matrículas y relaciones con apoderados.')) return;

        try {
            const res = await fetch(`/api/estudiantes/${id}`, {
                method: 'DELETE',
            });

            if (res.ok) {
                await fetchEstudiantes();
            } else {
                const data = await res.json();
                alert(data.error || 'Error al eliminar');
            }
        } catch {
            alert('Error de conexión');
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        const checked = (e.target as HTMLInputElement).checked;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const calcularEdad = (fechaNacimiento: string | null): string => {
        if (!fechaNacimiento) return 'N/A';
        const hoy = new Date();
        const nacimiento = new Date(fechaNacimiento);
        let edad = hoy.getFullYear() - nacimiento.getFullYear();
        const m = hoy.getMonth() - nacimiento.getMonth();
        if (m < 0 || (m === 0 && hoy.getDate() < nacimiento.getDate())) {
            edad--;
        }
        return `${edad} años`;
    };

    const stats = {
        total: estudiantes.length,
        matriculados: estudiantes.filter(e => e.estado === 'MATRICULADO').length,
        internacionales: estudiantes.filter(e => e.es_internacional === 1).length,
    };

    return (
        <>
            <div className="space-y-6 animate-fadeIn">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold mb-1 flex items-center gap-2">
                            <GraduationCap className="w-7 h-7 text-primary" />
                            Gestión de Estudiantes
                        </h1>
                        <p className="text-muted">Administración de alumnos matriculados</p>
                    </div>
                    <button
                        onClick={handleOpenCreate}
                        className="btn-primary flex items-center gap-2"
                    >
                        <Plus className="w-4 h-4" />
                        Nuevo Estudiante
                    </button>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="glass-card p-4 flex items-center justify-between">
                        <div>
                            <p className="text-muted text-sm">Total Estudiantes</p>
                            <p className="text-2xl font-bold">{stats.total}</p>
                        </div>
                        <GraduationCap className="w-8 h-8 text-primary/50" />
                    </div>
                    <div className="glass-card p-4 flex items-center justify-between">
                        <div>
                            <p className="text-muted text-sm">Matriculados</p>
                            <p className="text-2xl font-bold text-green-400">{stats.matriculados}</p>
                        </div>
                        <BookOpen className="w-8 h-8 text-green-400/50" />
                    </div>
                    <div className="glass-card p-4 flex items-center justify-between">
                        <div>
                            <p className="text-muted text-sm">Internacionales</p>
                            <p className="text-2xl font-bold text-accent">{stats.internacionales}</p>
                        </div>
                        <Globe className="w-8 h-8 text-accent/50" />
                    </div>
                </div>

                {/* Search & Filters */}
                <div className="glass-card p-4">
                    <div className="flex flex-col sm:flex-row gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                            <input
                                type="search"
                                placeholder="Buscar por nombre, código o documento..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="input-field input-with-icon w-full"
                            />
                        </div>
                        <select
                            value={filterEstado}
                            onChange={(e) => setFilterEstado(e.target.value)}
                            className="input-field w-full sm:w-48"
                        >
                            <option value="">Todos los estados</option>
                            <option value="MATRICULADO">Matriculado</option>
                            <option value="RETIRADO">Retirado</option>
                            <option value="GRADUADO">Graduado</option>
                        </select>
                    </div>
                </div>

                {/* Table */}
                <div className="glass-card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Código</th>
                                    <th>Nombre Completo</th>
                                    <th>Documento</th>
                                    <th>Contacto</th>
                                    <th>Tipo</th>
                                    <th>Estado</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan={7} className="text-center py-8">
                                            <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin mx-auto" />
                                        </td>
                                    </tr>
                                ) : paginatedEstudiantes.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="text-center py-8 text-muted">
                                            No se encontraron estudiantes
                                        </td>
                                    </tr>
                                ) : (
                                    paginatedEstudiantes.map((estudiante) => (
                                        <tr key={estudiante.id_estudiante}>
                                            <td>
                                                <span className="font-mono text-sm text-primary">
                                                    {estudiante.codigo_estudiante}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                                                        <span className="text-sm font-bold">
                                                            {estudiante.nombres.charAt(0)}{estudiante.apellidos.charAt(0)}
                                                        </span>
                                                    </div>
                                                    <div>
                                                        <p className="font-medium">{estudiante.apellidos}, {estudiante.nombres}</p>
                                                        <p className="text-xs text-muted">
                                                            {estudiante.fecha_nacimiento ? calcularEdad(estudiante.fecha_nacimiento) : 'Edad no registrada'}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <div className="flex items-center gap-2">
                                                    <FileText className="w-4 h-4 text-muted" />
                                                    <div>
                                                        <p className="text-sm font-medium">{estudiante.numero_documento}</p>
                                                        <p className="text-xs text-muted">{estudiante.tipo_documento}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <div className="space-y-1">
                                                    {estudiante.email && (
                                                        <p className="text-xs flex items-center gap-1">
                                                            <Mail className="w-3 h-3" /> {estudiante.email}
                                                        </p>
                                                    )}
                                                    {estudiante.telefono && (
                                                        <p className="text-xs flex items-center gap-1">
                                                            <Phone className="w-3 h-3" /> {estudiante.telefono}
                                                        </p>
                                                    )}
                                                    {!estudiante.email && !estudiante.telefono && (
                                                        <span className="text-xs text-muted">Sin contacto</span>
                                                    )}
                                                </div>
                                            </td>
                                            <td>
                                                {estudiante.es_internacional === 1 ? (
                                                    <span className="px-2 py-1 text-xs rounded-full bg-accent/20 text-accent flex items-center gap-1 w-fit">
                                                        <Globe className="w-3 h-3" /> Internacional
                                                    </span>
                                                ) : (
                                                    <span className="text-sm text-muted">Nacional</span>
                                                )}
                                            </td>
                                            <td>
                                                <span className={`px-2 py-1 text-xs rounded-full ${estudiante.estado === 'MATRICULADO'
                                                    ? 'bg-green-500/20 text-green-400'
                                                    : estudiante.estado === 'RETIRADO'
                                                        ? 'bg-red-500/20 text-red-400'
                                                        : 'bg-blue-500/20 text-blue-400'
                                                    }`}>
                                                    {estudiante.estado}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="flex items-center gap-1">
                                                    <button
                                                        onClick={() => handleOpenView(estudiante)}
                                                        className="p-2 hover:bg-primary/10 rounded-lg transition-colors"
                                                        title="Ver detalles"
                                                    >
                                                        <Eye className="w-4 h-4 text-muted" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleOpenEdit(estudiante)}
                                                        className="p-2 hover:bg-primary/10 rounded-lg transition-colors"
                                                        title="Editar"
                                                    >
                                                        <Edit className="w-4 h-4 text-muted" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(estudiante.id_estudiante)}
                                                        className="p-2 hover:bg-red-500/10 rounded-lg transition-colors"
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

                    <div className="p-4 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-2">
                            <span className="text-sm text-muted">
                                Mostrando {paginatedEstudiantes.length} de {filteredEstudiantes.length} estudiantes
                            </span>
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setCurrentPage(1)}
                                disabled={currentPage === 1}
                                className="p-2 rounded-lg hover:bg-secondary disabled:opacity-50"
                            >
                                <ChevronsLeft className="w-4 h-4" />
                            </button>
                            <button
                                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                disabled={currentPage === 1}
                                className="p-2 rounded-lg hover:bg-secondary disabled:opacity-50"
                            >
                                <ChevronLeft className="w-4 h-4" />
                            </button>
                            <span className="text-sm font-medium">
                                Página {currentPage} de {totalPages || 1}
                            </span>
                            <button
                                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                disabled={currentPage === totalPages || totalPages === 0}
                                className="p-2 rounded-lg hover:bg-secondary disabled:opacity-50"
                            >
                                <ChevronRight className="w-4 h-4" />
                            </button>
                            <button
                                onClick={() => setCurrentPage(totalPages)}
                                disabled={currentPage === totalPages || totalPages === 0}
                                className="p-2 rounded-lg hover:bg-secondary disabled:opacity-50"
                            >
                                <ChevronsRight className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </div>

            </div>

            {/* Create/Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
                    <div className="glass-card w-full max-w-3xl max-h-[90vh] overflow-y-auto animate-fadeIn">
                        <div className="p-6 border-b border-border flex items-center justify-between sticky top-0 bg-background/90 backdrop-blur-sm">
                            <h2 className="text-xl font-bold">
                                {isEditing ? 'Editar Estudiante' : 'Nuevo Estudiante'}
                            </h2>
                            <button
                                onClick={() => setShowModal(false)}
                                className="p-2 hover:bg-primary/10 rounded-lg"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-6">
                            {/* Datos del Estudiante */}
                            <div>
                                <h3 className="text-sm font-semibold text-primary mb-4 flex items-center gap-2">
                                    <GraduationCap className="w-4 h-4" />
                                    Datos del Estudiante
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium mb-2">Código de Estudiante *</label>
                                        <input
                                            type="text"
                                            name="codigo_estudiante"
                                            value={formData.codigo_estudiante}
                                            onChange={handleChange}
                                            className="input-field"
                                            placeholder="EST-2024-001"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-2">Fecha de Ingreso *</label>
                                        <input
                                            type="date"
                                            name="fecha_ingreso"
                                            value={formData.fecha_ingreso}
                                            onChange={handleChange}
                                            className="input-field"
                                            required
                                        />
                                    </div>
                                    <div className="flex items-end">
                                        <label className="flex items-center gap-3 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                name="es_internacional"
                                                checked={formData.es_internacional}
                                                onChange={handleChange}
                                                className="w-5 h-5 rounded border-border bg-secondary accent-primary"
                                            />
                                            <span className="text-sm">Estudiante Internacional</span>
                                        </label>
                                    </div>
                                </div>
                                {formData.es_internacional && (
                                    <div className="mt-4">
                                        <label className="block text-sm font-medium mb-2">País de Origen</label>
                                        <select
                                            name="id_pais_origen"
                                            value={formData.id_pais_origen}
                                            onChange={handleChange}
                                            className="input-field"
                                        >
                                            <option value="">Seleccionar país...</option>
                                            {paises.filter(p => p.id_pais !== 'PAIS-0001').map(p => (
                                                <option key={p.id_pais} value={p.id_pais}>{p.nombre}</option>
                                            ))}
                                        </select>
                                    </div>
                                )}
                            </div>

                            {/* Datos de Identificación */}
                            <div>
                                <h3 className="text-sm font-semibold text-primary mb-4 flex items-center gap-2">
                                    <FileText className="w-4 h-4" />
                                    Datos de Identificación
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium mb-2">Tipo de Documento *</label>
                                        <select
                                            name="tipo_documento"
                                            value={formData.tipo_documento}
                                            onChange={handleChange}
                                            className="input-field"
                                            required
                                        >
                                            {tiposDocumento.map(t => (
                                                <option key={t.value} value={t.value}>{t.label}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-2">Número de Documento *</label>
                                        <div className="flex gap-2">
                                            <input
                                                type="text"
                                                name="numero_documento"
                                                value={formData.numero_documento}
                                                onChange={handleChange}
                                                className="input-field flex-1"
                                                placeholder="Ingrese el número"
                                                required
                                            />
                                            {!isEditing && (
                                                <button
                                                    type="button"
                                                    onClick={buscarPersona}
                                                    disabled={buscandoPersona}
                                                    className="px-3 py-2 bg-primary/20 hover:bg-primary/30 rounded-lg transition-colors flex items-center gap-1"
                                                    title="Buscar persona existente"
                                                >
                                                    {buscandoPersona ? (
                                                        <div className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                                                    ) : (
                                                        <Search className="w-4 h-4" />
                                                    )}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                {personaEncontrada && (
                                    <div className={`mt-3 p-3 rounded-lg text-sm ${personaEncontrada.includes('✓') ? 'bg-green-500/10 text-green-400 border border-green-500/30' : 'bg-blue-500/10 text-blue-400 border border-blue-500/30'}`}>
                                        {personaEncontrada}
                                    </div>
                                )}
                            </div>

                            {/* Datos Personales */}
                            <div>
                                <h3 className="text-sm font-semibold text-primary mb-4 flex items-center gap-2">
                                    <User className="w-4 h-4" />
                                    Datos Personales
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium mb-2">Apellidos *</label>
                                        <input
                                            type="text"
                                            name="apellidos"
                                            value={formData.apellidos}
                                            onChange={handleChange}
                                            className="input-field"
                                            placeholder="Apellido paterno y materno"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-2">Nombres *</label>
                                        <input
                                            type="text"
                                            name="nombres"
                                            value={formData.nombres}
                                            onChange={handleChange}
                                            className="input-field"
                                            placeholder="Nombres completos"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-2">Fecha de Nacimiento</label>
                                        <input
                                            type="date"
                                            name="fecha_nacimiento"
                                            value={formData.fecha_nacimiento}
                                            onChange={handleChange}
                                            className="input-field"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-2">Género</label>
                                        <select
                                            name="genero"
                                            value={formData.genero}
                                            onChange={handleChange}
                                            className="input-field"
                                        >
                                            <option value="">Seleccionar...</option>
                                            <option value="M">Masculino</option>
                                            <option value="F">Femenino</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            {/* Datos de Contacto */}
                            <div>
                                <h3 className="text-sm font-semibold text-primary mb-4 flex items-center gap-2">
                                    <Phone className="w-4 h-4" />
                                    Datos de Contacto
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium mb-2">Teléfono</label>
                                        <input
                                            type="tel"
                                            name="telefono"
                                            value={formData.telefono}
                                            onChange={handleChange}
                                            className="input-field"
                                            placeholder="+51 999 999 999"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-2">Email</label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            className="input-field"
                                            placeholder="correo@ejemplo.com"
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium mb-2">Dirección</label>
                                        <textarea
                                            name="direccion"
                                            value={formData.direccion}
                                            onChange={handleChange}
                                            className="input-field resize-none"
                                            rows={2}
                                            placeholder="Dirección completa"
                                        />
                                    </div>
                                </div>
                            </div>

                            {error && (
                                <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
                                    {error}
                                </div>
                            )}

                            <div className="flex justify-end gap-3 pt-4 border-t border-border">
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

            {/* View Detail Modal */}
            {showViewModal && selectedEstudiante && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
                    <div className="glass-card w-full max-w-3xl max-h-[90vh] overflow-y-auto animate-fadeIn">
                        <div className="p-6 border-b border-border flex items-center justify-between sticky top-0 bg-background/90 backdrop-blur-sm">
                            <h2 className="text-xl font-bold">Detalle de Estudiante</h2>
                            <button
                                onClick={() => setShowViewModal(false)}
                                className="p-2 hover:bg-primary/10 rounded-lg"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Student Header */}
                        <div className="p-6 border-b border-border">
                            <div className="flex items-center gap-4">
                                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                                    <span className="text-2xl text-white font-bold">
                                        {selectedEstudiante.nombres.charAt(0)}{selectedEstudiante.apellidos.charAt(0)}
                                    </span>
                                </div>
                                <div className="flex-1">
                                    <h3 className="text-xl font-bold">{selectedEstudiante.nombres} {selectedEstudiante.apellidos}</h3>
                                    <p className="text-primary font-mono">{selectedEstudiante.codigo_estudiante}</p>
                                    <div className="flex items-center gap-2 mt-2">
                                        <span className={`px-2 py-1 text-xs rounded-full ${selectedEstudiante.estado === 'MATRICULADO'
                                            ? 'bg-green-500/20 text-green-400'
                                            : selectedEstudiante.estado === 'RETIRADO'
                                                ? 'bg-red-500/20 text-red-400'
                                                : 'bg-blue-500/20 text-blue-400'
                                            }`}>
                                            {selectedEstudiante.estado}
                                        </span>
                                        {selectedEstudiante.es_internacional === 1 && (
                                            <span className="px-2 py-1 text-xs rounded-full bg-accent/20 text-accent">
                                                Internacional
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Tabs */}
                        <div className="border-b border-border overflow-x-auto">
                            <div className="flex min-w-max">
                                <button onClick={() => setActiveTab('info')} className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === 'info' ? 'border-primary text-primary' : 'border-transparent text-muted hover:text-foreground'}`}>
                                    <User className="w-4 h-4 inline mr-1" /> Info
                                </button>
                                <button onClick={() => setActiveTab('matriculas')} className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === 'matriculas' ? 'border-primary text-primary' : 'border-transparent text-muted hover:text-foreground'}`}>
                                    <BookOpen className="w-4 h-4 inline mr-1" /> Matrículas
                                </button>
                                <button onClick={() => setActiveTab('apoderados')} className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === 'apoderados' ? 'border-primary text-primary' : 'border-transparent text-muted hover:text-foreground'}`}>
                                    <Users className="w-4 h-4 inline mr-1" /> Apoderados
                                </button>
                                <button onClick={() => setActiveTab('horario')} className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === 'horario' ? 'border-primary text-primary' : 'border-transparent text-muted hover:text-foreground'}`}>
                                    <Clock className="w-4 h-4 inline mr-1" /> Horario
                                </button>
                                <button onClick={() => setActiveTab('calificaciones')} className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === 'calificaciones' ? 'border-primary text-primary' : 'border-transparent text-muted hover:text-foreground'}`}>
                                    <BarChart3 className="w-4 h-4 inline mr-1" /> Notas
                                </button>
                                <button onClick={() => setActiveTab('asistencia')} className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === 'asistencia' ? 'border-primary text-primary' : 'border-transparent text-muted hover:text-foreground'}`}>
                                    <CheckCircle className="w-4 h-4 inline mr-1" /> Asistencia
                                </button>
                                <button onClick={() => setActiveTab('pagos')} className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === 'pagos' ? 'border-primary text-primary' : 'border-transparent text-muted hover:text-foreground'}`}>
                                    <DollarSign className="w-4 h-4 inline mr-1" /> Pagos
                                </button>
                                {selectedEstudiante.es_internacional === 1 && (
                                    <button onClick={() => setActiveTab('migracion')} className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === 'migracion' ? 'border-primary text-primary' : 'border-transparent text-muted hover:text-foreground'}`}>
                                        <Plane className="w-4 h-4 inline mr-1" /> Migración
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Tab Content */}
                        <div className="p-6">
                            {activeTab === 'info' && (
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <p className="text-xs text-muted">Documento</p>
                                        <p className="font-medium">{selectedEstudiante.tipo_documento}: {selectedEstudiante.numero_documento}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-xs text-muted">Fecha de Ingreso</p>
                                        <p className="font-medium">{selectedEstudiante.fecha_ingreso}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-xs text-muted">Género</p>
                                        <p className="font-medium">{selectedEstudiante.genero === 'M' ? 'Masculino' : selectedEstudiante.genero === 'F' ? 'Femenino' : 'No especificado'}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-xs text-muted">Fecha de Nacimiento</p>
                                        <p className="font-medium">{selectedEstudiante.fecha_nacimiento || 'No registrada'}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-xs text-muted">Edad</p>
                                        <p className="font-medium">{calcularEdad(selectedEstudiante.fecha_nacimiento)}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-xs text-muted">País</p>
                                        <p className="font-medium">{selectedEstudiante.pais_residencia || 'Perú'}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-xs text-muted">Email</p>
                                        <p className="font-medium">{selectedEstudiante.email || 'No registrado'}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-xs text-muted">Teléfono</p>
                                        <p className="font-medium">{selectedEstudiante.telefono || 'No registrado'}</p>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'matriculas' && (
                                <div>
                                    {matriculas.length === 0 ? (
                                        <div className="text-center py-8 text-muted">
                                            <BookOpen className="w-12 h-12 mx-auto mb-2 opacity-50" />
                                            <p>No hay matrículas registradas</p>
                                        </div>
                                    ) : (
                                        <div className="space-y-3">
                                            {matriculas.map((m) => (
                                                <div key={m.id_matricula} className="p-4 rounded-lg bg-secondary/50 flex items-center justify-between">
                                                    <div>
                                                        <p className="font-medium">{m.grado_nombre} - Sección {m.seccion_codigo}</p>
                                                        <p className="text-sm text-muted">Año {m.ano_nombre}</p>
                                                    </div>
                                                    <div className="text-right">
                                                        <span className={`px-2 py-1 text-xs rounded-full ${m.estado === 'ACTIVA' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                                                            }`}>
                                                            {m.estado}
                                                        </span>
                                                        <p className="text-xs text-muted mt-1">{m.fecha_matricula}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}

                            {activeTab === 'apoderados' && (
                                <div>
                                    {apoderados.length === 0 ? (
                                        <div className="text-center py-8 text-muted">
                                            <Users className="w-12 h-12 mx-auto mb-2 opacity-50" />
                                            <p>No hay apoderados registrados</p>
                                        </div>
                                    ) : (
                                        <div className="space-y-3">
                                            {apoderados.map((a) => (
                                                <div key={a.id_apoderado} className="p-4 rounded-lg bg-secondary/50 flex items-center justify-between">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                                                            <span className="text-sm font-bold">
                                                                {a.nombres.charAt(0)}{a.apellidos.charAt(0)}
                                                            </span>
                                                        </div>
                                                        <div>
                                                            <p className="font-medium">{a.nombres} {a.apellidos}</p>
                                                            <p className="text-sm text-muted">{a.parentesco}</p>
                                                        </div>
                                                    </div>
                                                    <div className="text-right">
                                                        {a.es_principal === 1 && (
                                                            <span className="px-2 py-1 text-xs rounded-full bg-primary/20 text-primary">
                                                                Principal
                                                            </span>
                                                        )}
                                                        <p className="text-xs text-muted mt-1">{a.telefono || a.email || 'Sin contacto'}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Tab Horario */}
                            {activeTab === 'horario' && (
                                <div>
                                    {loadingTab ? (
                                        <div className="text-center py-8"><div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin mx-auto" /></div>
                                    ) : !horarioData?.horario?.length ? (
                                        <div className="text-center py-8 text-muted">
                                            <Clock className="w-12 h-12 mx-auto mb-2 opacity-50" />
                                            <p>No hay horario configurado</p>
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                            {horarioData.matricula && (
                                                <div className="p-3 rounded-lg bg-primary/10 border border-primary/20">
                                                    <p className="text-sm"><strong>Sección:</strong> {horarioData.matricula.grado_nombre} - {horarioData.matricula.seccion_codigo}</p>
                                                    <p className="text-xs text-muted">{horarioData.matricula.nivel_nombre} · {horarioData.matricula.ano_escolar_nombre}</p>
                                                </div>
                                            )}
                                            <div className="grid gap-2">
                                                {horarioData.horario.map((h, i) => (
                                                    <div key={i} className="p-3 rounded-lg bg-secondary/50 flex items-center justify-between">
                                                        <div className="flex items-center gap-3">
                                                            <div className="text-center min-w-[60px]">
                                                                <p className="text-xs text-muted">{h.dia_nombre}</p>
                                                                <p className="text-sm font-mono">{h.hora_inicio}</p>
                                                            </div>
                                                            <div>
                                                                <p className="font-medium">{h.curso_nombre}</p>
                                                                <p className="text-xs text-muted">{h.docente_nombres} {h.docente_apellidos}</p>
                                                            </div>
                                                        </div>
                                                        <div className="text-right text-xs text-muted">
                                                            <Building className="w-3 h-3 inline mr-1" />{h.ambiente_nombre}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>

                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Tab Calificaciones */}
                            {activeTab === 'calificaciones' && (
                                <div>
                                    {loadingTab ? (
                                        <div className="text-center py-8"><div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin mx-auto" /></div>
                                    ) : !calificacionesData?.calificaciones?.length ? (
                                        <div className="text-center py-8 text-muted">
                                            <BarChart3 className="w-12 h-12 mx-auto mb-2 opacity-50" />
                                            <p>No hay calificaciones registradas</p>
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="p-4 rounded-lg bg-primary/10 text-center">
                                                    <p className="text-3xl font-bold text-primary">{calificacionesData.estadisticas.promedio_general}</p>
                                                    <p className="text-sm text-muted">Promedio General</p>
                                                </div>
                                                <div className="p-4 rounded-lg bg-secondary/50 text-center">
                                                    <p className="text-3xl font-bold">{calificacionesData.estadisticas.total}</p>
                                                    <p className="text-sm text-muted">Total Notas</p>
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                {calificacionesData.calificaciones.slice(0, 10).map((c, i) => (
                                                    <div key={i} className="p-3 rounded-lg bg-secondary/50 flex items-center justify-between">
                                                        <div>
                                                            <p className="font-medium">{c.nombre_evaluacion}</p>
                                                            <p className="text-xs text-muted">{c.periodo_nombre} · {c.fecha_evaluacion}</p>
                                                        </div>
                                                        <span className={`text-xl font-bold ${c.valor >= 14 ? 'text-green-400' : c.valor >= 11 ? 'text-yellow-400' : 'text-red-400'}`}>{c.valor}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Tab Asistencia */}
                            {activeTab === 'asistencia' && (
                                <div>
                                    {loadingTab ? (
                                        <div className="text-center py-8"><div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin mx-auto" /></div>
                                    ) : !asistenciaData ? (
                                        <div className="text-center py-8 text-muted">
                                            <CheckCircle className="w-12 h-12 mx-auto mb-2 opacity-50" />
                                            <p>No hay registros de asistencia</p>
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                                <div className="p-3 rounded-lg bg-green-500/10 text-center">
                                                    <p className="text-2xl font-bold text-green-400">{asistenciaData.estadisticas.presente}</p>
                                                    <p className="text-xs text-muted">Presente</p>
                                                </div>
                                                <div className="p-3 rounded-lg bg-yellow-500/10 text-center">
                                                    <p className="text-2xl font-bold text-yellow-400">{asistenciaData.estadisticas.tardanza}</p>
                                                    <p className="text-xs text-muted">Tardanzas</p>
                                                </div>
                                                <div className="p-3 rounded-lg bg-red-500/10 text-center">
                                                    <p className="text-2xl font-bold text-red-400">{asistenciaData.estadisticas.falta}</p>
                                                    <p className="text-xs text-muted">Faltas</p>
                                                </div>
                                                <div className="p-3 rounded-lg bg-blue-500/10 text-center">
                                                    <p className="text-2xl font-bold text-blue-400">{asistenciaData.estadisticas.porcentaje_asistencia}%</p>
                                                    <p className="text-xs text-muted">Asistencia</p>
                                                </div>
                                            </div>
                                            {asistenciaData.asistencia.length > 0 && (
                                                <div className="space-y-2">
                                                    <h4 className="text-sm font-semibold text-muted">Últimos registros</h4>
                                                    {asistenciaData.asistencia.slice(0, 5).map((a, i) => (
                                                        <div key={i} className="p-2 rounded-lg bg-secondary/50 flex items-center justify-between text-sm">
                                                            <span>{a.fecha} - {a.curso_nombre}</span>
                                                            <span className={`px-2 py-0.5 rounded text-xs ${a.estado === 'PRESENTE' ? 'bg-green-500/20 text-green-400' : a.estado === 'TARDANZA' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-red-500/20 text-red-400'}`}>{a.estado}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Tab Pagos */}
                            {activeTab === 'pagos' && (
                                <div>
                                    {loadingTab ? (
                                        <div className="text-center py-8"><div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin mx-auto" /></div>
                                    ) : !pagosData ? (
                                        <div className="text-center py-8 text-muted">
                                            <DollarSign className="w-12 h-12 mx-auto mb-2 opacity-50" />
                                            <p>No hay información de pagos</p>
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                            {pagosData.alertas.tiene_deuda_vencida && (
                                                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 flex items-center gap-2">
                                                    <AlertTriangle className="w-5 h-5 text-red-400" />
                                                    <p className="text-sm text-red-400">Tiene deuda vencida por S/ {pagosData.estadisticas.monto_vencido.toFixed(2)}</p>
                                                </div>
                                            )}
                                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                                <div className="p-3 rounded-lg bg-red-500/10 text-center">
                                                    <p className="text-xl font-bold text-red-400">S/ {pagosData.estadisticas.deuda_total.toFixed(2)}</p>
                                                    <p className="text-xs text-muted">Deuda Total</p>
                                                </div>
                                                <div className="p-3 rounded-lg bg-yellow-500/10 text-center">
                                                    <p className="text-xl font-bold text-yellow-400">S/ {pagosData.estadisticas.monto_pendiente.toFixed(2)}</p>
                                                    <p className="text-xs text-muted">Pendiente</p>
                                                </div>
                                                <div className="p-3 rounded-lg bg-green-500/10 text-center">
                                                    <p className="text-xl font-bold text-green-400">S/ {pagosData.estadisticas.total_pagado.toFixed(2)}</p>
                                                    <p className="text-xs text-muted">Pagado</p>
                                                </div>
                                            </div>
                                            {pagosData.obligaciones.length > 0 && (
                                                <div className="space-y-2">
                                                    <h4 className="text-sm font-semibold text-muted">Obligaciones</h4>
                                                    {pagosData.obligaciones.slice(0, 5).map((o) => (
                                                        <div key={o.id_obligacion} className="p-3 rounded-lg bg-secondary/50 flex items-center justify-between">
                                                            <div>
                                                                <p className="font-medium">{o.concepto_nombre}</p>
                                                                <p className="text-xs text-muted">Vence: {o.fecha_vencimiento}</p>
                                                            </div>
                                                            <div className="text-right">
                                                                <p className="font-bold">S/ {o.monto_pendiente.toFixed(2)}</p>
                                                                <span className={`px-2 py-0.5 rounded text-xs ${o.estado === 'PAGADO' ? 'bg-green-500/20 text-green-400' : o.estado === 'VENCIDO' ? 'bg-red-500/20 text-red-400' : 'bg-yellow-500/20 text-yellow-400'}`}>{o.estado}</span>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}

                            {activeTab === 'migracion' && selectedEstudiante.es_internacional === 1 && (
                                <div>
                                    {!infoMigratoria ? (
                                        <div className="text-center py-8 text-muted">
                                            <Globe className="w-12 h-12 mx-auto mb-2 opacity-50" />
                                            <p>No hay información migratoria registrada</p>
                                            <p className="text-xs mt-2">Este estudiante es internacional pero aún no tiene datos de migración.</p>
                                        </div>
                                    ) : (
                                        <div className="space-y-6">
                                            {/* Visa Info */}
                                            <div>
                                                <h4 className="font-semibold text-primary mb-3 flex items-center gap-2">
                                                    <FileText className="w-4 h-4" />
                                                    Información de Visa
                                                </h4>
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div className="space-y-1">
                                                        <p className="text-xs text-muted">Tipo de Visa</p>
                                                        <p className="font-medium">{infoMigratoria.tipo_visa || 'No especificado'}</p>
                                                    </div>
                                                    <div className="space-y-1">
                                                        <p className="text-xs text-muted">Número de Visa</p>
                                                        <p className="font-medium font-mono">{infoMigratoria.numero_visa || 'No registrado'}</p>
                                                    </div>
                                                    <div className="space-y-1">
                                                        <p className="text-xs text-muted">Fecha de Emisión</p>
                                                        <p className="font-medium">{infoMigratoria.fecha_emision_visa || 'No registrada'}</p>
                                                    </div>
                                                    <div className="space-y-1">
                                                        <p className="text-xs text-muted">Fecha de Expiración</p>
                                                        <p className={`font-medium ${infoMigratoria.fecha_expiracion_visa && new Date(infoMigratoria.fecha_expiracion_visa) < new Date() ? 'text-red-400' : ''}`}>
                                                            {infoMigratoria.fecha_expiracion_visa || 'No registrada'}
                                                            {infoMigratoria.fecha_expiracion_visa && new Date(infoMigratoria.fecha_expiracion_visa) < new Date() && ' (VENCIDA)'}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Study Permit */}
                                            <div>
                                                <h4 className="font-semibold text-primary mb-3 flex items-center gap-2">
                                                    <GraduationCap className="w-4 h-4" />
                                                    Permiso de Estudio
                                                </h4>
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div className="space-y-1">
                                                        <p className="text-xs text-muted">Número de Permiso</p>
                                                        <p className="font-medium font-mono">{infoMigratoria.permiso_estudio || 'No registrado'}</p>
                                                    </div>
                                                    <div className="space-y-1">
                                                        <p className="text-xs text-muted">Fecha de Ingreso al País</p>
                                                        <p className="font-medium">{infoMigratoria.fecha_ingreso_pais || 'No registrada'}</p>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Origin */}
                                            <div>
                                                <h4 className="font-semibold text-primary mb-3 flex items-center gap-2">
                                                    <Globe className="w-4 h-4" />
                                                    Procedencia
                                                </h4>
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div className="space-y-1">
                                                        <p className="text-xs text-muted">País de Procedencia</p>
                                                        <p className="font-medium">{infoMigratoria.pais_procedencia_nombre || infoMigratoria.pais_procedencia || 'No registrado'}</p>
                                                    </div>
                                                    <div className="space-y-1">
                                                        <p className="text-xs text-muted">Institución de Procedencia</p>
                                                        <p className="font-medium">{infoMigratoria.institucion_procedencia || 'No registrada'}</p>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Observations */}
                                            {infoMigratoria.observaciones && (
                                                <div>
                                                    <h4 className="font-semibold text-primary mb-3">Observaciones</h4>
                                                    <p className="text-sm p-3 rounded-lg bg-secondary/50">{infoMigratoria.observaciones}</p>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        <div className="p-6 border-t border-border flex justify-end gap-3">
                            <button
                                onClick={() => {
                                    setShowViewModal(false);
                                    handleOpenEdit(selectedEstudiante);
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
        </>
    );
}

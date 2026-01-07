'use client';

import { useState, useEffect } from 'react';
import {
    Plus, Search, Edit, Trash2, Eye, Users, X, Save,
    User, FileText, Phone, Mail, BookOpen, Calendar, MapPin, GraduationCap
} from 'lucide-react';

interface Docente {
    id_docente: string;
    id_persona: string;
    codigo_docente: string;
    especialidad: string | null;
    estado: string;
    // Persona data
    dni: string | null;
    tipo_documento: string;
    numero_documento: string;
    nombres: string;
    apellidos: string;
    fecha_nacimiento: string | null;
    genero: string | null;
    email: string | null;
    telefono: string | null;
    direccion: string | null;
    fecha_registro: string;
    id_pais: string;
    pais_nombre: string | null;
    nacionalidad: string | null;
}

interface Pais {
    id_pais: string;
    nombre: string;
    codigo_iso: string;
    nacionalidad: string;
}

const tiposDocumento = [
    { value: 'DNI', label: 'DNI' },
    { value: 'PASAPORTE', label: 'Pasaporte' },
    { value: 'CARNET_EXTRANJERIA', label: 'Carnet de Extranjería' },
    { value: 'OTRO', label: 'Otro' },
];

const defaultFormData = {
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
    codigo_docente: '',
    especialidad: '',
};

export default function DocentesPage() {
    const [docentes, setDocentes] = useState<Docente[]>([]);
    const [paises, setPaises] = useState<Pais[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filterEstado, setFilterEstado] = useState('');
    const [filterEspecialidad, setFilterEspecialidad] = useState('');

    // Modals
    const [showModal, setShowModal] = useState(false);
    const [showViewModal, setShowViewModal] = useState(false);
    const [selectedDocente, setSelectedDocente] = useState<Docente | null>(null);

    // Form state
    const [formData, setFormData] = useState(defaultFormData);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [isEditing, setIsEditing] = useState(false);
    const [buscandoPersona, setBuscandoPersona] = useState(false);
    const [personaEncontrada, setPersonaEncontrada] = useState<string | null>(null);

    useEffect(() => {
        fetchDocentes();
        fetchPaises();
    }, []);

    async function fetchDocentes() {
        try {
            const res = await fetch('/api/docentes');
            if (res.ok) {
                const data = await res.json();
                setDocentes(data);
            }
        } catch (error) {
            console.error('Error fetching docentes:', error);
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
                if (data.roles.es_docente) {
                    setError('Esta persona ya está registrada como docente');
                    return;
                }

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
                if (data.roles.es_estudiante) roles.push('Estudiante');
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

    // Get unique especialidades for filter
    const especialidades = Array.from(new Set(docentes.map(d => d.especialidad).filter(Boolean))) as string[];

    const filteredDocentes = docentes.filter(d => {
        const matchSearch =
            `${d.nombres} ${d.apellidos}`.toLowerCase().includes(search.toLowerCase()) ||
            d.codigo_docente.toLowerCase().includes(search.toLowerCase()) ||
            d.numero_documento.includes(search) ||
            (d.especialidad?.toLowerCase().includes(search.toLowerCase()));
        const matchEstado = !filterEstado || d.estado === filterEstado;
        const matchEspecialidad = !filterEspecialidad || d.especialidad === filterEspecialidad;
        return matchSearch && matchEstado && matchEspecialidad;
    });

    const handleOpenCreate = () => {
        const randomNum = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        setFormData({
            ...defaultFormData,
            codigo_docente: `DOC-${randomNum}`,
        });
        setIsEditing(false);
        setError('');
        setPersonaEncontrada(null);
        setShowModal(true);
    };

    const handleOpenEdit = (docente: Docente) => {
        setFormData({
            dni: docente.dni || '',
            tipo_documento: docente.tipo_documento,
            numero_documento: docente.numero_documento,
            id_pais: docente.id_pais || 'PAIS-0001',
            apellidos: docente.apellidos,
            nombres: docente.nombres,
            fecha_nacimiento: docente.fecha_nacimiento || '',
            genero: docente.genero || '',
            telefono: docente.telefono || '',
            email: docente.email || '',
            direccion: docente.direccion || '',
            codigo_docente: docente.codigo_docente,
            especialidad: docente.especialidad || '',
        });
        setSelectedDocente(docente);
        setIsEditing(true);
        setError('');
        setShowModal(true);
    };

    const handleOpenView = (docente: Docente) => {
        setSelectedDocente(docente);
        setShowViewModal(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSaving(true);

        try {
            const url = isEditing
                ? `/api/docentes/${selectedDocente?.id_docente}`
                : '/api/docentes';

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

            await fetchDocentes();
            setShowModal(false);
        } catch {
            setError('Error de conexión');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('¿Está seguro de eliminar este docente?')) return;

        try {
            const res = await fetch(`/api/docentes/${id}`, {
                method: 'DELETE',
            });

            if (res.ok) {
                await fetchDocentes();
            } else {
                const data = await res.json();
                alert(data.error || 'Error al eliminar');
            }
        } catch {
            alert('Error de conexión');
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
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
        total: docentes.length,
        activos: docentes.filter(d => d.estado === 'ACTIVO').length,
        inactivos: docentes.filter(d => d.estado === 'INACTIVO').length,
    };

    return (
        <>
            <div className="space-y-6 animate-fadeIn">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold mb-1 flex items-center gap-2">
                            <Users className="w-7 h-7 text-primary" />
                            Gestión de Docentes
                        </h1>
                        <p className="text-muted">Administración del personal docente</p>
                    </div>
                    <button
                        onClick={handleOpenCreate}
                        className="btn-primary flex items-center gap-2"
                    >
                        <Plus className="w-4 h-4" />
                        Nuevo Docente
                    </button>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="glass-card p-4 flex items-center justify-between">
                        <div>
                            <p className="text-muted text-sm">Total Docentes</p>
                            <p className="text-2xl font-bold">{stats.total}</p>
                        </div>
                        <Users className="w-8 h-8 text-primary/50" />
                    </div>
                    <div className="glass-card p-4 flex items-center justify-between">
                        <div>
                            <p className="text-muted text-sm">Activos</p>
                            <p className="text-2xl font-bold text-green-400">{stats.activos}</p>
                        </div>
                        <GraduationCap className="w-8 h-8 text-green-400/50" />
                    </div>
                    <div className="glass-card p-4 flex items-center justify-between">
                        <div>
                            <p className="text-muted text-sm">Inactivos</p>
                            <p className="text-2xl font-bold text-amber-400">{stats.inactivos}</p>
                        </div>
                        <User className="w-8 h-8 text-amber-400/50" />
                    </div>
                </div>

                {/* Search & Filters */}
                <div className="glass-card p-4">
                    <div className="flex flex-col sm:flex-row gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                            <input
                                type="search"
                                placeholder="Buscar por nombre, código, documento o especialidad..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="input-field input-with-icon w-full"
                            />
                        </div>
                        <select
                            value={filterEstado}
                            onChange={(e) => setFilterEstado(e.target.value)}
                            className="input-field w-full sm:w-40"
                        >
                            <option value="">Todos los estados</option>
                            <option value="ACTIVO">Activo</option>
                            <option value="INACTIVO">Inactivo</option>
                        </select>
                        <select
                            value={filterEspecialidad}
                            onChange={(e) => setFilterEspecialidad(e.target.value)}
                            className="input-field w-full sm:w-48"
                        >
                            <option value="">Todas las especialidades</option>
                            {especialidades.map(esp => (
                                <option key={esp} value={esp!}>{esp}</option>
                            ))}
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
                                    <th>Especialidad</th>
                                    <th>Contacto</th>
                                    <th>Nacionalidad</th>
                                    <th>Estado</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan={8} className="text-center py-8">
                                            <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin mx-auto" />
                                        </td>
                                    </tr>
                                ) : filteredDocentes.length === 0 ? (
                                    <tr>
                                        <td colSpan={8} className="text-center py-8 text-muted">
                                            No se encontraron docentes
                                        </td>
                                    </tr>
                                ) : (
                                    filteredDocentes.map((docente) => (
                                        <tr key={docente.id_docente}>
                                            <td>
                                                <span className="font-mono text-sm text-primary">
                                                    {docente.codigo_docente}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500/20 to-teal-500/20 flex items-center justify-center">
                                                        <span className="text-sm font-bold">
                                                            {docente.nombres.charAt(0)}{docente.apellidos.charAt(0)}
                                                        </span>
                                                    </div>
                                                    <div>
                                                        <p className="font-medium">{docente.apellidos}, {docente.nombres}</p>
                                                        <p className="text-xs text-muted">
                                                            {docente.fecha_nacimiento ? calcularEdad(docente.fecha_nacimiento) : 'Edad no registrada'}
                                                            {docente.genero && ` • ${docente.genero === 'M' ? 'Masculino' : 'Femenino'}`}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <div className="flex items-center gap-2">
                                                    <FileText className="w-4 h-4 text-muted" />
                                                    <div>
                                                        <p className="text-sm font-medium">{docente.numero_documento}</p>
                                                        <p className="text-xs text-muted">{docente.tipo_documento}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <span className="px-2 py-1 text-xs rounded-full bg-primary/20 text-primary">
                                                    {docente.especialidad || 'Sin especialidad'}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="space-y-1">
                                                    {docente.email && (
                                                        <p className="text-xs flex items-center gap-1">
                                                            <Mail className="w-3 h-3" /> {docente.email}
                                                        </p>
                                                    )}
                                                    {docente.telefono && (
                                                        <p className="text-xs flex items-center gap-1">
                                                            <Phone className="w-3 h-3" /> {docente.telefono}
                                                        </p>
                                                    )}
                                                    {!docente.email && !docente.telefono && (
                                                        <span className="text-xs text-muted">Sin contacto</span>
                                                    )}
                                                </div>
                                            </td>
                                            <td>
                                                <span className="text-sm">
                                                    {docente.nacionalidad || docente.pais_nombre || 'N/A'}
                                                </span>
                                            </td>
                                            <td>
                                                <span className={`px-2 py-1 text-xs rounded-full ${docente.estado === 'ACTIVO'
                                                    ? 'bg-green-500/20 text-green-400'
                                                    : 'bg-amber-500/20 text-amber-400'
                                                    }`}>
                                                    {docente.estado}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="flex items-center gap-1">
                                                    <button
                                                        onClick={() => handleOpenView(docente)}
                                                        className="p-2 hover:bg-primary/10 rounded-lg transition-colors"
                                                        title="Ver detalles"
                                                    >
                                                        <Eye className="w-4 h-4 text-muted" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleOpenEdit(docente)}
                                                        className="p-2 hover:bg-primary/10 rounded-lg transition-colors"
                                                        title="Editar"
                                                    >
                                                        <Edit className="w-4 h-4 text-muted" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(docente.id_docente)}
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

                    <div className="p-4 border-t border-border flex items-center justify-between">
                        <p className="text-sm text-muted">
                            Mostrando {filteredDocentes.length} de {docentes.length} docentes
                        </p>
                    </div>
                </div>
            </div>

            {/* Create/Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
                    <div className="glass-card w-full max-w-3xl max-h-[90vh] overflow-y-auto animate-fadeIn relative flex flex-col">
                        <div className="p-6 border-b border-border flex items-center justify-between bg-background/95 backdrop-blur sticky top-0 z-10">
                            <h2 className="text-xl font-bold">
                                {isEditing ? 'Editar Docente' : 'Nuevo Docente'}
                            </h2>
                            <button
                                onClick={() => setShowModal(false)}
                                className="p-2 hover:bg-primary/10 rounded-lg transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-6">
                            {/* Datos del Docente */}
                            <div>
                                <h3 className="text-sm font-semibold text-primary mb-4 flex items-center gap-2">
                                    <GraduationCap className="w-4 h-4" />
                                    Datos del Docente
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium mb-2">Código de Docente *</label>
                                        <input
                                            type="text"
                                            name="codigo_docente"
                                            value={formData.codigo_docente}
                                            onChange={handleChange}
                                            className="input-field"
                                            placeholder="DOC-001"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-2">Especialidad</label>
                                        <input
                                            type="text"
                                            name="especialidad"
                                            value={formData.especialidad}
                                            onChange={handleChange}
                                            className="input-field"
                                            placeholder="Ej: Matemática, Comunicación..."
                                        />
                                    </div>
                                </div>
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
                                    <div>
                                        <label className="block text-sm font-medium mb-2">País</label>
                                        <select
                                            name="id_pais"
                                            value={formData.id_pais}
                                            onChange={handleChange}
                                            className="input-field"
                                        >
                                            {paises.map(p => (
                                                <option key={p.id_pais} value={p.id_pais}>{p.nombre}</option>
                                            ))}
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
            {showViewModal && selectedDocente && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
                    <div className="glass-card w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-fadeIn relative flex flex-col">
                        <div className="p-6 border-b border-border flex items-center justify-between bg-background/95 backdrop-blur sticky top-0 z-10">
                            <h2 className="text-xl font-bold">Detalle de Docente</h2>
                            <button
                                onClick={() => setShowViewModal(false)}
                                className="p-2 hover:bg-primary/10 rounded-lg transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-6 space-y-6">
                            <div className="flex items-center gap-4 p-4 glass-card bg-primary/5">
                                <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                                    <span className="text-2xl font-bold">
                                        {selectedDocente.nombres.charAt(0)}{selectedDocente.apellidos.charAt(0)}
                                    </span>
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold">{selectedDocente.apellidos}, {selectedDocente.nombres}</h3>
                                    <p className="text-muted">{selectedDocente.codigo_docente} • {selectedDocente.especialidad}</p>
                                </div>
                                <div className="ml-auto">
                                    <span className={`px-3 py-1 text-sm rounded-full ${selectedDocente.estado === 'ACTIVO'
                                        ? 'bg-green-500/20 text-green-400'
                                        : 'bg-amber-500/20 text-amber-400'
                                        }`}>
                                        {selectedDocente.estado}
                                    </span>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <h4 className="text-sm font-semibold text-primary mb-3 flex items-center gap-2">
                                        <FileText className="w-4 h-4" /> Identificación
                                    </h4>
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between border-b border-border/50 pb-1">
                                            <span className="text-muted">Tipo Documento:</span>
                                            <span>{selectedDocente.tipo_documento}</span>
                                        </div>
                                        <div className="flex justify-between border-b border-border/50 pb-1">
                                            <span className="text-muted">N° Documento:</span>
                                            <span>{selectedDocente.numero_documento}</span>
                                        </div>
                                        <div className="flex justify-between border-b border-border/50 pb-1">
                                            <span className="text-muted">Nacionalidad:</span>
                                            <span>{selectedDocente.nacionalidad || selectedDocente.pais_nombre || '-'}</span>
                                        </div>
                                        <div className="flex justify-between border-b border-border/50 pb-1">
                                            <span className="text-muted">Fecha Nacimiento:</span>
                                            <span>{selectedDocente.fecha_nacimiento || '-'}</span>
                                        </div>
                                        <div className="flex justify-between pb-1">
                                            <span className="text-muted">Género:</span>
                                            <span>{selectedDocente.genero === 'M' ? 'Masculino' : 'Femenino'}</span>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <h4 className="text-sm font-semibold text-primary mb-3 flex items-center gap-2">
                                        <Phone className="w-4 h-4" /> Contacto
                                    </h4>
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between border-b border-border/50 pb-1">
                                            <span className="text-muted">Email:</span>
                                            <span>{selectedDocente.email || '-'}</span>
                                        </div>
                                        <div className="flex justify-between border-b border-border/50 pb-1">
                                            <span className="text-muted">Teléfono:</span>
                                            <span>{selectedDocente.telefono || '-'}</span>
                                        </div>
                                        <div className="flex flex-col gap-1 pb-1">
                                            <span className="text-muted">Dirección:</span>
                                            <span>{selectedDocente.direccion || '-'}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Registro */}
                            <div>
                                <h4 className="text-sm font-semibold text-primary mb-3 flex items-center gap-2">
                                    <Calendar className="w-4 h-4" />
                                    Información de Registro
                                </h4>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-xs text-muted">Fecha de Registro</p>
                                        <p className="font-medium">{selectedDocente.fecha_registro || 'N/A'}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-muted">ID Interno</p>
                                        <p className="font-mono text-sm">{selectedDocente.id_docente}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="p-6 border-t border-border flex justify-end gap-3">
                            <button
                                onClick={() => {
                                    setShowViewModal(false);
                                    handleOpenEdit(selectedDocente);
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

'use client';

import { useState, useEffect } from 'react';
import {
    Plus, Search, Edit, Trash2, Eye, Users, X, Save,
    MapPin, Phone, Mail, Calendar, FileText, Globe,
    GraduationCap, BookOpen, UserCheck, Filter, RefreshCw,
    User, Building, Clock, AlertCircle
} from 'lucide-react';

interface Persona {
    id_persona: string;
    dni: string | null;
    tipo_documento: string;
    numero_documento: string;
    id_pais: string;
    apellidos: string;
    nombres: string;
    fecha_nacimiento: string | null;
    genero: string | null;
    telefono: string | null;
    email: string | null;
    direccion: string | null;
    estado: string;
    fecha_registro: string;
    pais_nombre: string | null;
    nacionalidad: string | null;
    pais_codigo_iso: string | null;
    // Rol de Estudiante
    id_estudiante: string | null;
    codigo_estudiante: string | null;
    estado_estudiante: string | null;
    es_internacional: number | null;
    // Rol de Docente
    id_docente: string | null;
    codigo_docente: string | null;
    especialidad: string | null;
    estado_docente: string | null;
    // Rol de Apoderado
    id_apoderado: string | null;
    parentesco: string | null;
    ocupacion: string | null;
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
};

export default function PersonasPage() {
    const [personas, setPersonas] = useState<Persona[]>([]);
    const [paises, setPaises] = useState<Pais[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filterEstado, setFilterEstado] = useState('');
    const [filterGenero, setFilterGenero] = useState('');
    const [filterRol, setFilterRol] = useState('');
    const [filterPais, setFilterPais] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [showViewModal, setShowViewModal] = useState(false);
    const [selectedPersona, setSelectedPersona] = useState<Persona | null>(null);
    const [formData, setFormData] = useState(defaultFormData);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [isEditing, setIsEditing] = useState(false);

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 20;

    useEffect(() => {
        fetchPersonas();
        fetchPaises();
    }, []);

    async function fetchPersonas() {
        setLoading(true);
        try {
            const res = await fetch('/api/personas');
            if (res.ok) {
                const data = await res.json();
                setPersonas(data);
            }
        } catch (error) {
            console.error('Error fetching personas:', error);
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

    // Calculate statistics
    const stats = {
        total: personas.length,
        activos: personas.filter(p => p.estado === 'ACTIVO').length,
        inactivos: personas.filter(p => p.estado === 'INACTIVO').length,
        masculino: personas.filter(p => p.genero === 'M').length,
        femenino: personas.filter(p => p.genero === 'F').length,
        estudiantes: personas.filter(p => p.id_estudiante !== null).length,
        docentes: personas.filter(p => p.id_docente !== null).length,
        apoderados: personas.filter(p => p.id_apoderado !== null).length,
        internacionales: personas.filter(p => p.id_pais !== 'PAIS-0001').length,
    };

    // Get unique countries for filter
    const paisesUnicos = Array.from(new Set(personas.map(p => p.pais_nombre).filter(Boolean))) as string[];

    // Filter personas
    const filteredPersonas = personas.filter(p => {
        const matchSearch =
            `${p.nombres} ${p.apellidos}`.toLowerCase().includes(search.toLowerCase()) ||
            p.numero_documento.includes(search) ||
            (p.email && p.email.toLowerCase().includes(search.toLowerCase())) ||
            (p.telefono && p.telefono.includes(search)) ||
            p.id_persona.toLowerCase().includes(search.toLowerCase());

        const matchEstado = !filterEstado || p.estado === filterEstado;
        const matchGenero = !filterGenero || p.genero === filterGenero;
        const matchPais = !filterPais || p.pais_nombre === filterPais;

        let matchRol = true;
        if (filterRol === 'ESTUDIANTE') matchRol = p.id_estudiante !== null;
        else if (filterRol === 'DOCENTE') matchRol = p.id_docente !== null;
        else if (filterRol === 'APODERADO') matchRol = p.id_apoderado !== null;
        else if (filterRol === 'SIN_ROL') matchRol = !p.id_estudiante && !p.id_docente && !p.id_apoderado;

        return matchSearch && matchEstado && matchGenero && matchPais && matchRol;
    });

    // Pagination Logic
    const totalPages = Math.ceil(filteredPersonas.length / itemsPerPage);
    const paginatedPersonas = filteredPersonas.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    useEffect(() => {
        setCurrentPage(1);
    }, [search, filterEstado, filterGenero, filterRol, filterPais]);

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

    const formatFecha = (fecha: string | null): string => {
        if (!fecha) return 'No registrada';
        const date = new Date(fecha);
        return date.toLocaleDateString('es-PE', { day: '2-digit', month: 'long', year: 'numeric' });
    };

    const getRoles = (persona: Persona): { rol: string; color: string; icon: React.ReactNode }[] => {
        const roles = [];
        if (persona.id_estudiante) {
            roles.push({
                rol: persona.es_internacional ? 'Estudiante Internacional' : 'Estudiante',
                color: 'bg-violet-500/20 text-violet-400',
                icon: <GraduationCap className="w-3 h-3" />,
            });
        }
        if (persona.id_docente) {
            roles.push({
                rol: `Docente${persona.especialidad ? ` - ${persona.especialidad}` : ''}`,
                color: 'bg-cyan-500/20 text-cyan-400',
                icon: <BookOpen className="w-3 h-3" />,
            });
        }
        if (persona.id_apoderado) {
            roles.push({
                rol: `Apoderado - ${persona.parentesco || 'Sin parentesco'}`,
                color: 'bg-amber-500/20 text-amber-400',
                icon: <UserCheck className="w-3 h-3" />,
            });
        }
        return roles;
    };

    const handleOpenCreate = () => {
        setFormData(defaultFormData);
        setIsEditing(false);
        setError('');
        setShowModal(true);
    };

    const handleOpenEdit = (persona: Persona) => {
        setFormData({
            dni: persona.dni || '',
            tipo_documento: persona.tipo_documento,
            numero_documento: persona.numero_documento,
            id_pais: persona.id_pais,
            apellidos: persona.apellidos,
            nombres: persona.nombres,
            fecha_nacimiento: persona.fecha_nacimiento || '',
            genero: persona.genero || '',
            telefono: persona.telefono || '',
            email: persona.email || '',
            direccion: persona.direccion || '',
        });
        setSelectedPersona(persona);
        setIsEditing(true);
        setError('');
        setShowModal(true);
    };

    const handleOpenView = (persona: Persona) => {
        setSelectedPersona(persona);
        setShowViewModal(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSaving(true);

        try {
            const url = isEditing
                ? `/api/personas/${selectedPersona?.id_persona}`
                : '/api/personas';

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

            await fetchPersonas();
            setShowModal(false);
        } catch {
            setError('Error de conexión');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('¿Está seguro de eliminar esta persona? Esta acción no se puede deshacer.')) return;

        try {
            const res = await fetch(`/api/personas/${id}`, {
                method: 'DELETE',
            });

            if (res.ok) {
                await fetchPersonas();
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
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const clearFilters = () => {
        setSearch('');
        setFilterEstado('');
        setFilterGenero('');
        setFilterRol('');
        setFilterPais('');
    };

    return (
        <>
            <div className="space-y-6 animate-fadeIn">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold mb-1 flex items-center gap-2">
                            <Users className="w-7 h-7 text-primary" />
                            Gestión de Personas
                        </h1>
                        <p className="text-muted">Administración integral de personas registradas en el sistema</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={fetchPersonas}
                            className="p-2 border border-border rounded-lg hover:bg-primary/10 transition-colors"
                            title="Actualizar"
                        >
                            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
                        </button>
                        <button
                            onClick={handleOpenCreate}
                            className="btn-primary flex items-center gap-2"
                        >
                            <Plus className="w-4 h-4" />
                            Nueva Persona
                        </button>
                    </div>
                </div>

                {/* Statistics Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
                    <div className="glass-card p-3 text-center">
                        <Users className="w-5 h-5 mx-auto mb-1 text-primary" />
                        <p className="text-xl font-bold">{stats.total}</p>
                        <p className="text-xs text-muted">Total</p>
                    </div>
                    <div className="glass-card p-3 text-center">
                        <User className="w-5 h-5 mx-auto mb-1 text-green-400" />
                        <p className="text-xl font-bold text-green-400">{stats.activos}</p>
                        <p className="text-xs text-muted">Activos</p>
                    </div>
                    <div className="glass-card p-3 text-center">
                        <GraduationCap className="w-5 h-5 mx-auto mb-1 text-violet-400" />
                        <p className="text-xl font-bold text-violet-400">{stats.estudiantes}</p>
                        <p className="text-xs text-muted">Estudiantes</p>
                    </div>
                    <div className="glass-card p-3 text-center">
                        <BookOpen className="w-5 h-5 mx-auto mb-1 text-cyan-400" />
                        <p className="text-xl font-bold text-cyan-400">{stats.docentes}</p>
                        <p className="text-xs text-muted">Docentes</p>
                    </div>
                    <div className="glass-card p-3 text-center">
                        <UserCheck className="w-5 h-5 mx-auto mb-1 text-amber-400" />
                        <p className="text-xl font-bold text-amber-400">{stats.apoderados}</p>
                        <p className="text-xs text-muted">Apoderados</p>
                    </div>
                    <div className="glass-card p-3 text-center">
                        <Globe className="w-5 h-5 mx-auto mb-1 text-accent" />
                        <p className="text-xl font-bold text-accent">{stats.internacionales}</p>
                        <p className="text-xs text-muted">Extranjeros</p>
                    </div>
                    <div className="glass-card p-3 text-center">
                        <p className="text-xl font-bold text-blue-400">{stats.masculino}</p>
                        <p className="text-xs text-muted">♂ Masculino</p>
                    </div>
                    <div className="glass-card p-3 text-center">
                        <p className="text-xl font-bold text-pink-400">{stats.femenino}</p>
                        <p className="text-xs text-muted">♀ Femenino</p>
                    </div>
                </div>

                {/* Search & Filters */}
                <div className="glass-card p-4">
                    <div className="flex flex-col gap-4">
                        <div className="flex flex-col sm:flex-row gap-4">
                            <div className="relative flex-1">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                                <input
                                    type="search"
                                    placeholder="Buscar por nombre, documento, email, teléfono o ID..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="input-field input-with-icon w-full"
                                />
                            </div>
                            <button
                                onClick={clearFilters}
                                className="px-4 py-2 border border-border rounded-lg hover:bg-primary/10 transition-colors flex items-center gap-2"
                            >
                                <Filter className="w-4 h-4" />
                                Limpiar Filtros
                            </button>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            <select
                                value={filterEstado}
                                onChange={(e) => setFilterEstado(e.target.value)}
                                className="input-field"
                            >
                                <option value="">Todos los estados</option>
                                <option value="ACTIVO">Activo</option>
                                <option value="INACTIVO">Inactivo</option>
                            </select>
                            <select
                                value={filterGenero}
                                onChange={(e) => setFilterGenero(e.target.value)}
                                className="input-field"
                            >
                                <option value="">Todos los géneros</option>
                                <option value="M">Masculino</option>
                                <option value="F">Femenino</option>
                            </select>
                            <select
                                value={filterRol}
                                onChange={(e) => setFilterRol(e.target.value)}
                                className="input-field"
                            >
                                <option value="">Todos los roles</option>
                                <option value="ESTUDIANTE">Estudiantes</option>
                                <option value="DOCENTE">Docentes</option>
                                <option value="APODERADO">Apoderados</option>
                                <option value="SIN_ROL">Sin rol asignado</option>
                            </select>
                            <select
                                value={filterPais}
                                onChange={(e) => setFilterPais(e.target.value)}
                                className="input-field"
                            >
                                <option value="">Todos los países</option>
                                {paisesUnicos.map(pais => (
                                    <option key={pais} value={pais}>{pais}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                {/* Table */}
                <div className="glass-card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Nombre Completo</th>
                                    <th>Documento</th>
                                    <th>Contacto</th>
                                    <th>País / Nacionalidad</th>
                                    <th>Roles en el Sistema</th>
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
                                ) : filteredPersonas.length === 0 ? (
                                    <tr>
                                        <td colSpan={8} className="text-center py-8 text-muted">
                                            <Users className="w-12 h-12 mx-auto mb-2 opacity-50" />
                                            <p>No se encontraron personas</p>
                                        </td>
                                    </tr>
                                ) : (
                                    paginatedPersonas.map((persona) => (
                                        <tr key={persona.id_persona}>
                                            <td>
                                                <span className="font-mono text-xs text-primary">
                                                    {persona.id_persona}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                                                        <span className="text-sm font-bold">
                                                            {persona.nombres.charAt(0)}{persona.apellidos.charAt(0)}
                                                        </span>
                                                    </div>
                                                    <div>
                                                        <p className="font-medium">{persona.apellidos}, {persona.nombres}</p>
                                                        <p className="text-xs text-muted">
                                                            {persona.genero === 'M' ? '♂' : persona.genero === 'F' ? '♀' : '?'}
                                                            {persona.fecha_nacimiento && ` · ${calcularEdad(persona.fecha_nacimiento)}`}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <div className="flex items-center gap-2">
                                                    <FileText className="w-4 h-4 text-muted" />
                                                    <div>
                                                        <p className="text-sm font-medium font-mono">{persona.numero_documento}</p>
                                                        <p className="text-xs text-muted">{persona.tipo_documento}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <div className="space-y-1">
                                                    {persona.email && (
                                                        <p className="text-xs flex items-center gap-1">
                                                            <Mail className="w-3 h-3" /> {persona.email}
                                                        </p>
                                                    )}
                                                    {persona.telefono && (
                                                        <p className="text-xs flex items-center gap-1">
                                                            <Phone className="w-3 h-3" /> {persona.telefono}
                                                        </p>
                                                    )}
                                                    {!persona.email && !persona.telefono && (
                                                        <span className="text-xs text-muted">Sin contacto</span>
                                                    )}
                                                </div>
                                            </td>
                                            <td>
                                                <div className="flex items-center gap-2">
                                                    <Globe className="w-4 h-4 text-accent" />
                                                    <div>
                                                        <p className="text-sm">{persona.pais_nombre || 'Perú'}</p>
                                                        <p className="text-xs text-muted">{persona.nacionalidad || 'Peruano/a'}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <div className="flex flex-wrap gap-1">
                                                    {getRoles(persona).length > 0 ? (
                                                        getRoles(persona).map((r, i) => (
                                                            <span
                                                                key={i}
                                                                className={`px-2 py-0.5 text-xs rounded-full flex items-center gap-1 ${r.color}`}
                                                            >
                                                                {r.icon}
                                                                {r.rol.split(' - ')[0]}
                                                            </span>
                                                        ))
                                                    ) : (
                                                        <span className="px-2 py-0.5 text-xs rounded-full bg-gray-500/20 text-gray-400">
                                                            Sin rol
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td>
                                                <span className={`px-2 py-1 text-xs rounded-full ${persona.estado === 'ACTIVO'
                                                    ? 'bg-green-500/20 text-green-400'
                                                    : 'bg-red-500/20 text-red-400'
                                                    }`}>
                                                    {persona.estado}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="flex items-center gap-1">
                                                    <button
                                                        onClick={() => handleOpenView(persona)}
                                                        className="p-2 hover:bg-primary/10 rounded-lg transition-colors"
                                                        title="Ver detalles"
                                                    >
                                                        <Eye className="w-4 h-4 text-muted" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleOpenEdit(persona)}
                                                        className="p-2 hover:bg-primary/10 rounded-lg transition-colors"
                                                        title="Editar"
                                                    >
                                                        <Edit className="w-4 h-4 text-muted" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(persona.id_persona)}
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

                    {/* Pagination Info */}
                    <div className="p-4 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="text-sm text-muted">
                            Mostrando <span className="font-medium text-foreground">{(currentPage - 1) * itemsPerPage + 1}</span> a <span className="font-medium text-foreground">{Math.min(currentPage * itemsPerPage, filteredPersonas.length)}</span> de <span className="font-medium text-foreground">{filteredPersonas.length}</span> personas
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                disabled={currentPage === 1}
                                className="px-3 py-1 border border-border rounded-lg text-sm hover:bg-primary/10 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                Anterior
                            </button>

                            <div className="flex items-center gap-1">
                                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                    let p = i + 1;
                                    if (totalPages > 5) {
                                        if (currentPage > 3) p = currentPage - 2 + i;
                                        if (p > totalPages) p = totalPages - (4 - i);
                                    }
                                    return (
                                        <button
                                            key={p}
                                            onClick={() => setCurrentPage(p)}
                                            className={`w-8 h-8 rounded-lg text-sm flex items-center justify-center transition-colors ${currentPage === p
                                                ? 'bg-primary text-white'
                                                : 'hover:bg-primary/10'
                                                }`}
                                        >
                                            {p}
                                        </button>
                                    );
                                })}
                            </div>

                            <button
                                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                disabled={currentPage === totalPages}
                                className="px-3 py-1 border border-border rounded-lg text-sm hover:bg-primary/10 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                Siguiente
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
                                {isEditing ? 'Editar Persona' : 'Nueva Persona'}
                            </h2>
                            <button
                                onClick={() => setShowModal(false)}
                                className="p-2 hover:bg-primary/10 rounded-lg"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-6">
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
                                        <input
                                            type="text"
                                            name="numero_documento"
                                            value={formData.numero_documento}
                                            onChange={handleChange}
                                            className="input-field"
                                            placeholder="Ingrese el número"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-2">DNI Adicional (opcional)</label>
                                        <input
                                            type="text"
                                            name="dni"
                                            value={formData.dni}
                                            onChange={handleChange}
                                            className="input-field"
                                            placeholder="DNI si aplica"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-2">País de Residencia *</label>
                                        <select
                                            name="id_pais"
                                            value={formData.id_pais}
                                            onChange={handleChange}
                                            className="input-field"
                                            required
                                        >
                                            {paises.map(p => (
                                                <option key={p.id_pais} value={p.id_pais}>{p.nombre} ({p.nacionalidad})</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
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
                                        <label className="block text-sm font-medium mb-2">Dirección Completa</label>
                                        <textarea
                                            name="direccion"
                                            value={formData.direccion}
                                            onChange={handleChange}
                                            className="input-field resize-none"
                                            rows={3}
                                            placeholder="Calle, número, distrito, provincia, departamento"
                                        />
                                    </div>
                                </div>
                            </div>

                            {error && (
                                <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm flex items-center gap-2">
                                    <AlertCircle className="w-4 h-4" />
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
            {showViewModal && selectedPersona && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
                    <div className="glass-card w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-fadeIn">
                        <div className="p-6 border-b border-border flex items-center justify-between sticky top-0 bg-background/90 backdrop-blur-sm">
                            <h2 className="text-xl font-bold">Detalle Completo de Persona</h2>
                            <button
                                onClick={() => setShowViewModal(false)}
                                className="p-2 hover:bg-primary/10 rounded-lg"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-6 space-y-6">
                            {/* Header with Avatar */}
                            <div className="flex items-center gap-4">
                                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                                    <span className="text-2xl text-white font-bold">
                                        {selectedPersona.nombres.charAt(0)}{selectedPersona.apellidos.charAt(0)}
                                    </span>
                                </div>
                                <div className="flex-1">
                                    <h3 className="text-xl font-bold">{selectedPersona.nombres} {selectedPersona.apellidos}</h3>
                                    <p className="text-primary font-mono text-sm">{selectedPersona.id_persona}</p>
                                    <div className="flex items-center gap-2 mt-2">
                                        <span className={`px-2 py-1 text-xs rounded-full ${selectedPersona.estado === 'ACTIVO'
                                            ? 'bg-green-500/20 text-green-400'
                                            : 'bg-red-500/20 text-red-400'
                                            }`}>
                                            {selectedPersona.estado}
                                        </span>
                                        {selectedPersona.genero && (
                                            <span className="px-2 py-1 text-xs rounded-full bg-secondary">
                                                {selectedPersona.genero === 'M' ? '♂ Masculino' : '♀ Femenino'}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Roles in System */}
                            {getRoles(selectedPersona).length > 0 && (
                                <div>
                                    <h4 className="font-semibold text-primary mb-3 flex items-center gap-2">
                                        <Building className="w-4 h-4" />
                                        Roles en el Sistema
                                    </h4>
                                    <div className="space-y-2">
                                        {selectedPersona.id_estudiante && (
                                            <div className="p-3 rounded-lg bg-violet-500/10 border border-violet-500/20">
                                                <div className="flex items-center gap-2">
                                                    <GraduationCap className="w-5 h-5 text-violet-400" />
                                                    <div>
                                                        <p className="font-medium text-violet-400">Estudiante</p>
                                                        <p className="text-sm text-muted">
                                                            Código: {selectedPersona.codigo_estudiante} ·
                                                            Estado: {selectedPersona.estado_estudiante}
                                                            {selectedPersona.es_internacional === 1 && ' · Internacional'}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                        {selectedPersona.id_docente && (
                                            <div className="p-3 rounded-lg bg-cyan-500/10 border border-cyan-500/20">
                                                <div className="flex items-center gap-2">
                                                    <BookOpen className="w-5 h-5 text-cyan-400" />
                                                    <div>
                                                        <p className="font-medium text-cyan-400">Docente</p>
                                                        <p className="text-sm text-muted">
                                                            Código: {selectedPersona.codigo_docente} ·
                                                            Estado: {selectedPersona.estado_docente}
                                                            {selectedPersona.especialidad && ` · ${selectedPersona.especialidad}`}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                        {selectedPersona.id_apoderado && (
                                            <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
                                                <div className="flex items-center gap-2">
                                                    <UserCheck className="w-5 h-5 text-amber-400" />
                                                    <div>
                                                        <p className="font-medium text-amber-400">Apoderado</p>
                                                        <p className="text-sm text-muted">
                                                            Parentesco: {selectedPersona.parentesco || 'No especificado'}
                                                            {selectedPersona.ocupacion && ` · Ocupación: ${selectedPersona.ocupacion}`}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Identification Info */}
                            <div>
                                <h4 className="font-semibold text-primary mb-3 flex items-center gap-2">
                                    <FileText className="w-4 h-4" />
                                    Datos de Identificación
                                </h4>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <p className="text-xs text-muted">Tipo de Documento</p>
                                        <p className="font-medium">{selectedPersona.tipo_documento}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-xs text-muted">Número de Documento</p>
                                        <p className="font-medium font-mono">{selectedPersona.numero_documento}</p>
                                    </div>
                                    {selectedPersona.dni && (
                                        <div className="space-y-1">
                                            <p className="text-xs text-muted">DNI Adicional</p>
                                            <p className="font-medium font-mono">{selectedPersona.dni}</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Personal Info */}
                            <div>
                                <h4 className="font-semibold text-primary mb-3 flex items-center gap-2">
                                    <User className="w-4 h-4" />
                                    Datos Personales
                                </h4>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <p className="text-xs text-muted">Nombres</p>
                                        <p className="font-medium">{selectedPersona.nombres}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-xs text-muted">Apellidos</p>
                                        <p className="font-medium">{selectedPersona.apellidos}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-xs text-muted">Fecha de Nacimiento</p>
                                        <p className="font-medium">
                                            {selectedPersona.fecha_nacimiento ?
                                                `${formatFecha(selectedPersona.fecha_nacimiento)} (${calcularEdad(selectedPersona.fecha_nacimiento)})` :
                                                'No registrada'}
                                        </p>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-xs text-muted">Género</p>
                                        <p className="font-medium">
                                            {selectedPersona.genero === 'M' ? 'Masculino' :
                                                selectedPersona.genero === 'F' ? 'Femenino' : 'No especificado'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Location Info */}
                            <div>
                                <h4 className="font-semibold text-primary mb-3 flex items-center gap-2">
                                    <Globe className="w-4 h-4" />
                                    Ubicación
                                </h4>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <p className="text-xs text-muted">País</p>
                                        <p className="font-medium">{selectedPersona.pais_nombre || 'Perú'}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-xs text-muted">Nacionalidad</p>
                                        <p className="font-medium">{selectedPersona.nacionalidad || 'Peruano/a'}</p>
                                    </div>
                                </div>
                                {selectedPersona.direccion && (
                                    <div className="mt-3 space-y-1">
                                        <p className="text-xs text-muted">Dirección</p>
                                        <p className="font-medium flex items-start gap-2">
                                            <MapPin className="w-4 h-4 mt-0.5 text-muted" />
                                            {selectedPersona.direccion}
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* Contact Info */}
                            <div>
                                <h4 className="font-semibold text-primary mb-3 flex items-center gap-2">
                                    <Phone className="w-4 h-4" />
                                    Datos de Contacto
                                </h4>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <p className="text-xs text-muted">Teléfono</p>
                                        <p className="font-medium flex items-center gap-2">
                                            {selectedPersona.telefono ? (
                                                <>
                                                    <Phone className="w-4 h-4" />
                                                    {selectedPersona.telefono}
                                                </>
                                            ) : 'No registrado'}
                                        </p>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-xs text-muted">Email</p>
                                        <p className="font-medium flex items-center gap-2">
                                            {selectedPersona.email ? (
                                                <>
                                                    <Mail className="w-4 h-4" />
                                                    {selectedPersona.email}
                                                </>
                                            ) : 'No registrado'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Registration Info */}
                            <div>
                                <h4 className="font-semibold text-primary mb-3 flex items-center gap-2">
                                    <Clock className="w-4 h-4" />
                                    Información de Registro
                                </h4>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <p className="text-xs text-muted">Fecha de Registro</p>
                                        <p className="font-medium">{formatFecha(selectedPersona.fecha_registro)}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-xs text-muted">ID Interno</p>
                                        <p className="font-mono text-sm">{selectedPersona.id_persona}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="pt-4 border-t border-border flex justify-end gap-3">
                                <button
                                    onClick={() => {
                                        setShowViewModal(false);
                                        handleOpenEdit(selectedPersona);
                                    }}
                                    className="btn-primary flex items-center gap-2"
                                >
                                    <Edit className="w-4 h-4" />
                                    Editar Persona
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

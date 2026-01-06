'use client';

import { useState, useEffect } from 'react';
import {
    Plus, Search, Edit, Trash2, Eye, Users, X, Save,
    MapPin, Phone, Mail, Calendar, FileText, Globe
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
    pais_nombre?: string;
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
    const [showModal, setShowModal] = useState(false);
    const [showViewModal, setShowViewModal] = useState(false);
    const [selectedPersona, setSelectedPersona] = useState<Persona | null>(null);
    const [formData, setFormData] = useState(defaultFormData);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [isEditing, setIsEditing] = useState(false);

    useEffect(() => {
        fetchPersonas();
        fetchPaises();
    }, []);

    async function fetchPersonas() {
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

    const filteredPersonas = personas.filter(p =>
        `${p.nombres} ${p.apellidos}`.toLowerCase().includes(search.toLowerCase()) ||
        p.numero_documento.includes(search) ||
        (p.email && p.email.toLowerCase().includes(search.toLowerCase()))
    );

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
        if (!confirm('¿Está seguro de eliminar esta persona?')) return;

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

    return (
        <div className="space-y-6 animate-fadeIn">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold mb-1 flex items-center gap-2">
                        <Users className="w-7 h-7 text-primary" />
                        Gestión de Personas
                    </h1>
                    <p className="text-muted">Administración de personas registradas en el sistema</p>
                </div>
                <button
                    onClick={handleOpenCreate}
                    className="btn-primary flex items-center gap-2"
                >
                    <Plus className="w-4 h-4" />
                    Nueva Persona
                </button>
            </div>

            {/* Search & Stats */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
                <div className="lg:col-span-3 glass-card p-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                        <input
                            type="search"
                            placeholder="Buscar por nombre, documento o email..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="input-field pl-10 w-full"
                        />
                    </div>
                </div>
                <div className="glass-card p-4 flex items-center justify-between">
                    <span className="text-muted text-sm">Total registros</span>
                    <span className="text-2xl font-bold text-primary">{personas.length}</span>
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
                                <th>País</th>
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
                            ) : filteredPersonas.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="text-center py-8 text-muted">
                                        No se encontraron personas
                                    </td>
                                </tr>
                            ) : (
                                filteredPersonas.map((persona) => (
                                    <tr key={persona.id_persona}>
                                        <td>
                                            <span className="font-mono text-xs text-primary">
                                                {persona.id_persona}
                                            </span>
                                        </td>
                                        <td>
                                            <div>
                                                <p className="font-medium">{persona.apellidos}, {persona.nombres}</p>
                                                <p className="text-xs text-muted">
                                                    {persona.genero === 'M' ? '♂ Masculino' : persona.genero === 'F' ? '♀ Femenino' : 'Sin especificar'}
                                                </p>
                                            </div>
                                        </td>
                                        <td>
                                            <div className="flex items-center gap-2">
                                                <FileText className="w-4 h-4 text-muted" />
                                                <div>
                                                    <p className="text-sm font-medium">{persona.numero_documento}</p>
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
                                                <span>{persona.pais_nombre || 'Perú'}</span>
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
                <div className="p-4 border-t border-border flex items-center justify-between">
                    <p className="text-sm text-muted">
                        Mostrando {filteredPersonas.length} de {personas.length} personas
                    </p>
                </div>
            </div>

            {/* Create/Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
                    <div className="glass-card w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-fadeIn">
                        <div className="p-6 border-b border-border flex items-center justify-between">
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
                                        <label className="block text-sm font-medium mb-2">DNI (opcional)</label>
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
                                        <label className="block text-sm font-medium mb-2">País *</label>
                                        <select
                                            name="id_pais"
                                            value={formData.id_pais}
                                            onChange={handleChange}
                                            className="input-field"
                                            required
                                        >
                                            {paises.map(p => (
                                                <option key={p.id_pais} value={p.id_pais}>{p.nombre}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            </div>

                            {/* Datos Personales */}
                            <div>
                                <h3 className="text-sm font-semibold text-primary mb-4 flex items-center gap-2">
                                    <Users className="w-4 h-4" />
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

            {/* View Modal */}
            {showViewModal && selectedPersona && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
                    <div className="glass-card w-full max-w-lg animate-fadeIn">
                        <div className="p-6 border-b border-border flex items-center justify-between">
                            <h2 className="text-xl font-bold">Detalle de Persona</h2>
                            <button
                                onClick={() => setShowViewModal(false)}
                                className="p-2 hover:bg-primary/10 rounded-lg"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-6 space-y-4">
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                                    <span className="text-2xl text-white font-bold">
                                        {selectedPersona.nombres.charAt(0)}{selectedPersona.apellidos.charAt(0)}
                                    </span>
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold">{selectedPersona.nombres} {selectedPersona.apellidos}</h3>
                                    <p className="text-muted text-sm">{selectedPersona.id_persona}</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 pt-4">
                                <div className="space-y-1">
                                    <p className="text-xs text-muted">Documento</p>
                                    <p className="font-medium">{selectedPersona.tipo_documento}: {selectedPersona.numero_documento}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs text-muted">País</p>
                                    <p className="font-medium">{selectedPersona.pais_nombre || 'Perú'}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs text-muted">Género</p>
                                    <p className="font-medium">{selectedPersona.genero === 'M' ? 'Masculino' : selectedPersona.genero === 'F' ? 'Femenino' : 'No especificado'}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs text-muted">Fecha de Nacimiento</p>
                                    <p className="font-medium">{selectedPersona.fecha_nacimiento || 'No registrada'}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs text-muted">Email</p>
                                    <p className="font-medium">{selectedPersona.email || 'No registrado'}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs text-muted">Teléfono</p>
                                    <p className="font-medium">{selectedPersona.telefono || 'No registrado'}</p>
                                </div>
                            </div>

                            {selectedPersona.direccion && (
                                <div className="pt-4 border-t border-border">
                                    <p className="text-xs text-muted mb-1">Dirección</p>
                                    <p className="font-medium flex items-start gap-2">
                                        <MapPin className="w-4 h-4 mt-0.5 text-muted" />
                                        {selectedPersona.direccion}
                                    </p>
                                </div>
                            )}

                            <div className="pt-4 border-t border-border flex justify-end gap-3">
                                <button
                                    onClick={() => {
                                        setShowViewModal(false);
                                        handleOpenEdit(selectedPersona);
                                    }}
                                    className="btn-primary flex items-center gap-2"
                                >
                                    <Edit className="w-4 h-4" />
                                    Editar
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

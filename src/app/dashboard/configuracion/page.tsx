'use client';

import { useState, useEffect } from 'react';
import {
    Settings, Users, Calendar, Shield, Database,
    Plus, Search, Edit, Lock, Power, Save, X, Download, Link as LinkIcon
} from 'lucide-react';

interface Usuario {
    id_usuario: string;
    username: string;
    rol_nombre: string;
    persona_nombre: string;
    estado: string;
    last_login?: string;
}

interface AnoEscolar {
    id_ano_escolar: string;
    nombre: string;
    fecha_inicio: string;
    fecha_fin: string;
    estado: string;
}

interface Rol {
    id_rol: string;
    nombre: string;
    nivel_acceso: number;
}

export default function ConfiguracionPage() {
    const [activeTab, setActiveTab] = useState('usuarios');

    return (
        <div className="space-y-6 animate-fadeIn">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold mb-1 flex items-center gap-2">
                    <Settings className="w-7 h-7 text-primary" />
                    Configuración del Sistema
                </h1>
                <p className="text-muted">Gestión de usuarios, años escolares y respaldos</p>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 border-b border-border">
                <TabButton
                    active={activeTab === 'usuarios'}
                    onClick={() => setActiveTab('usuarios')}
                    icon={<Users className="w-4 h-4" />}
                    label="Usuarios"
                />
                <TabButton
                    active={activeTab === 'anos'}
                    onClick={() => setActiveTab('anos')}
                    icon={<Calendar className="w-4 h-4" />}
                    label="Años Escolares"
                />
                <TabButton
                    active={activeTab === 'roles'}
                    onClick={() => setActiveTab('roles')}
                    icon={<Shield className="w-4 h-4" />}
                    label="Roles y Permisos"
                />
                <TabButton
                    active={activeTab === 'sistema'}
                    onClick={() => setActiveTab('sistema')}
                    icon={<Database className="w-4 h-4" />}
                    label="Sistema"
                />
            </div>

            {/* Content */}
            <div className="min-h-[400px]">
                {activeTab === 'usuarios' && <UsuariosTab />}
                {activeTab === 'anos' && <AnosTab />}
                {activeTab === 'roles' && <RolesTab />}
                {activeTab === 'sistema' && <SistemaTab />}
            </div>
        </div>
    );
}

function TabButton({ active, onClick, icon, label }: any) {
    return (
        <button
            onClick={onClick}
            className={`px-4 py-3 flex items-center gap-2 border-b-2 transition-colors ${active
                ? 'border-primary text-primary font-medium'
                : 'border-transparent text-muted hover:text-foreground'
                }`}
        >
            {icon}
            {label}
        </button>
    );
}

/* --- USUARIOS TAB --- */
function UsuariosTab() {
    const [usuarios, setUsuarios] = useState<Usuario[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [newUser, setNewUser] = useState({ username: '', password: '', id_persona: '', id_rol: '' });
    const [personaSearch, setPersonaSearch] = useState('');
    const [searchResults, setSearchResults] = useState<any[]>([]);
    const [selectedPersona, setSelectedPersona] = useState<any>(null);
    const [showLinkModal, setShowLinkModal] = useState(false);
    const [linkingUser, setLinkingUser] = useState<any>(null);

    useEffect(() => {
        fetchUsuarios();
    }, []);

    async function fetchUsuarios() {
        try {
            const res = await fetch('/api/usuarios');
            if (res.ok) setUsuarios(await res.json());
        } catch (e) { console.error(e); }
        finally { setLoading(false); }
    }

    const toggleEstado = async (id: string, current: string) => {
        try {
            await fetch(`/api/usuarios/${id}/estado`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ estado: current === 'ACTIVO' ? 'INACTIVO' : 'ACTIVO' })
            });
            fetchUsuarios();
        } catch (e) {
            alert('Error updating user');
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Administración de Usuarios</h3>
                {/* Simplified for demo: no create user modal implemented here to save context space, assume seed data or future impl */}
                <button
                    onClick={() => setShowModal(true)}
                    className="btn-primary flex items-center gap-2"
                >
                    <Plus className="w-4 h-4" /> Nuevo Usuario
                </button>
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
                    <div className="glass-card w-full max-w-md animate-fadeIn">
                        <div className="flex justify-between items-center p-4 border-b border-border">
                            <h3 className="font-bold text-lg">Nuevo Usuario</h3>
                            <button onClick={() => setShowModal(false)} className="text-muted hover:text-foreground">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={(e) => {
                            e.preventDefault();
                            if (!newUser.username || !newUser.password || !newUser.id_rol) {
                                alert('Completa los campos requeridos');
                                return;
                            }
                            fetch('/api/usuarios', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify(newUser)
                            })
                                .then(async res => {
                                    if (res.ok) {
                                        setShowModal(false);
                                        setNewUser({ username: '', password: '', id_persona: '', id_rol: '' });
                                        fetchUsuarios();
                                    } else {
                                        const err = await res.json();
                                        alert(err.error || 'Error al crear usuario');
                                    }
                                })
                                .catch(() => alert('Error de conexión'));
                        }} className="p-4 space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">Usuario *</label>
                                <input
                                    className="input-field w-full"
                                    value={newUser.username}
                                    onChange={e => setNewUser({ ...newUser, username: e.target.value })}
                                    placeholder="ej. jdoe"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Contraseña *</label>
                                <input
                                    type="password"
                                    className="input-field w-full"
                                    value={newUser.password}
                                    onChange={e => setNewUser({ ...newUser, password: e.target.value })}
                                    placeholder="******"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Rol *</label>
                                <select
                                    className="input-field w-full"
                                    value={newUser.id_rol}
                                    onChange={e => setNewUser({ ...newUser, id_rol: e.target.value })}
                                    required
                                >
                                    <option value="">Seleccionar rol...</option>
                                    <option value="ROL-0001">Administrador</option>
                                    <option value="ROL-0002">Director</option>
                                    <option value="ROL-0003">Docente</option>
                                    <option value="ROL-0004">Secretaria</option>
                                    <option value="ROL-0006">Estudiante</option>
                                </select>
                            </div>

                            {/* Persona Search */}
                            <div>
                                <label className="block text-sm font-medium mb-1">Vincular Persona (Opcional)</label>
                                {selectedPersona ? (
                                    <div className="flex items-center justify-between p-2 bg-primary/10 rounded-lg border border-primary/20">
                                        <div>
                                            <p className="font-bold text-sm">{selectedPersona.nombres} {selectedPersona.apellidos}</p>
                                            <p className="text-xs text-muted">{selectedPersona.tipo_vinculo} - {selectedPersona.numero_documento}</p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSelectedPersona(null);
                                                setNewUser({ ...newUser, id_persona: '' });
                                                setPersonaSearch('');
                                            }}
                                            className="text-muted hover:text-red-400"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>
                                ) : (
                                    <div className="relative">
                                        <div className="relative">
                                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                                            <input
                                                className="input-field w-full pl-9"
                                                placeholder="Buscar por nombre o DNI..."
                                                value={personaSearch}
                                                onChange={(e) => {
                                                    const val = e.target.value;
                                                    setPersonaSearch(val);
                                                    if (val.length > 2) {
                                                        fetch(`/api/personas/buscar?query=${val}`)
                                                            .then(res => res.json())
                                                            .then(setSearchResults)
                                                            .catch(console.error);
                                                    } else {
                                                        setSearchResults([]);
                                                    }
                                                }}
                                            />
                                        </div>
                                        {searchResults.length > 0 && (
                                            <div className="absolute top-full left-0 right-0 bg-background border border-border mt-1 rounded-lg shadow-xl z-50 max-h-48 overflow-y-auto">
                                                {searchResults.map(p => (
                                                    <button
                                                        key={p.id_persona}
                                                        type="button"
                                                        className="w-full text-left p-2 hover:bg-secondary text-sm flex justify-between items-center border-b border-border/50 last:border-0"
                                                        onClick={() => {
                                                            setSelectedPersona(p);
                                                            setNewUser({ ...newUser, id_persona: p.id_persona });
                                                            setSearchResults([]);
                                                        }}
                                                    >
                                                        <span>{p.nombres} {p.apellidos}</span>
                                                        <span className="text-xs text-muted bg-secondary px-2 py-0.5 rounded">{p.tipo_vinculo}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 hover:bg-secondary rounded-lg">
                                    Cancelar
                                </button>
                                <button type="submit" className="btn-primary">
                                    Crear Usuario
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="glass-card overflow-hidden">
                <table className="w-full">
                    <thead className="bg-secondary/30 text-left">
                        <tr>
                            <th className="p-4">Usuario</th>
                            <th className="p-4">Rol</th>
                            <th className="p-4">Persona Vinculada</th>
                            <th className="p-4">Estado</th>
                            <th className="p-4 text-right">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {usuarios.map(u => (
                            <tr key={u.id_usuario} className="border-b border-border/50 hover:bg-secondary/20">
                                <td className="p-4 font-medium">{u.username}</td>
                                <td className="p-4"><span className="px-2 py-1 rounded bg-secondary text-xs">{u.rol_nombre}</span></td>
                                <td className="p-4 text-muted">{u.persona_nombre || '-'}</td>
                                <td className="p-4">
                                    <span className={`px-2 py-1 rounded-full text-xs ${u.estado === 'ACTIVO' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                                        }`}>
                                        {u.estado}
                                    </span>
                                </td>
                                <td className="p-4 text-right">
                                    <button
                                        onClick={() => toggleEstado(u.id_usuario, u.estado)}
                                        className="p-2 hover:bg-secondary rounded-lg text-muted hover:text-foreground"
                                        title={u.estado === 'ACTIVO' ? 'Desactivar' : 'Activar'}
                                    >
                                        <Power className="w-4 h-4" />
                                    </button>
                                    {!u.persona_nombre || u.persona_nombre === 'Sin vincular' ? (
                                        <button
                                            onClick={() => {
                                                setLinkingUser(u);
                                                setSelectedPersona(null);
                                                setPersonaSearch('');
                                                setShowLinkModal(true);
                                            }}
                                            className="p-2 hover:bg-secondary rounded-lg text-muted hover:text-blue-400"
                                            title="Vincular Persona"
                                        >
                                            <LinkIcon className="w-4 h-4" />
                                        </button>
                                    ) : null}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {/* Link Persona Modal */}
            {showLinkModal && linkingUser && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
                    <div className="glass-card w-full max-w-md animate-fadeIn">
                        <div className="flex justify-between items-center p-4 border-b border-border">
                            <h3 className="font-bold text-lg">Vincular Persona a {linkingUser.username}</h3>
                            <button onClick={() => setShowLinkModal(false)} className="text-muted hover:text-foreground">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="p-4 space-y-4">
                            <p className="text-sm text-muted">Busca y selecciona una persona para vincular a este usuario.</p>
                            {/* Persona Search Logic (Reused) */}
                            <div>
                                {selectedPersona ? (
                                    <div className="flex items-center justify-between p-2 bg-primary/10 rounded-lg border border-primary/20">
                                        <div>
                                            <p className="font-bold text-sm">{selectedPersona.nombres} {selectedPersona.apellidos}</p>
                                            <p className="text-xs text-muted">{selectedPersona.tipo_vinculo} - {selectedPersona.numero_documento}</p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSelectedPersona(null);
                                                setPersonaSearch('');
                                            }}
                                            className="text-muted hover:text-red-400"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>
                                ) : (
                                    <div className="relative">
                                        <div className="relative">
                                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                                            <input
                                                className="input-field w-full pl-9"
                                                placeholder="Buscar por nombre o DNI..."
                                                value={personaSearch}
                                                onChange={(e) => {
                                                    const val = e.target.value;
                                                    setPersonaSearch(val);
                                                    if (val.length > 2) {
                                                        fetch(`/api/personas/buscar?query=${val}`)
                                                            .then(res => res.json())
                                                            .then(setSearchResults)
                                                            .catch(console.error);
                                                    } else {
                                                        setSearchResults([]);
                                                    }
                                                }}
                                            />
                                        </div>
                                        {searchResults.length > 0 && (
                                            <div className="absolute top-full left-0 right-0 bg-background border border-border mt-1 rounded-lg shadow-xl z-50 max-h-48 overflow-y-auto">
                                                {searchResults.map(p => (
                                                    <button
                                                        key={p.id_persona}
                                                        type="button"
                                                        className="w-full text-left p-2 hover:bg-secondary text-sm flex justify-between items-center border-b border-border/50 last:border-0"
                                                        onClick={() => {
                                                            setSelectedPersona(p);
                                                            setSearchResults([]);
                                                        }}
                                                    >
                                                        <span>{p.nombres} {p.apellidos}</span>
                                                        <span className="text-xs text-muted bg-secondary px-2 py-0.5 rounded">{p.tipo_vinculo}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            <div className="flex justify-end gap-2 pt-4">
                                <button onClick={() => setShowLinkModal(false)} className="px-4 py-2 hover:bg-secondary rounded-lg">
                                    Cancelar
                                </button>
                                <button
                                    onClick={() => {
                                        if (!selectedPersona) return;
                                        fetch(`/api/usuarios/${linkingUser.id_usuario}`, {
                                            method: 'PATCH',
                                            headers: { 'Content-Type': 'application/json' },
                                            body: JSON.stringify({ id_persona: selectedPersona.id_persona })
                                        })
                                            .then(res => {
                                                if (res.ok) {
                                                    setShowLinkModal(false);
                                                    fetchUsuarios();
                                                } else {
                                                    alert('Error al vincular');
                                                }
                                            });
                                    }}
                                    className="btn-primary"
                                    disabled={!selectedPersona}
                                >
                                    Guardar Vinculación
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

/* --- AÑOS ESCOLARES TAB --- */
function AnosTab() {
    const [anos, setAnos] = useState<AnoEscolar[]>([]);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({ nombre: '', fecha_inicio: '', fecha_fin: '' });

    useEffect(() => {
        fetchAnos();
    }, []);

    async function fetchAnos() {
        const res = await fetch('/api/anos');
        if (res.ok) setAnos(await res.json());
    }

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        const res = await fetch('/api/anos', {
            method: 'POST',
            body: JSON.stringify(formData)
        });
        if (res.ok) {
            setShowModal(false);
            fetchAnos();
        } else {
            alert('Error creando año escolar');
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Años Escolares</h3>
                <button
                    onClick={() => setShowModal(true)}
                    className="btn-primary flex items-center gap-2"
                >
                    <Plus className="w-4 h-4" /> Nuevo Año
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {anos.map(ano => (
                    <div key={ano.id_ano_escolar} className="glass-card p-4 flex items-center justify-between">
                        <div>
                            <h4 className="font-bold text-xl mb-1">{ano.nombre}</h4>
                            <p className="text-sm text-muted">
                                {ano.fecha_inicio} - {ano.fecha_fin}
                            </p>
                        </div>
                        <div className="text-right">
                            <span className={`px-3 py-1 rounded-full text-xs font-bold ${ano.estado === 'EN_CURSO' ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'
                                }`}>
                                {ano.estado}
                            </span>
                        </div>
                    </div>
                ))}
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
                    <div className="glass-card w-full max-w-sm">
                        <h2 className="text-lg font-bold mb-4 p-4 border-b">Nuevo Año Escolar</h2>
                        <form onSubmit={handleCreate} className="p-4 space-y-4">
                            <input
                                className="input-field w-full"
                                placeholder="Nombre (ej. 2025)"
                                value={formData.nombre}
                                onChange={e => setFormData({ ...formData, nombre: e.target.value })}
                                required
                            />
                            <div className="grid grid-cols-2 gap-2">
                                <input
                                    type="date"
                                    className="input-field"
                                    value={formData.fecha_inicio}
                                    onChange={e => setFormData({ ...formData, fecha_inicio: e.target.value })}
                                    required
                                />
                                <input
                                    type="date"
                                    className="input-field"
                                    value={formData.fecha_fin}
                                    onChange={e => setFormData({ ...formData, fecha_fin: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="flex justify-end gap-2">
                                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border rounded">Cancelar</button>
                                <button type="submit" className="btn-primary">Guardar</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

/* --- ROLES TAB --- */
function RolesTab() {
    const [roles, setRoles] = useState<Rol[]>([]);

    useEffect(() => {
        fetch('/api/roles').then(r => r.json()).then(setRoles);
    }, []);

    return (
        <div className="space-y-4">
            <h3 className="text-lg font-semibold">Roles y Niveles de Acceso</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {roles.map(rol => (
                    <div key={rol.id_rol} className="glass-card p-4 border-l-4 border-primary/50">
                        <div className="flex items-center gap-3 mb-2">
                            <Shield className="w-5 h-5 text-primary" />
                            <h4 className="font-bold">{rol.nombre}</h4>
                        </div>
                        <p className="text-sm text-muted">Nivel de Acceso: {rol.nivel_acceso}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}

/* --- SISTEMA TAB --- */
function SistemaTab() {
    const handleBackup = () => {
        window.location.href = '/api/config/backup';
    };

    return (
        <div className="space-y-6">
            <div className="glass-card p-6">
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                    <Database className="w-5 h-5 text-primary" />
                    Base de Datos
                </h3>
                <p className="text-muted mb-6">
                    Descarga una copia completa de la base de datos SQLite actual.
                    Se recomienda realizar copias de seguridad periódicamente.
                </p>

                <button
                    onClick={handleBackup}
                    className="btn-primary flex items-center gap-2"
                >
                    <Download className="w-4 h-4" />
                    Descargar Respaldo (.db)
                </button>
            </div>

            <div className="glass-card p-6 border border-red-500/30">
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-red-400">
                    <AlertTriangle className="w-5 h-5" />
                    Zona de Peligro
                </h3>
                <p className="text-muted mb-4 text-sm">
                    Acciones irreversibles que pueden afectar la integridad del sistema.
                </p>
                <button
                    disabled
                    className="px-4 py-2 bg-red-500/10 text-red-400 rounded-lg opacity-50 cursor-not-allowed flex items-center gap-2"
                >
                    <Trash2 className="w-4 h-4" />
                    Restablecer Sistema (No disponible)
                </button>
            </div>
        </div>
    );
}

import { AlertTriangle, Trash2 } from 'lucide-react';

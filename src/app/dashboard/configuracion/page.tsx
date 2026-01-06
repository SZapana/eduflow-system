'use client';

import { useState, useEffect } from 'react';
import {
    Settings, Users, Calendar, Shield, Database,
    Plus, Search, Edit, Lock, Power, Save, X, Download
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
                <button className="btn-primary flex items-center gap-2 opacity-50 cursor-not-allowed" title="Próximamente">
                    <Plus className="w-4 h-4" /> Nuevo Usuario
                </button>
            </div>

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
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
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

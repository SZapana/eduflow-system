'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
    User, GraduationCap, Users, BookOpen, Calendar, DollarSign,
    CheckCircle, XCircle, Clock, AlertTriangle, Globe, Phone, Mail,
    MapPin, ArrowLeft, FileText, BarChart3, Plane, Building
} from 'lucide-react';

interface PerfilEstudiante {
    estudiante: {
        id_estudiante: string;
        codigo_estudiante: string;
        nombres: string;
        apellidos: string;
        numero_documento: string;
        tipo_documento: string;
        email: string | null;
        telefono: string | null;
        direccion: string | null;
        fecha_nacimiento: string | null;
        genero: string | null;
        es_internacional: number;
        estado: string;
        fecha_ingreso: string;
        pais_residencia: string | null;
        nacionalidad_residencia: string | null;
    };
    matricula: {
        id_matricula: string;
        seccion_codigo: string;
        grado_nombre: string;
        nivel_nombre: string;
        ano_escolar: string;
        fecha_matricula: string;
        estado: string;
    } | null;
    apoderados: {
        id_apoderado: string;
        nombres: string;
        apellidos: string;
        parentesco: string;
        telefono: string | null;
        email: string | null;
        ocupacion: string | null;
        es_principal: number;
    }[];
    docentes: {
        id_docente: string;
        nombres: string;
        apellidos: string;
        especialidad: string;
        curso_nombre: string;
    }[];
    calificaciones: {
        lista: { valor: number; nombre_evaluacion: string; periodo_nombre: string }[];
        porPeriodo: { nombre: string; calificaciones: { valor: number; nombre_evaluacion: string }[]; promedio: number }[];
        estadisticas: { total: number; promedioGeneral: number };
    };
    asistencia: {
        ultimas: { fecha: string; estado: string; curso_nombre: string; dia_nombre: string }[];
        estadisticas: { total: number; presente: number; tardanza: number; falta: number; justificado: number; porcentajeAsistencia: number };
    };
    pagos: {
        obligaciones: { id_obligacion: string; concepto_nombre: string; monto_original: number; monto_pendiente: number; estado: string }[];
        estadisticas: { totalDeuda: number; totalPagado: number; obligacionesPendientes: number; alDia: boolean };
    };
    infoMigratoria: {
        tipo_visa: string | null;
        numero_visa: string | null;
        fecha_expiracion_visa: string | null;
        institucion_procedencia: string | null;
        pais_procedencia_nombre: string | null;
    } | null;
    horario: {
        dia_nombre: string;
        dia_orden: number;
        hora_inicio: string;
        hora_fin: string;
        curso_nombre: string;
        docente_nombres: string;
        docente_apellidos: string;
        ambiente_nombre: string;
    }[];
}

type TabType = 'resumen' | 'academico' | 'asistencia' | 'pagos' | 'apoderados' | 'horario';

export default function PerfilEstudiantePage() {
    const params = useParams();
    const router = useRouter();
    const [perfil, setPerfil] = useState<PerfilEstudiante | null>(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<TabType>('resumen');

    useEffect(() => {
        if (params.id) {
            fetchPerfil();
        }
    }, [params.id]);

    async function fetchPerfil() {
        try {
            const res = await fetch(`/api/estudiantes/${params.id}/perfil`);
            if (res.ok) {
                setPerfil(await res.json());
            }
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
            </div>
        );
    }

    if (!perfil) {
        return (
            <div className="text-center p-12">
                <User className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p className="text-muted">Estudiante no encontrado</p>
            </div>
        );
    }

    const { estudiante, matricula, apoderados, docentes, calificaciones, asistencia, pagos, infoMigratoria, horario } = perfil;

    const tabs = [
        { id: 'resumen', label: 'Resumen', icon: User },
        { id: 'academico', label: 'Académico', icon: BookOpen },
        { id: 'asistencia', label: 'Asistencia', icon: CheckCircle },
        { id: 'pagos', label: 'Pagos', icon: DollarSign },
        { id: 'apoderados', label: 'Apoderados', icon: Users },
        { id: 'horario', label: 'Horario', icon: Calendar },
    ];

    // Agrupar horario por día
    const horarioPorDia: Record<string, typeof horario> = {};
    for (const h of horario) {
        if (!horarioPorDia[h.dia_nombre]) horarioPorDia[h.dia_nombre] = [];
        horarioPorDia[h.dia_nombre].push(h);
    }

    return (
        <div className="space-y-6">
            {/* Header con foto y datos principales */}
            <div className="glass-card p-6">
                <div className="flex items-start gap-6">
                    <button onClick={() => router.back()} className="p-2 hover:bg-primary/10 rounded-lg">
                        <ArrowLeft className="w-5 h-5" />
                    </button>

                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-primary/50 flex items-center justify-center text-2xl font-bold text-white">
                        {estudiante.nombres.charAt(0)}{estudiante.apellidos.charAt(0)}
                    </div>

                    <div className="flex-1">
                        <div className="flex items-center gap-3 mb-1">
                            <h1 className="text-2xl font-bold">{estudiante.apellidos}, {estudiante.nombres}</h1>
                            {estudiante.es_internacional === 1 && (
                                <span className="px-2 py-0.5 bg-blue-500/20 text-blue-400 text-xs rounded-full flex items-center gap-1">
                                    <Globe className="w-3 h-3" /> Internacional
                                </span>
                            )}
                            <span className={`px-2 py-0.5 text-xs rounded-full ${estudiante.estado === 'MATRICULADO' ? 'bg-green-500/20 text-green-400' :
                                    estudiante.estado === 'RETIRADO' ? 'bg-red-500/20 text-red-400' :
                                        'bg-yellow-500/20 text-yellow-400'
                                }`}>
                                {estudiante.estado}
                            </span>
                        </div>
                        <p className="text-muted flex items-center gap-4">
                            <span className="flex items-center gap-1"><FileText className="w-4 h-4" /> {estudiante.codigo_estudiante}</span>
                            <span className="flex items-center gap-1"><User className="w-4 h-4" /> {estudiante.tipo_documento}: {estudiante.numero_documento}</span>
                        </p>
                        {matricula && (
                            <p className="text-sm mt-2 flex items-center gap-2">
                                <GraduationCap className="w-4 h-4 text-primary" />
                                <span className="font-medium">{matricula.grado_nombre}</span>
                                <span className="text-muted">• Sección {matricula.seccion_codigo}</span>
                                <span className="text-muted">• {matricula.ano_escolar}</span>
                            </p>
                        )}
                    </div>

                    <div className="text-right">
                        <div className="space-y-1 text-sm">
                            {estudiante.email && (
                                <p className="flex items-center gap-2 justify-end text-muted">
                                    <Mail className="w-4 h-4" /> {estudiante.email}
                                </p>
                            )}
                            {estudiante.telefono && (
                                <p className="flex items-center gap-2 justify-end text-muted">
                                    <Phone className="w-4 h-4" /> {estudiante.telefono}
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <div className="glass-card p-4">
                    <p className="text-xs text-muted mb-1">Promedio General</p>
                    <p className={`text-2xl font-bold ${calificaciones.estadisticas.promedioGeneral >= 14 ? 'text-green-400' : calificaciones.estadisticas.promedioGeneral >= 11 ? 'text-yellow-400' : 'text-red-400'}`}>
                        {calificaciones.estadisticas.promedioGeneral || '-'}
                    </p>
                </div>
                <div className="glass-card p-4">
                    <p className="text-xs text-muted mb-1">% Asistencia</p>
                    <p className={`text-2xl font-bold ${asistencia.estadisticas.porcentajeAsistencia >= 90 ? 'text-green-400' : asistencia.estadisticas.porcentajeAsistencia >= 75 ? 'text-yellow-400' : 'text-red-400'}`}>
                        {asistencia.estadisticas.porcentajeAsistencia}%
                    </p>
                </div>
                <div className="glass-card p-4">
                    <p className="text-xs text-muted mb-1">Calificaciones</p>
                    <p className="text-2xl font-bold text-primary">{calificaciones.estadisticas.total}</p>
                </div>
                <div className="glass-card p-4">
                    <p className="text-xs text-muted mb-1">Deuda Pendiente</p>
                    <p className={`text-2xl font-bold ${pagos.estadisticas.alDia ? 'text-green-400' : 'text-red-400'}`}>
                        S/ {pagos.estadisticas.totalDeuda.toFixed(2)}
                    </p>
                </div>
                <div className="glass-card p-4">
                    <p className="text-xs text-muted mb-1">Docentes</p>
                    <p className="text-2xl font-bold text-primary">{docentes.length}</p>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 bg-background/50 p-1 rounded-xl overflow-x-auto">
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as TabType)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${activeTab === tab.id
                                ? 'bg-primary text-white'
                                : 'hover:bg-primary/10'
                            }`}
                    >
                        <tab.icon className="w-4 h-4" />
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            <div className="glass-card p-6">
                {activeTab === 'resumen' && (
                    <div className="grid md:grid-cols-2 gap-6">
                        {/* Datos Personales */}
                        <div>
                            <h3 className="font-semibold mb-4 flex items-center gap-2">
                                <User className="w-5 h-5 text-primary" /> Datos Personales
                            </h3>
                            <div className="space-y-3 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-muted">Fecha de nacimiento</span>
                                    <span>{estudiante.fecha_nacimiento || '-'}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted">Género</span>
                                    <span>{estudiante.genero === 'M' ? 'Masculino' : estudiante.genero === 'F' ? 'Femenino' : '-'}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted">Nacionalidad</span>
                                    <span>{estudiante.nacionalidad_residencia || '-'}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted">Dirección</span>
                                    <span className="text-right max-w-[200px]">{estudiante.direccion || '-'}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted">Ingreso</span>
                                    <span>{estudiante.fecha_ingreso}</span>
                                </div>
                            </div>
                        </div>

                        {/* Apoderado Principal */}
                        <div>
                            <h3 className="font-semibold mb-4 flex items-center gap-2">
                                <Users className="w-5 h-5 text-primary" /> Apoderado Principal
                            </h3>
                            {apoderados.length > 0 ? (
                                <div className="space-y-3 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-muted">Nombre</span>
                                        <span>{apoderados[0].nombres} {apoderados[0].apellidos}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted">Parentesco</span>
                                        <span>{apoderados[0].parentesco}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted">Teléfono</span>
                                        <span>{apoderados[0].telefono || '-'}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted">Email</span>
                                        <span>{apoderados[0].email || '-'}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted">Ocupación</span>
                                        <span>{apoderados[0].ocupacion || '-'}</span>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-muted text-sm">Sin apoderado registrado</p>
                            )}
                        </div>

                        {/* Info Migratoria */}
                        {infoMigratoria && (
                            <div className="md:col-span-2">
                                <h3 className="font-semibold mb-4 flex items-center gap-2">
                                    <Plane className="w-5 h-5 text-blue-400" /> Información Migratoria
                                </h3>
                                <div className="grid md:grid-cols-4 gap-4 text-sm">
                                    <div>
                                        <p className="text-muted">Tipo Visa</p>
                                        <p>{infoMigratoria.tipo_visa || '-'}</p>
                                    </div>
                                    <div>
                                        <p className="text-muted">Número Visa</p>
                                        <p>{infoMigratoria.numero_visa || '-'}</p>
                                    </div>
                                    <div>
                                        <p className="text-muted">País Procedencia</p>
                                        <p>{infoMigratoria.pais_procedencia_nombre || '-'}</p>
                                    </div>
                                    <div>
                                        <p className="text-muted">Institución Origen</p>
                                        <p>{infoMigratoria.institucion_procedencia || '-'}</p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'academico' && (
                    <div className="space-y-6">
                        <h3 className="font-semibold flex items-center gap-2">
                            <BarChart3 className="w-5 h-5 text-primary" /> Calificaciones por Periodo
                        </h3>
                        {calificaciones.porPeriodo.length > 0 ? (
                            <div className="space-y-4">
                                {calificaciones.porPeriodo.map(periodo => (
                                    <div key={periodo.nombre} className="border border-border rounded-lg p-4">
                                        <div className="flex justify-between items-center mb-3">
                                            <h4 className="font-medium">{periodo.nombre}</h4>
                                            <span className={`px-2 py-1 rounded-full text-sm ${periodo.promedio >= 14 ? 'bg-green-500/20 text-green-400' : periodo.promedio >= 11 ? 'bg-yellow-500/20 text-yellow-400' : 'bg-red-500/20 text-red-400'}`}>
                                                Promedio: {periodo.promedio.toFixed(1)}
                                            </span>
                                        </div>
                                        <div className="grid md:grid-cols-3 gap-2">
                                            {periodo.calificaciones.map((cal, idx) => (
                                                <div key={idx} className="flex justify-between text-sm bg-background/50 p-2 rounded">
                                                    <span className="text-muted">{cal.nombre_evaluacion}</span>
                                                    <span className={`font-bold ${cal.valor >= 14 ? 'text-green-400' : cal.valor >= 11 ? 'text-yellow-400' : 'text-red-400'}`}>
                                                        {cal.valor}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-muted">No hay calificaciones registradas</p>
                        )}

                        <h3 className="font-semibold flex items-center gap-2 mt-6">
                            <GraduationCap className="w-5 h-5 text-primary" /> Docentes
                        </h3>
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
                            {docentes.map(d => (
                                <div key={d.id_docente + d.curso_nombre} className="flex items-center gap-3 p-3 bg-background/50 rounded-lg">
                                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center font-bold text-sm">
                                        {d.nombres.charAt(0)}{d.apellidos.charAt(0)}
                                    </div>
                                    <div>
                                        <p className="font-medium text-sm">{d.apellidos}, {d.nombres}</p>
                                        <p className="text-xs text-muted">{d.curso_nombre}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {activeTab === 'asistencia' && (
                    <div className="space-y-6">
                        <div className="grid grid-cols-5 gap-4">
                            <div className="p-4 bg-green-500/10 rounded-lg text-center">
                                <CheckCircle className="w-6 h-6 mx-auto mb-2 text-green-400" />
                                <p className="text-2xl font-bold text-green-400">{asistencia.estadisticas.presente}</p>
                                <p className="text-xs text-muted">Presente</p>
                            </div>
                            <div className="p-4 bg-yellow-500/10 rounded-lg text-center">
                                <Clock className="w-6 h-6 mx-auto mb-2 text-yellow-400" />
                                <p className="text-2xl font-bold text-yellow-400">{asistencia.estadisticas.tardanza}</p>
                                <p className="text-xs text-muted">Tardanza</p>
                            </div>
                            <div className="p-4 bg-red-500/10 rounded-lg text-center">
                                <XCircle className="w-6 h-6 mx-auto mb-2 text-red-400" />
                                <p className="text-2xl font-bold text-red-400">{asistencia.estadisticas.falta}</p>
                                <p className="text-xs text-muted">Falta</p>
                            </div>
                            <div className="p-4 bg-blue-500/10 rounded-lg text-center">
                                <AlertTriangle className="w-6 h-6 mx-auto mb-2 text-blue-400" />
                                <p className="text-2xl font-bold text-blue-400">{asistencia.estadisticas.justificado}</p>
                                <p className="text-xs text-muted">Justificado</p>
                            </div>
                            <div className="p-4 bg-primary/10 rounded-lg text-center">
                                <Calendar className="w-6 h-6 mx-auto mb-2 text-primary" />
                                <p className="text-2xl font-bold">{asistencia.estadisticas.total}</p>
                                <p className="text-xs text-muted">Total</p>
                            </div>
                        </div>

                        <h4 className="font-semibold">Últimos Registros</h4>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-border">
                                        <th className="text-left p-2">Fecha</th>
                                        <th className="text-left p-2">Día</th>
                                        <th className="text-left p-2">Curso</th>
                                        <th className="text-left p-2">Estado</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {asistencia.ultimas.map((a, idx) => (
                                        <tr key={idx} className="border-b border-border/50">
                                            <td className="p-2">{a.fecha}</td>
                                            <td className="p-2">{a.dia_nombre}</td>
                                            <td className="p-2">{a.curso_nombre}</td>
                                            <td className="p-2">
                                                <span className={`px-2 py-0.5 rounded-full text-xs ${a.estado === 'PRESENTE' ? 'bg-green-500/20 text-green-400' :
                                                        a.estado === 'TARDANZA' ? 'bg-yellow-500/20 text-yellow-400' :
                                                            a.estado === 'FALTA' ? 'bg-red-500/20 text-red-400' :
                                                                'bg-blue-500/20 text-blue-400'
                                                    }`}>
                                                    {a.estado}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {activeTab === 'pagos' && (
                    <div className="space-y-6">
                        <div className="grid md:grid-cols-3 gap-4">
                            <div className={`p-4 rounded-lg ${pagos.estadisticas.alDia ? 'bg-green-500/10' : 'bg-red-500/10'}`}>
                                <p className="text-xs text-muted mb-1">Estado de Cuenta</p>
                                <p className={`text-lg font-bold ${pagos.estadisticas.alDia ? 'text-green-400' : 'text-red-400'}`}>
                                    {pagos.estadisticas.alDia ? '✓ Al día' : '⚠ Deuda pendiente'}
                                </p>
                            </div>
                            <div className="p-4 bg-primary/10 rounded-lg">
                                <p className="text-xs text-muted mb-1">Total Pagado</p>
                                <p className="text-lg font-bold text-primary">S/ {pagos.estadisticas.totalPagado.toFixed(2)}</p>
                            </div>
                            <div className="p-4 bg-red-500/10 rounded-lg">
                                <p className="text-xs text-muted mb-1">Deuda Pendiente</p>
                                <p className="text-lg font-bold text-red-400">S/ {pagos.estadisticas.totalDeuda.toFixed(2)}</p>
                            </div>
                        </div>

                        <h4 className="font-semibold">Obligaciones de Pago</h4>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-border">
                                        <th className="text-left p-2">Concepto</th>
                                        <th className="text-right p-2">Original</th>
                                        <th className="text-right p-2">Pendiente</th>
                                        <th className="text-left p-2">Estado</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {pagos.obligaciones.map(o => (
                                        <tr key={o.id_obligacion} className="border-b border-border/50">
                                            <td className="p-2">{o.concepto_nombre}</td>
                                            <td className="p-2 text-right">S/ {o.monto_original.toFixed(2)}</td>
                                            <td className="p-2 text-right font-medium">{o.monto_pendiente > 0 ? `S/ ${o.monto_pendiente.toFixed(2)}` : '-'}</td>
                                            <td className="p-2">
                                                <span className={`px-2 py-0.5 rounded-full text-xs ${o.estado === 'PAGADO' ? 'bg-green-500/20 text-green-400' :
                                                        o.estado === 'VENCIDO' ? 'bg-red-500/20 text-red-400' :
                                                            'bg-yellow-500/20 text-yellow-400'
                                                    }`}>
                                                    {o.estado}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {activeTab === 'apoderados' && (
                    <div className="space-y-4">
                        {apoderados.map(a => (
                            <div key={a.id_apoderado} className="flex items-start gap-4 p-4 bg-background/50 rounded-lg">
                                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center font-bold">
                                    {a.nombres.charAt(0)}{a.apellidos.charAt(0)}
                                </div>
                                <div className="flex-1">
                                    <div className="flex items-center gap-2">
                                        <h4 className="font-medium">{a.nombres} {a.apellidos}</h4>
                                        {a.es_principal === 1 && (
                                            <span className="px-2 py-0.5 bg-primary/20 text-primary text-xs rounded-full">Principal</span>
                                        )}
                                    </div>
                                    <p className="text-sm text-muted">{a.parentesco} • {a.ocupacion || 'Sin ocupación'}</p>
                                    <div className="flex gap-4 mt-2 text-sm">
                                        {a.telefono && <span className="flex items-center gap-1"><Phone className="w-3 h-3" /> {a.telefono}</span>}
                                        {a.email && <span className="flex items-center gap-1"><Mail className="w-3 h-3" /> {a.email}</span>}
                                    </div>
                                </div>
                            </div>
                        ))}
                        {apoderados.length === 0 && (
                            <p className="text-muted text-center py-8">No hay apoderados registrados</p>
                        )}
                    </div>
                )}

                {activeTab === 'horario' && (
                    <div className="space-y-4">
                        {Object.entries(horarioPorDia).map(([dia, clases]) => (
                            <div key={dia} className="border border-border rounded-lg overflow-hidden">
                                <div className="bg-primary/10 px-4 py-2 font-medium">{dia}</div>
                                <div className="divide-y divide-border/50">
                                    {clases.map((c, idx) => (
                                        <div key={idx} className="flex items-center gap-4 p-3 text-sm">
                                            <span className="text-muted w-24">{c.hora_inicio?.slice(0, 5)} - {c.hora_fin?.slice(0, 5)}</span>
                                            <span className="font-medium flex-1">{c.curso_nombre}</span>
                                            <span className="text-muted">{c.docente_apellidos}, {c.docente_nombres}</span>
                                            <span className="text-xs bg-background px-2 py-1 rounded">{c.ambiente_nombre}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                        {horario.length === 0 && (
                            <p className="text-muted text-center py-8">No hay horario asignado</p>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

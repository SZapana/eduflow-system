'use client';

import { useState, useEffect } from 'react';
import {
    User, Calendar, BookOpen, Clock, CheckCircle,
    DollarSign, FileText, AlertTriangle, GraduationCap
} from 'lucide-react';

import { useStudentData } from '@/hooks/useStudentData';

export default function StudentDashboard() {
    const { data, loading, error, studentId } = useStudentData();
    const [activeTab, setActiveTab] = useState('resumen');

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[50vh]">
                <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-6 text-center">
                <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <AlertTriangle className="w-8 h-8 text-red-400" />
                </div>
                <h2 className="text-xl font-bold mb-2">Error de Acceso</h2>
                <p className="text-muted">{error}</p>
            </div>
        );
    }

    if (!data) return null;

    const { matricula, horario, resumen } = data.horarioData || { matricula: null, horario: [], resumen: null };
    const { estadisticas: statsNotas } = data.calificacionesData;
    const { estadisticas: statsAsist } = data.asistenciaData;
    const { estadisticas: statsPagos } = data.pagosData;

    return (
        <div className="space-y-6 animate-fadeIn">
            {/* Validar Matricula */}
            {!matricula && (
                <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4 flex items-center gap-3">
                    <AlertTriangle className="w-5 h-5 text-yellow-500" />
                    <div>
                        <p className="font-medium text-yellow-500">Matrícula no activa</p>
                        <p className="text-sm text-yellow-500/80">No tienes una matrícula activa para el año escolar en curso.</p>
                    </div>
                </div>
            )}

            {/* Header */}
            <div className="glass-card p-6 bg-gradient-to-br from-primary/10 to-accent/5 relative overflow-hidden">
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white shadow-lg shadow-primary/20">
                            <GraduationCap className="w-8 h-8" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold">
                                {new Date().getHours() < 12 ? 'Buenos días' : new Date().getHours() < 18 ? 'Buenas tardes' : 'Buenas noches'},
                                <span className="text-primary ml-2">{data.apoderados?.[0]?.nombres ? data.matriculas[0]?.nombres_estudiante || 'Estudiante' : 'Estudiante'}</span>
                            </h1>
                            <p className="text-muted flex items-center gap-2">
                                <span className="font-mono text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                                    {data.matriculas?.[0]?.codigo_estudiante || '---'}
                                </span>
                                {matricula && (
                                    <>
                                        <span>•</span>
                                        <span>{matricula.grado_nombre} "{matricula.seccion_codigo}"</span>
                                    </>
                                )}
                            </p>
                        </div>
                    </div>

                    {matricula && (
                        <div className="flex gap-4">
                            <div className="text-right">
                                <p className="text-sm text-muted">Año Ecolar</p>
                                <p className="font-bold text-lg">{matricula.ano_escolar_nombre}</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="glass-card p-4 flex items-center justify-between">
                    <div>
                        <p className="text-muted text-sm">Promedio General</p>
                        <p className={`text-2xl font-bold ${statsNotas.promedio_general >= 13 ? 'text-green-400' : 'text-yellow-400'}`}>
                            {statsNotas.promedio_general}
                        </p>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <FileText className="w-5 h-5 text-primary" />
                    </div>
                </div>
                <div className="glass-card p-4 flex items-center justify-between">
                    <div>
                        <p className="text-muted text-sm">Asistencia</p>
                        <p className={`text-2xl font-bold ${statsAsist.porcentaje_asistencia >= 90 ? 'text-green-400' : 'text-red-400'}`}>
                            {statsAsist.porcentaje_asistencia}%
                        </p>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center">
                        <CheckCircle className="w-5 h-5 text-green-400" />
                    </div>
                </div>
                <div className="glass-card p-4 flex items-center justify-between">
                    <div>
                        <p className="text-muted text-sm">Cursos</p>
                        <p className="text-2xl font-bold">{resumen?.docentes?.length || 0}</p>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center">
                        <BookOpen className="w-5 h-5 text-blue-400" />
                    </div>
                </div>
                <div className="glass-card p-4 flex items-center justify-between">
                    <div>
                        <p className="text-muted text-sm">Deuda Pendiente</p>
                        <p className={`text-2xl font-bold ${statsPagos.deuda_total > 0 ? 'text-red-400' : 'text-green-400'}`}>
                            S/ {statsPagos.deuda_total.toFixed(2)}
                        </p>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-yellow-500/10 flex items-center justify-center">
                        <DollarSign className="w-5 h-5 text-yellow-400" />
                    </div>
                </div>
            </div>

            {/* Tabs Navigation */}
            <div className="flex gap-2 border-b border-border overflow-x-auto pb-1">
                {['resumen', 'horario', 'notas', 'asistencia'].map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-4 py-2 capitalize font-medium transition-colors border-b-2 ${activeTab === tab
                            ? 'border-primary text-primary'
                            : 'border-transparent text-muted hover:text-foreground'
                            }`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            <div className="min-h-[300px]">
                {activeTab === 'resumen' && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Próximas Clases (Simulated logic based on current day) */}
                        <div className="glass-card p-6">
                            <h3 className="font-bold mb-4 flex items-center gap-2">
                                <Clock className="w-5 h-5 text-primary" />
                                Horario de Hoy
                            </h3>
                            {horario.length === 0 ? (
                                <p className="text-muted">No hay clases programadas.</p>
                            ) : (
                                <div className="space-y-3">
                                    {horario.slice(0, 5).map((clase: any, i: number) => (
                                        <div key={i} className="flex items-center gap-4 p-3 rounded-lg bg-secondary/30">
                                            <div className="text-center min-w-[3rem]">
                                                <p className="text-xs text-muted">{clase.hora_inicio}</p>
                                                <p className="text-xs font-bold text-primary">➜</p>
                                                <p className="text-xs text-muted">{clase.hora_fin}</p>
                                            </div>
                                            <div className="flex-1">
                                                <p className="font-bold">{clase.curso_nombre}</p>
                                                <p className="text-xs text-muted">{clase.docente_nombres} {clase.docente_apellidos}</p>
                                            </div>
                                            <div className="text-right">
                                                <span className="text-xs px-2 py-1 rounded bg-secondary text-muted">
                                                    {clase.ambiente_nombre}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Recent Activity / Announcements (Placeholder) */}
                        <div className="glass-card p-6">
                            <h3 className="font-bold mb-4 flex items-center gap-2">
                                <User className="w-5 h-5 text-primary" />
                                Mis Datos
                            </h3>
                            <div className="space-y-4">
                                <div className="flex justify-between border-b border-border/50 pb-2">
                                    <span className="text-muted">Documento</span>
                                    <span>{data.matriculas?.[0]?.numero_documento || '---'}</span>
                                </div>
                                <div className="flex justify-between border-b border-border/50 pb-2">
                                    <span className="text-muted">Correo</span>
                                    <span>{data.apoderados?.[0]?.email || 'No registrado'}</span>
                                </div>
                                <div className="flex justify-between border-b border-border/50 pb-2">
                                    <span className="text-muted">Estado</span>
                                    <span className="text-green-400">Activo</span>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'horario' && (
                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <h3 className="font-bold text-lg">Horario Semanal</h3>
                            <div className="flex gap-2">
                                <span className="text-xs flex items-center gap-1 text-muted"><span className="w-2 h-2 rounded-full bg-primary"></span> Clases Regulares</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                            {['LUNES', 'MARTES', 'MIERCOLES', 'JUEVES', 'VIERNES'].map(day => (
                                <div key={day} className="flex flex-col gap-3">
                                    <div className="p-3 bg-secondary/50 rounded-lg text-center font-bold text-sm tracking-widest text-muted">
                                        {day}
                                    </div>
                                    <div className="space-y-3">
                                        {horario
                                            .filter((h: any) => h.dia_semana === day)
                                            .sort((a: any, b: any) => a.hora_inicio.localeCompare(b.hora_inicio))
                                            .map((clase: any, i: number) => (
                                                <div key={i} className="glass-card p-3 border-l-4 border-primary hover:translate-y-[-2px] transition-transform">
                                                    <div className="flex justify-between items-start mb-2">
                                                        <span className="text-xs font-bold bg-primary/10 text-primary px-2 py-0.5 rounded">
                                                            {clase.hora_inicio} - {clase.hora_fin}
                                                        </span>
                                                    </div>
                                                    <h4 className="font-bold text-sm leading-tight mb-1">{clase.curso_nombre}</h4>
                                                    <div className="text-xs text-muted flex flex-col gap-0.5">
                                                        <span className="flex items-center gap-1">
                                                            <User className="w-3 h-3" /> {clase.docente_nombres} {clase.docente_apellidos.split(' ')[0]}
                                                        </span>
                                                        <span className="flex items-center gap-1">
                                                            <div className="w-3 h-3 flex items-center justify-center border border-muted rounded-[2px] text-[8px]">AM</div> {clase.ambiente_nombre}
                                                        </span>
                                                    </div>
                                                </div>
                                            ))}
                                        {horario.filter((h: any) => h.dia_semana === day).length === 0 && (
                                            <div className="p-4 border border-dashed border-border rounded-lg text-center">
                                                <p className="text-xs text-muted">Sin clases</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {activeTab === 'notas' && (
                    <div className="glass-card p-6">
                        <h3 className="font-bold mb-4">Registro de Calificaciones</h3>
                        {data.calificacionesData.calificaciones.length === 0 ? (
                            <p className="text-muted">No hay calificaciones registradas.</p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-secondary/30">
                                        <tr>
                                            <th className="p-3 text-left">Periodo</th>
                                            <th className="p-3 text-left">Evaluación</th>
                                            <th className="p-3 text-left">Fecha</th>
                                            <th className="p-3 text-right">Nota</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {data.calificacionesData.calificaciones.map((c: any, i: number) => (
                                            <tr key={i} className="border-b border-border/50">
                                                <td className="p-3">{c.periodo_nombre}</td>
                                                <td className="p-3">{c.nombre_evaluacion}</td>
                                                <td className="p-3 text-muted text-sm">{c.fecha_evaluacion}</td>
                                                <td className="p-3 text-right font-bold text-primary">{c.valor}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'asistencia' && (
                    <div className="glass-card p-6">
                        <h3 className="font-bold mb-4">Historial de Asistencia</h3>
                        {data.asistenciaData.asistencia.length === 0 ? (
                            <p className="text-muted">No hay registros de asistencia.</p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-secondary/30">
                                        <tr>
                                            <th className="p-3 text-left">Fecha</th>
                                            <th className="p-3 text-left">Curso</th>
                                            <th className="p-3 text-left">Estado</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {data.asistenciaData.asistencia.map((a: any, i: number) => (
                                            <tr key={i} className="border-b border-border/50">
                                                <td className="p-3">{a.fecha}</td>
                                                <td className="p-3">{a.curso_nombre}</td>
                                                <td className="p-3">
                                                    <span className={`text-xs px-2 py-1 rounded-full ${a.estado === 'PRESENTE' ? 'bg-green-500/20 text-green-400' :
                                                        a.estado === 'FALTA' ? 'bg-red-500/20 text-red-400' :
                                                            'bg-yellow-500/20 text-yellow-400'
                                                        }`}>
                                                        {a.estado}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

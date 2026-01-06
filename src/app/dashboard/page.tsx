'use client';

import { useState, useEffect } from 'react';
import {
    Users,
    GraduationCap,
    BookOpen,
    CreditCard,
    TrendingUp,
    Calendar,
    Clock,
    AlertCircle,
    Globe,
    DollarSign,
    Building,
    PieChart
} from 'lucide-react';

interface Stats {
    estudiantes: number;
    docentes: number;
    cursos: number;
    pagos_pendientes: number;
    estudiantes_detalle?: {
        matriculados: number;
        retirados: number;
        graduados: number;
        internacionales: number;
        nacionales: number;
    };
    genero?: {
        masculino: number;
        femenino: number;
    };
    docentes_detalle?: {
        activos: number;
        inactivos: number;
        por_especialidad: { especialidad: string; cantidad: number }[];
    };
    pagos_detalle?: {
        pendientes: number;
        vencidos: number;
        pagados: number;
        monto_pendiente: number;
        monto_vencido: number;
    };
    secciones_activas?: number;
    matriculas_activas?: number;
    distribucion_nivel?: { nombre: string; cantidad: number }[];
    ambientes_tipo?: { tipo: string; cantidad: number }[];
}

export default function DashboardPage() {
    const [stats, setStats] = useState<Stats>({
        estudiantes: 0,
        docentes: 0,
        cursos: 0,
        pagos_pendientes: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchStats() {
            try {
                const res = await fetch('/api/dashboard/stats');
                if (res.ok) {
                    const data = await res.json();
                    setStats(data);
                }
            } catch (error) {
                console.error('Error fetching stats:', error);
            } finally {
                setLoading(false);
            }
        }
        fetchStats();
    }, []);

    const kpiCards = [
        {
            title: 'Estudiantes Matriculados',
            value: stats.estudiantes,
            icon: GraduationCap,
            color: 'from-violet-500 to-purple-600',
            subtitle: stats.estudiantes_detalle ? `${stats.estudiantes_detalle.internacionales} internacionales` : ''
        },
        {
            title: 'Docentes Activos',
            value: stats.docentes,
            icon: Users,
            color: 'from-cyan-500 to-teal-600',
            subtitle: stats.docentes_detalle ? `${stats.docentes_detalle.inactivos} inactivos` : ''
        },
        {
            title: 'Cursos Activos',
            value: stats.cursos,
            icon: BookOpen,
            color: 'from-amber-500 to-orange-600',
            subtitle: `${stats.secciones_activas || 0} secciones`
        },
        {
            title: 'Pagos Pendientes',
            value: stats.pagos_pendientes,
            icon: CreditCard,
            color: 'from-rose-500 to-pink-600',
            subtitle: stats.pagos_detalle ? `S/ ${stats.pagos_detalle.monto_pendiente.toFixed(2)}` : ''
        },
    ];

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(value);
    };

    return (
        <div className="space-y-6 animate-fadeIn">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold mb-1">Dashboard</h1>
                <p className="text-muted">Bienvenido al Sistema de Gestión Académica Internacional</p>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {kpiCards.map((card, index) => (
                    <div
                        key={card.title}
                        className="kpi-card"
                        style={{ animationDelay: `${index * 100}ms` }}
                    >
                        <div className="flex items-start justify-between mb-4">
                            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center`}>
                                <card.icon className="w-6 h-6 text-white" />
                            </div>
                        </div>
                        <h3 className="text-muted text-sm mb-1">{card.title}</h3>
                        <p className="text-3xl font-bold">
                            {loading ? (
                                <span className="inline-block w-16 h-8 bg-muted/20 animate-pulse rounded" />
                            ) : (
                                card.value.toLocaleString()
                            )}
                        </p>
                        {card.subtitle && (
                            <p className="text-xs text-muted mt-1">{card.subtitle}</p>
                        )}
                    </div>
                ))}
            </div>

            {/* Second Row - Detailed Stats */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Distribución de Estudiantes */}
                <div className="glass-card p-6">
                    <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                        <PieChart className="w-5 h-5 text-primary" />
                        Distribución de Estudiantes
                    </h2>
                    {loading ? (
                        <div className="space-y-3">
                            {[1, 2, 3, 4].map(i => (
                                <div key={i} className="h-8 bg-muted/20 animate-pulse rounded" />
                            ))}
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {/* Por origen */}
                            <div>
                                <p className="text-xs text-muted mb-2">Por Origen</p>
                                <div className="flex gap-4">
                                    <div className="flex-1 p-3 rounded-lg bg-primary/10 border border-primary/20">
                                        <p className="text-2xl font-bold text-primary">{stats.estudiantes_detalle?.nacionales || 0}</p>
                                        <p className="text-xs text-muted">Nacionales</p>
                                    </div>
                                    <div className="flex-1 p-3 rounded-lg bg-accent/10 border border-accent/20">
                                        <div className="flex items-center gap-2">
                                            <Globe className="w-4 h-4 text-accent" />
                                            <p className="text-2xl font-bold text-accent">{stats.estudiantes_detalle?.internacionales || 0}</p>
                                        </div>
                                        <p className="text-xs text-muted">Internacionales</p>
                                    </div>
                                </div>
                            </div>

                            {/* Por género */}
                            <div>
                                <p className="text-xs text-muted mb-2">Por Género</p>
                                <div className="flex gap-4">
                                    <div className="flex-1 p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
                                        <p className="text-2xl font-bold text-blue-400">{stats.genero?.masculino || 0}</p>
                                        <p className="text-xs text-muted">Masculino</p>
                                    </div>
                                    <div className="flex-1 p-3 rounded-lg bg-pink-500/10 border border-pink-500/20">
                                        <p className="text-2xl font-bold text-pink-400">{stats.genero?.femenino || 0}</p>
                                        <p className="text-xs text-muted">Femenino</p>
                                    </div>
                                </div>
                            </div>

                            {/* Por estado */}
                            <div>
                                <p className="text-xs text-muted mb-2">Por Estado</p>
                                <div className="grid grid-cols-3 gap-2">
                                    <div className="p-2 rounded-lg bg-green-500/10 text-center">
                                        <p className="font-bold text-green-400">{stats.estudiantes_detalle?.matriculados || 0}</p>
                                        <p className="text-xs text-muted">Matriculados</p>
                                    </div>
                                    <div className="p-2 rounded-lg bg-amber-500/10 text-center">
                                        <p className="font-bold text-amber-400">{stats.estudiantes_detalle?.retirados || 0}</p>
                                        <p className="text-xs text-muted">Retirados</p>
                                    </div>
                                    <div className="p-2 rounded-lg bg-blue-500/10 text-center">
                                        <p className="font-bold text-blue-400">{stats.estudiantes_detalle?.graduados || 0}</p>
                                        <p className="text-xs text-muted">Graduados</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Estado de Pagos */}
                <div className="glass-card p-6">
                    <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                        <DollarSign className="w-5 h-5 text-accent" />
                        Estado de Pagos
                    </h2>
                    {loading ? (
                        <div className="space-y-3">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="h-12 bg-muted/20 animate-pulse rounded" />
                            ))}
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-green-400">Pagados</p>
                                        <p className="text-xs text-muted">{stats.pagos_detalle?.pagados || 0} obligaciones</p>
                                    </div>
                                    <CreditCard className="w-8 h-8 text-green-400/50" />
                                </div>
                            </div>

                            <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/20">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-amber-400">Pendientes</p>
                                        <p className="text-xs text-muted">{stats.pagos_detalle?.pendientes || 0} obligaciones</p>
                                        <p className="text-lg font-bold text-amber-400 mt-1">
                                            {formatCurrency(stats.pagos_detalle?.monto_pendiente || 0)}
                                        </p>
                                    </div>
                                    <Clock className="w-8 h-8 text-amber-400/50" />
                                </div>
                            </div>

                            <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-red-400">Vencidos</p>
                                        <p className="text-xs text-muted">{stats.pagos_detalle?.vencidos || 0} obligaciones</p>
                                        <p className="text-lg font-bold text-red-400 mt-1">
                                            {formatCurrency(stats.pagos_detalle?.monto_vencido || 0)}
                                        </p>
                                    </div>
                                    <AlertCircle className="w-8 h-8 text-red-400/50" />
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Distribución por Nivel e Infraestructura */}
                <div className="glass-card p-6">
                    <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                        <Building className="w-5 h-5 text-primary" />
                        Estructura Académica
                    </h2>
                    {loading ? (
                        <div className="space-y-3">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="h-8 bg-muted/20 animate-pulse rounded" />
                            ))}
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {/* Distribución por nivel */}
                            <div>
                                <p className="text-xs text-muted mb-2">Estudiantes por Nivel</p>
                                <div className="space-y-2">
                                    {stats.distribucion_nivel?.map(nivel => (
                                        <div key={nivel.nombre} className="flex items-center justify-between p-2 rounded-lg bg-secondary/50">
                                            <span className="text-sm">{nivel.nombre}</span>
                                            <span className="font-bold text-primary">{nivel.cantidad}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Ambientes */}
                            <div>
                                <p className="text-xs text-muted mb-2">Ambientes Disponibles</p>
                                <div className="grid grid-cols-3 gap-2">
                                    {stats.ambientes_tipo?.map(amb => (
                                        <div key={amb.tipo} className="p-2 rounded-lg bg-secondary/50 text-center">
                                            <p className="font-bold">{amb.cantidad}</p>
                                            <p className="text-xs text-muted">{amb.tipo}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Docentes por especialidad */}
                            {stats.docentes_detalle?.por_especialidad && stats.docentes_detalle.por_especialidad.length > 0 && (
                                <div>
                                    <p className="text-xs text-muted mb-2">Docentes por Especialidad</p>
                                    <div className="space-y-1">
                                        {stats.docentes_detalle.por_especialidad.slice(0, 4).map(esp => (
                                            <div key={esp.especialidad} className="flex items-center justify-between text-sm">
                                                <span className="text-muted">{esp.especialidad}</span>
                                                <span className="font-medium">{esp.cantidad}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Third Row - Quick Actions & Schedule */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Quick Actions */}
                <div className="glass-card p-6">
                    <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-primary" />
                        Acciones Rápidas
                    </h2>
                    <div className="grid grid-cols-2 gap-3">
                        <a href="/dashboard/estudiantes" className="p-4 rounded-lg border border-border hover:bg-primary/10 transition-colors text-center">
                            <GraduationCap className="w-8 h-8 mx-auto mb-2 text-primary" />
                            <p className="text-sm font-medium">Nuevo Estudiante</p>
                        </a>
                        <a href="/dashboard/docentes" className="p-4 rounded-lg border border-border hover:bg-primary/10 transition-colors text-center">
                            <Users className="w-8 h-8 mx-auto mb-2 text-cyan-500" />
                            <p className="text-sm font-medium">Nuevo Docente</p>
                        </a>
                        <a href="/dashboard/horarios" className="p-4 rounded-lg border border-border hover:bg-primary/10 transition-colors text-center">
                            <Calendar className="w-8 h-8 mx-auto mb-2 text-amber-500" />
                            <p className="text-sm font-medium">Ver Horarios</p>
                        </a>
                        <a href="/dashboard/pagos" className="p-4 rounded-lg border border-border hover:bg-primary/10 transition-colors text-center">
                            <CreditCard className="w-8 h-8 mx-auto mb-2 text-rose-500" />
                            <p className="text-sm font-medium">Registrar Pago</p>
                        </a>
                    </div>
                </div>

                {/* Today's Schedule (static for now) */}
                <div className="glass-card p-6">
                    <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-accent" />
                        Horario de Hoy
                    </h2>
                    <div className="space-y-3">
                        {[
                            { time: '07:30', subject: 'Matemática', room: 'Aula 101', teacher: 'Prof. Mendoza' },
                            { time: '08:50', subject: 'Comunicación', room: 'Aula 102', teacher: 'Prof. Paredes' },
                            { time: '10:30', subject: 'Ciencias', room: 'Lab 01', teacher: 'Prof. Vargas' },
                        ].map((item, i) => (
                            <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50">
                                <Clock className="w-4 h-4 text-muted" />
                                <span className="text-sm font-medium w-12">{item.time}</span>
                                <div className="flex-1">
                                    <p className="text-sm font-medium">{item.subject}</p>
                                    <p className="text-xs text-muted">{item.room} • {item.teacher}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}


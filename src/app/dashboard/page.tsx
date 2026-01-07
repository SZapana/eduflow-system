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

// Local interface removed in favor of hook type

import { useRouter } from 'next/navigation';
import { useDashboardData } from '@/hooks/useDashboardData';

export default function DashboardPage() {
    const router = useRouter();
    const { stats, loading } = useDashboardData();

    useEffect(() => {
        // Security Check: Redirect Students
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            const user = JSON.parse(storedUser);
            if (user.id_rol === 'ROL-0006') { // Estudiante
                router.replace('/dashboard/estudiante');
                return;
            }
        }
    }, [router]);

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
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-2xl font-bold mb-1">Dashboard Administrativo</h1>
                    <p className="text-muted">Vista general del rendimiento institucional</p>
                </div>
                <p className="text-sm text-muted bg-secondary px-3 py-1 rounded-full">
                    Periodo Académico 2024
                </p>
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
                            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center shadow-lg shadow-violet-500/20`}>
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

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

                {/* Left Column: Analytics */}
                <div className="xl:col-span-2 space-y-6">

                    {/* Financial Chart */}
                    <div className="glass-card p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-lg font-semibold flex items-center gap-2">
                                <DollarSign className="w-5 h-5 text-green-500" />
                                Balance Financiero
                            </h2>
                            <span className="text-xs text-muted">Mes actual</span>
                        </div>

                        {loading ? (
                            <div className="h-48 bg-muted/10 animate-pulse rounded-lg" />
                        ) : (
                            <div className="h-48 flex items-end gap-4 px-4">
                                {/* Simple CSS Bar Chart with Mock Data for Visualization */}
                                {['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio'].map((mes, i) => {
                                    const height = Math.max(15, Math.random() * 80 + 10); // Min 15% height
                                    return (
                                        <div key={mes} className="flex-1 flex flex-col items-center gap-2 group">
                                            <div className="w-full relative flex items-end justify-center">
                                                <div
                                                    className="w-full rounded-t-lg shadow-lg transition-all duration-500 group-hover:opacity-90 bg-gradient-to-t from-indigo-600 to-indigo-400"
                                                    style={{ height: `${height}px` }} // Use px for stability or % of parent
                                                >
                                                </div>
                                            </div>
                                            <span className="text-xs text-muted">{mes}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                        <div className="mt-4 grid grid-cols-3 gap-4 pt-4 border-t border-border">
                            <div>
                                <p className="text-xs text-muted">Recaudado</p>
                                <p className="text-lg font-bold text-green-400">
                                    {formatCurrency(stats.pagos_detalle?.pagados ? stats.pagos_detalle.pagados * 150 : 0)}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-muted">Pendiente</p>
                                <p className="text-lg font-bold text-amber-400">
                                    {formatCurrency(stats.pagos_detalle?.monto_pendiente || 0)}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-muted">Vencido</p>
                                <p className="text-lg font-bold text-red-400">
                                    {formatCurrency(stats.pagos_detalle?.monto_vencido || 0)}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Student Distribution & Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="glass-card p-6">
                            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                                <PieChart className="w-5 h-5 text-indigo-500" />
                                Población Estudiantil
                            </h2>
                            <div className="space-y-4">
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-muted">Nacionales</span>
                                        <span className="font-medium">{stats.estudiantes_detalle?.nacionales || 0}</span>
                                    </div>
                                    <div className="h-2 bg-secondary rounded-full overflow-hidden">
                                        <div className="h-full bg-indigo-500" style={{ width: `${(stats.estudiantes_detalle?.nacionales || 0) / (stats.estudiantes || 1) * 100}%` }} />
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-muted">Internacionales</span>
                                        <span className="font-medium">{stats.estudiantes_detalle?.internacionales || 0}</span>
                                    </div>
                                    <div className="h-2 bg-secondary rounded-full overflow-hidden">
                                        <div className="h-full bg-cyan-500" style={{ width: `${(stats.estudiantes_detalle?.internacionales || 0) / (stats.estudiantes || 1) * 100}%` }} />
                                    </div>
                                </div>
                                <div className="pt-4 grid grid-cols-2 gap-2 text-center">
                                    <div className="p-2 bg-indigo-500/10 rounded-lg">
                                        <p className="text-indigo-400 font-bold text-lg">{stats.genero?.masculino}</p>
                                        <p className="text-xs text-muted">Hombres</p>
                                    </div>
                                    <div className="p-2 bg-pink-500/10 rounded-lg">
                                        <p className="text-pink-400 font-bold text-lg">{stats.genero?.femenino}</p>
                                        <p className="text-xs text-muted">Mujeres</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="glass-card p-6">
                            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                                <Building className="w-5 h-5 text-orange-500" />
                                Infraestructura
                            </h2>
                            <div className="grid grid-cols-2 gap-3">
                                {stats.ambientes_tipo?.map(amb => (
                                    <div key={amb.tipo} className="p-3 bg-secondary/50 rounded-lg flex flex-col justify-between">
                                        <p className="text-2xl font-bold">{amb.cantidad}</p>
                                        <p className="text-xs text-muted uppercase tracking-wider">{amb.tipo}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column: Activity & Quick Actions */}
                <div className="space-y-6">
                    {/* Activity Feed */}
                    <div className="glass-card p-6">
                        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                            <Clock className="w-5 h-5 text-primary" />
                            Actividad Reciente
                        </h2>
                        <div className="space-y-4 relative before:absolute before:left-4 before:top-4 before:bottom-4 before:w-px before:bg-border">
                            {[
                                { title: 'Nuevo Estudiante', time: 'Hace 5min', desc: 'Juan Perez matriculado en 4to Grado', type: 'success' },
                                { title: 'Pago Registrado', time: 'Hace 30min', desc: 'Mensualidad Marzo - Maria Lopez', type: 'info' },
                                { title: 'Alerta de Asistencia', time: 'Hace 2h', desc: 'Baja asistencia: 3ro Secundaria', type: 'warning' },
                                { title: 'Reporte Generado', time: 'Hace 4h', desc: 'Reporte mensual de ingresos', type: 'neutral' },
                            ].map((item, i) => (
                                <div key={i} className="relative pl-10">
                                    <div className={`absolute left-2 top-1.5 w-4 h-4 rounded-full border-2 border-background ${item.type === 'success' ? 'bg-green-500' :
                                        item.type === 'warning' ? 'bg-amber-500' :
                                            item.type === 'info' ? 'bg-blue-500' : 'bg-gray-500'
                                        }`} />
                                    <h4 className="font-medium text-sm">{item.title}</h4>
                                    <p className="text-xs text-muted mb-1">{item.desc}</p>
                                    <p className="text-[10px] text-muted/60">{item.time}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="glass-card p-6">
                        <h2 className="text-lg font-semibold mb-4">Accesos Directos</h2>
                        <div className="space-y-2">
                            <a href="/dashboard/estudiantes" className="flex items-center gap-3 p-3 rounded-lg hover:bg-secondary transition-colors group">
                                <div className="w-10 h-10 rounded-lg bg-violet-500/10 flex items-center justify-center text-violet-500 group-hover:scale-110 transition-transform">
                                    <GraduationCap className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="font-medium text-sm">Matricular Estudiante</p>
                                    <p className="text-xs text-muted">Gestión de matrículas</p>
                                </div>
                            </a>
                            <a href="/dashboard/pagos" className="flex items-center gap-3 p-3 rounded-lg hover:bg-secondary transition-colors group">
                                <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center text-green-500 group-hover:scale-110 transition-transform">
                                    <CreditCard className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="font-medium text-sm">Registrar Pago</p>
                                    <p className="text-xs text-muted">Caja y Tesorería</p>
                                </div>
                            </a>
                            <a href="/dashboard/configuracion" className="flex items-center gap-3 p-3 rounded-lg hover:bg-secondary transition-colors group">
                                <div className="w-10 h-10 rounded-lg bg-gray-500/10 flex items-center justify-center text-gray-500 group-hover:scale-110 transition-transform">
                                    <Settings className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="font-medium text-sm">Configuración</p>
                                    <p className="text-xs text-muted">Usuarios y sistema</p>
                                </div>
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

import { Settings } from 'lucide-react';


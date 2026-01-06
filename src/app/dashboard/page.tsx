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
    AlertCircle
} from 'lucide-react';

interface Stats {
    estudiantes: number;
    docentes: number;
    cursos: number;
    pagos_pendientes: number;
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
            title: 'Estudiantes',
            value: stats.estudiantes,
            icon: GraduationCap,
            color: 'from-violet-500 to-purple-600',
            change: '+12%'
        },
        {
            title: 'Docentes',
            value: stats.docentes,
            icon: Users,
            color: 'from-cyan-500 to-teal-600',
            change: '+3%'
        },
        {
            title: 'Cursos Activos',
            value: stats.cursos,
            icon: BookOpen,
            color: 'from-amber-500 to-orange-600',
            change: '0%'
        },
        {
            title: 'Pagos Pendientes',
            value: stats.pagos_pendientes,
            icon: CreditCard,
            color: 'from-rose-500 to-pink-600',
            change: '-5%'
        },
    ];

    return (
        <div className="space-y-6 animate-fadeIn">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold mb-1">Dashboard</h1>
                <p className="text-muted">Bienvenido al Sistema de Gestión Académica</p>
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
                            <span className={`text-sm font-medium ${card.change.startsWith('+') ? 'text-green-400' :
                                    card.change.startsWith('-') ? 'text-red-400' : 'text-muted'
                                }`}>
                                {card.change}
                            </span>
                        </div>
                        <h3 className="text-muted text-sm mb-1">{card.title}</h3>
                        <p className="text-3xl font-bold">
                            {loading ? (
                                <span className="inline-block w-16 h-8 bg-muted/20 animate-pulse rounded" />
                            ) : (
                                card.value.toLocaleString()
                            )}
                        </p>
                    </div>
                ))}
            </div>

            {/* Quick Actions & Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Quick Actions */}
                <div className="glass-card p-6">
                    <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-primary" />
                        Acciones Rápidas
                    </h2>
                    <div className="space-y-3">
                        <button className="w-full btn-primary text-sm">
                            + Nuevo Estudiante
                        </button>
                        <button className="w-full px-4 py-2 border border-border rounded-lg text-sm hover:bg-primary/10 transition-colors">
                            + Nueva Matrícula
                        </button>
                        <button className="w-full px-4 py-2 border border-border rounded-lg text-sm hover:bg-primary/10 transition-colors">
                            + Registrar Pago
                        </button>
                    </div>
                </div>

                {/* Today's Schedule */}
                <div className="glass-card p-6">
                    <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-accent" />
                        Horario de Hoy
                    </h2>
                    <div className="space-y-3">
                        {[
                            { time: '07:30', subject: 'Matemática', room: 'Aula 101' },
                            { time: '08:50', subject: 'Comunicación', room: 'Aula 102' },
                            { time: '10:30', subject: 'Ciencias', room: 'Lab 01' },
                        ].map((item, i) => (
                            <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50">
                                <Clock className="w-4 h-4 text-muted" />
                                <span className="text-sm font-medium w-12">{item.time}</span>
                                <div className="flex-1">
                                    <p className="text-sm font-medium">{item.subject}</p>
                                    <p className="text-xs text-muted">{item.room}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Alerts */}
                <div className="glass-card p-6">
                    <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                        <AlertCircle className="w-5 h-5 text-amber-500" />
                        Alertas
                    </h2>
                    <div className="space-y-3">
                        <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
                            <p className="text-sm text-amber-400">3 estudiantes con documentos por vencer</p>
                        </div>
                        <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20">
                            <p className="text-sm text-rose-400">15 pagos pendientes de pensión</p>
                        </div>
                        <div className="p-3 rounded-lg bg-cyan-500/10 border border-cyan-500/20">
                            <p className="text-sm text-cyan-400">Nuevo período académico disponible</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

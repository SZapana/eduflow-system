'use client';

import { useState, useEffect } from 'react';
import {
    Plus, Search, DollarSign, CreditCard, AlertTriangle, CheckCircle,
    X, Save, Calendar, User, FileText, TrendingUp, Clock, Filter
} from 'lucide-react';

interface Obligacion {
    id_obligacion: string;
    id_estudiante: string;
    id_concepto: string;
    id_ano_escolar: string;
    mes: number;
    monto_total: number;
    monto_pagado: number;
    monto_pendiente: number;
    fecha_vencimiento: string;
    estado: string;
    // Joined data
    estudiante_nombre: string;
    estudiante_codigo: string;
    concepto_nombre: string;
    ano_nombre: string;
}

interface Pago {
    id_pago: string;
    id_obligacion: string;
    monto: number;
    fecha_pago: string;
    medio_pago: string;
    numero_comprobante: string | null;
    observaciones: string | null;
}

interface Concepto {
    id_concepto: string;
    nombre: string;
    monto_base: number;
}

interface Estudiante {
    id_estudiante: string;
    codigo_estudiante: string;
    nombres: string;
    apellidos: string;
}

interface Stats {
    totalRecaudado: number;
    totalPendiente: number;
    pagosHoy: number;
    morosidad: number;
}

const meses = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

const mediosPago = [
    { value: 'EFECTIVO', label: 'Efectivo' },
    { value: 'TRANSFERENCIA', label: 'Transferencia Bancaria' },
    { value: 'TARJETA', label: 'Tarjeta de Crédito/Débito' },
    { value: 'DEPOSITO', label: 'Depósito Bancario' },
];

export default function PagosPage() {
    const [obligaciones, setObligaciones] = useState<Obligacion[]>([]);
    const [conceptos, setConceptos] = useState<Concepto[]>([]);
    const [estudiantes, setEstudiantes] = useState<Estudiante[]>([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState<Stats>({ totalRecaudado: 0, totalPendiente: 0, pagosHoy: 0, morosidad: 0 });

    // Filters
    const [search, setSearch] = useState('');
    const [filterEstado, setFilterEstado] = useState('');
    const [filterMes, setFilterMes] = useState('');

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const ITEMS_PER_PAGE = 15;

    // Modals
    const [showObligacionModal, setShowObligacionModal] = useState(false);
    const [showPagoModal, setShowPagoModal] = useState(false);
    const [selectedObligacion, setSelectedObligacion] = useState<Obligacion | null>(null);
    const [pagosObligacion, setPagosObligacion] = useState<Pago[]>([]);

    // Form state
    const [obligacionForm, setObligacionForm] = useState({
        id_estudiante: '',
        id_concepto: '',
        mes: new Date().getMonth() + 1,
        monto_total: 0,
        fecha_vencimiento: '',
    });
    const [pagoForm, setPagoForm] = useState({
        monto: 0,
        medio_pago: 'EFECTIVO',
        numero_comprobante: '',
        observaciones: '',
    });
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchObligaciones();
        fetchConceptos();
        fetchEstudiantes();
        fetchStats();
    }, []);

    async function fetchObligaciones() {
        try {
            const res = await fetch('/api/pagos/obligaciones');
            if (res.ok) {
                setObligaciones(await res.json());
            }
        } catch (error) {
            console.error('Error fetching obligaciones:', error);
        } finally {
            setLoading(false);
        }
    }

    async function fetchConceptos() {
        try {
            const res = await fetch('/api/pagos/conceptos');
            if (res.ok) {
                setConceptos(await res.json());
            }
        } catch (error) {
            console.error('Error fetching conceptos:', error);
        }
    }

    async function fetchEstudiantes() {
        try {
            const res = await fetch('/api/estudiantes');
            if (res.ok) {
                setEstudiantes(await res.json());
            }
        } catch (error) {
            console.error('Error fetching estudiantes:', error);
        }
    }

    async function fetchStats() {
        try {
            const res = await fetch('/api/pagos/stats');
            if (res.ok) {
                setStats(await res.json());
            }
        } catch (error) {
            console.error('Error fetching stats:', error);
        }
    }

    async function fetchPagosForObligacion(obligacionId: string) {
        try {
            const res = await fetch(`/api/pagos/obligaciones/${obligacionId}/pagos`);
            if (res.ok) {
                setPagosObligacion(await res.json());
            }
        } catch (error) {
            console.error('Error fetching pagos:', error);
        }
    }

    const filteredObligaciones = obligaciones.filter(o => {
        const matchSearch =
            o.estudiante_nombre.toLowerCase().includes(search.toLowerCase()) ||
            o.estudiante_codigo.toLowerCase().includes(search.toLowerCase());
        const matchEstado = !filterEstado || o.estado === filterEstado;
        const matchMes = !filterMes || o.mes === parseInt(filterMes);
        return matchSearch && matchEstado && matchMes;
    });

    // Paginated data
    const totalPages = Math.ceil(filteredObligaciones.length / ITEMS_PER_PAGE);
    const paginatedObligaciones = filteredObligaciones.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE
    );

    // Reset page when filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [search, filterEstado, filterMes]);

    const handleOpenCreateObligacion = () => {
        const today = new Date();
        const nextMonth = new Date(today.getFullYear(), today.getMonth() + 1, 15);

        setObligacionForm({
            id_estudiante: '',
            id_concepto: '',
            mes: today.getMonth() + 1,
            monto_total: 0,
            fecha_vencimiento: nextMonth.toISOString().split('T')[0],
        });
        setError('');
        setShowObligacionModal(true);
    };

    const handleOpenPago = async (obligacion: Obligacion) => {
        setSelectedObligacion(obligacion);
        setPagoForm({
            monto: obligacion.monto_pendiente,
            medio_pago: 'EFECTIVO',
            numero_comprobante: '',
            observaciones: '',
        });
        await fetchPagosForObligacion(obligacion.id_obligacion);
        setError('');
        setShowPagoModal(true);
    };

    const handleConceptoChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const conceptoId = e.target.value;
        const concepto = conceptos.find(c => c.id_concepto === conceptoId);
        setObligacionForm(prev => ({
            ...prev,
            id_concepto: conceptoId,
            monto_total: concepto?.monto_base || 0,
        }));
    };

    const handleSubmitObligacion = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSaving(true);

        try {
            const res = await fetch('/api/pagos/obligaciones', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(obligacionForm),
            });

            if (!res.ok) {
                const data = await res.json();
                setError(data.error || 'Error al crear obligación');
                return;
            }

            await fetchObligaciones();
            await fetchStats();
            setShowObligacionModal(false);
        } catch {
            setError('Error de conexión');
        } finally {
            setSaving(false);
        }
    };

    const handleSubmitPago = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedObligacion) return;
        if (!confirm(`¿Confirmar pago de ${formatCurrency(pagoForm.monto)} para ${selectedObligacion.estudiante_nombre}?`)) return;

        setError('');
        setSaving(true);

        try {
            const res = await fetch('/api/pagos', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id_obligacion: selectedObligacion.id_obligacion,
                    ...pagoForm,
                }),
            });

            if (!res.ok) {
                const data = await res.json();
                setError(data.error || 'Error al registrar pago');
                return;
            }

            await fetchObligaciones();
            await fetchStats();
            setShowPagoModal(false);
        } catch {
            setError('Error de conexión');
        } finally {
            setSaving(false);
        }
    };

    const getEstadoColor = (estado: string) => {
        switch (estado) {
            case 'PAGADO': return 'bg-green-500/20 text-green-400';
            case 'PENDIENTE': return 'bg-amber-500/20 text-amber-400';
            case 'VENCIDO': return 'bg-red-500/20 text-red-400';
            case 'PARCIAL': return 'bg-blue-500/20 text-blue-400';
            default: return 'bg-gray-500/20 text-gray-400';
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(amount);
    };

    return (
        <>
            <div className="space-y-6 animate-fadeIn">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold mb-1 flex items-center gap-2">
                            <DollarSign className="w-7 h-7 text-primary" />
                            Gestión de Pagos
                        </h1>
                        <p className="text-muted">Control de pensiones y obligaciones de pago</p>
                    </div>
                    <button
                        onClick={handleOpenCreateObligacion}
                        className="btn-primary flex items-center gap-2"
                    >
                        <Plus className="w-4 h-4" />
                        Nueva Obligación
                    </button>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="glass-card p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-muted text-sm">Total Recaudado</p>
                                <p className="text-2xl font-bold text-green-400">{formatCurrency(stats.totalRecaudado)}</p>
                            </div>
                            <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center">
                                <TrendingUp className="w-6 h-6 text-green-400" />
                            </div>
                        </div>
                    </div>
                    <div className="glass-card p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-muted text-sm">Total Pendiente</p>
                                <p className="text-2xl font-bold text-amber-400">{formatCurrency(stats.totalPendiente)}</p>
                            </div>
                            <div className="w-12 h-12 rounded-xl bg-amber-500/20 flex items-center justify-center">
                                <Clock className="w-6 h-6 text-amber-400" />
                            </div>
                        </div>
                    </div>
                    <div className="glass-card p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-muted text-sm">Pagos Hoy</p>
                                <p className="text-2xl font-bold">{stats.pagosHoy}</p>
                            </div>
                            <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                                <CreditCard className="w-6 h-6 text-primary" />
                            </div>
                        </div>
                    </div>
                    <div className="glass-card p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-muted text-sm">Índice Morosidad</p>
                                <p className="text-2xl font-bold text-red-400">{stats.morosidad.toFixed(1)}%</p>
                            </div>
                            <div className="w-12 h-12 rounded-xl bg-red-500/20 flex items-center justify-center">
                                <AlertTriangle className="w-6 h-6 text-red-400" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Filters */}
                <div className="glass-card p-4">
                    <div className="flex flex-col sm:flex-row gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                            <input
                                type="search"
                                placeholder="Buscar por estudiante..."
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
                            <option value="PENDIENTE">Pendiente</option>
                            <option value="PARCIAL">Parcial</option>
                            <option value="PAGADO">Pagado</option>
                            <option value="VENCIDO">Vencido</option>
                        </select>
                        <select
                            value={filterMes}
                            onChange={(e) => setFilterMes(e.target.value)}
                            className="input-field w-full sm:w-40"
                        >
                            <option value="">Todos los meses</option>
                            {meses.map((mes, i) => (
                                <option key={i} value={i + 1}>{mes}</option>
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
                                    <th>Estudiante</th>
                                    <th>Concepto</th>
                                    <th>Periodo</th>
                                    <th>Monto Total</th>
                                    <th>Pagado</th>
                                    <th>Pendiente</th>
                                    <th>Vencimiento</th>
                                    <th>Estado</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan={9} className="text-center py-8">
                                            <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin mx-auto" />
                                        </td>
                                    </tr>
                                ) : filteredObligaciones.length === 0 ? (
                                    <tr>
                                        <td colSpan={9} className="text-center py-8 text-muted">
                                            No se encontraron obligaciones de pago
                                        </td>
                                    </tr>
                                ) : (
                                    paginatedObligaciones.map((obligacion) => (
                                        <tr key={obligacion.id_obligacion}>
                                            <td>
                                                <div>
                                                    <p className="font-medium">{obligacion.estudiante_nombre}</p>
                                                    <p className="text-xs text-muted">{obligacion.estudiante_codigo}</p>
                                                </div>
                                            </td>
                                            <td>{obligacion.concepto_nombre}</td>
                                            <td>
                                                <span className="text-sm">{meses[obligacion.mes - 1]} {obligacion.ano_nombre}</span>
                                            </td>
                                            <td className="font-mono font-medium">{formatCurrency(obligacion.monto_total)}</td>
                                            <td className="font-mono text-green-400">{formatCurrency(obligacion.monto_pagado)}</td>
                                            <td className="font-mono text-amber-400">{formatCurrency(obligacion.monto_pendiente)}</td>
                                            <td>
                                                <span className="text-sm">{obligacion.fecha_vencimiento}</span>
                                            </td>
                                            <td>
                                                <span className={`px-2 py-1 text-xs rounded-full ${getEstadoColor(obligacion.estado)}`}>
                                                    {obligacion.estado}
                                                </span>
                                            </td>
                                            <td>
                                                {obligacion.estado !== 'PAGADO' && (
                                                    <button
                                                        onClick={() => handleOpenPago(obligacion)}
                                                        className="px-3 py-1 text-sm bg-green-500/20 text-green-400 rounded-lg hover:bg-green-500/30 transition-colors flex items-center gap-1"
                                                    >
                                                        <CreditCard className="w-4 h-4" />
                                                        Pagar
                                                    </button>
                                                )}
                                                {obligacion.estado === 'PAGADO' && (
                                                    <span className="flex items-center gap-1 text-green-400 text-sm">
                                                        <CheckCircle className="w-4 h-4" />
                                                        Completado
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="p-4 border-t border-border flex items-center justify-between">
                        <p className="text-sm text-muted">
                            Mostrando {paginatedObligaciones.length} de {filteredObligaciones.length} obligaciones
                        </p>
                        <div className="flex gap-2">
                            <button
                                onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
                                disabled={currentPage === 1}
                                className="btn-secondary text-sm disabled:opacity-50"
                            >
                                Anterior
                            </button>
                            <span className="flex items-center text-sm">{currentPage} / {totalPages || 1}</span>
                            <button
                                onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
                                disabled={currentPage === totalPages || totalPages === 0}
                                className="btn-secondary text-sm disabled:opacity-50"
                            >
                                Siguiente
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Create Obligacion Modal */}
            {showObligacionModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
                    <div className="glass-card w-full max-w-md animate-fadeIn relative flex flex-col max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b border-border flex items-center justify-between">
                            <h2 className="text-xl font-bold">Nueva Obligación de Pago</h2>
                            <button
                                onClick={() => setShowObligacionModal(false)}
                                className="p-2 hover:bg-primary/10 rounded-lg"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmitObligacion} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    <User className="w-4 h-4 inline mr-2" />
                                    Estudiante *
                                </label>
                                <select
                                    value={obligacionForm.id_estudiante}
                                    onChange={(e) => setObligacionForm(prev => ({ ...prev, id_estudiante: e.target.value }))}
                                    className="input-field"
                                    required
                                >
                                    <option value="">Seleccionar estudiante...</option>
                                    {estudiantes.map(e => (
                                        <option key={e.id_estudiante} value={e.id_estudiante}>
                                            {e.apellidos}, {e.nombres} ({e.codigo_estudiante})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    <FileText className="w-4 h-4 inline mr-2" />
                                    Concepto de Pago *
                                </label>
                                <select
                                    value={obligacionForm.id_concepto}
                                    onChange={handleConceptoChange}
                                    className="input-field"
                                    required
                                >
                                    <option value="">Seleccionar concepto...</option>
                                    {conceptos.map(c => (
                                        <option key={c.id_concepto} value={c.id_concepto}>
                                            {c.nombre} ({formatCurrency(c.monto_base)})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-2">Mes *</label>
                                    <select
                                        value={obligacionForm.mes}
                                        onChange={(e) => setObligacionForm(prev => ({ ...prev, mes: parseInt(e.target.value) }))}
                                        className="input-field"
                                        required
                                    >
                                        {meses.map((mes, i) => (
                                            <option key={i} value={i + 1}>{mes}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-2">Monto *</label>
                                    <input
                                        type="number"
                                        value={obligacionForm.monto_total}
                                        onChange={(e) => setObligacionForm(prev => ({ ...prev, monto_total: parseFloat(e.target.value) || 0 }))}
                                        className="input-field"
                                        min={0}
                                        step={0.01}
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    <Calendar className="w-4 h-4 inline mr-2" />
                                    Fecha de Vencimiento *
                                </label>
                                <input
                                    type="date"
                                    value={obligacionForm.fecha_vencimiento}
                                    onChange={(e) => setObligacionForm(prev => ({ ...prev, fecha_vencimiento: e.target.value }))}
                                    className="input-field"
                                    required
                                />
                            </div>

                            {error && (
                                <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
                                    {error}
                                </div>
                            )}

                            <div className="flex justify-end gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowObligacionModal(false)}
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
                                    Crear
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Register Pago Modal */}
            {showPagoModal && selectedObligacion && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
                    <div className="glass-card w-full max-w-lg animate-fadeIn relative flex flex-col max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b border-border flex items-center justify-between">
                            <div>
                                <h2 className="text-xl font-bold">Registrar Pago</h2>
                                <p className="text-sm text-muted">{selectedObligacion.estudiante_nombre}</p>
                            </div>
                            <button
                                onClick={() => setShowPagoModal(false)}
                                className="p-2 hover:bg-primary/10 rounded-lg"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Obligation Summary */}
                        <div className="p-6 border-b border-border bg-secondary/30">
                            <div className="grid grid-cols-3 gap-4 text-center">
                                <div>
                                    <p className="text-xs text-muted">Total</p>
                                    <p className="font-mono font-bold">{formatCurrency(selectedObligacion.monto_total)}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-muted">Pagado</p>
                                    <p className="font-mono font-bold text-green-400">{formatCurrency(selectedObligacion.monto_pagado)}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-muted">Pendiente</p>
                                    <p className="font-mono font-bold text-amber-400">{formatCurrency(selectedObligacion.monto_pendiente)}</p>
                                </div>
                            </div>
                        </div>

                        {/* Payment History */}
                        {pagosObligacion.length > 0 && (
                            <div className="p-4 border-b border-border">
                                <h4 className="text-sm font-semibold mb-2">Historial de Pagos</h4>
                                <div className="space-y-2 max-h-32 overflow-y-auto">
                                    {pagosObligacion.map(pago => (
                                        <div key={pago.id_pago} className="flex items-center justify-between text-sm bg-secondary/50 p-2 rounded">
                                            <span>{pago.fecha_pago}</span>
                                            <span className="text-muted">{pago.medio_pago}</span>
                                            <span className="font-mono text-green-400">{formatCurrency(pago.monto)}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <form onSubmit={handleSubmitPago} className="p-6 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-2">Monto a Pagar *</label>
                                    <input
                                        type="number"
                                        value={pagoForm.monto}
                                        onChange={(e) => setPagoForm(prev => ({ ...prev, monto: parseFloat(e.target.value) || 0 }))}
                                        className="input-field"
                                        min={0.01}
                                        max={selectedObligacion.monto_pendiente}
                                        step={0.01}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-2">Medio de Pago *</label>
                                    <select
                                        value={pagoForm.medio_pago}
                                        onChange={(e) => setPagoForm(prev => ({ ...prev, medio_pago: e.target.value }))}
                                        className="input-field"
                                        required
                                    >
                                        {mediosPago.map(m => (
                                            <option key={m.value} value={m.value}>{m.label}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">Número de Comprobante</label>
                                <input
                                    type="text"
                                    value={pagoForm.numero_comprobante}
                                    onChange={(e) => setPagoForm(prev => ({ ...prev, numero_comprobante: e.target.value }))}
                                    className="input-field"
                                    placeholder="Opcional"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">Observaciones</label>
                                <textarea
                                    value={pagoForm.observaciones}
                                    onChange={(e) => setPagoForm(prev => ({ ...prev, observaciones: e.target.value }))}
                                    className="input-field resize-none"
                                    rows={2}
                                    placeholder="Opcional"
                                />
                            </div>

                            {error && (
                                <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
                                    {error}
                                </div>
                            )}

                            <div className="flex justify-end gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowPagoModal(false)}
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
                                        <CreditCard className="w-4 h-4" />
                                    )}
                                    Registrar Pago
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}

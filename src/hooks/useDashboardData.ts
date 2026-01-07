import { useState, useEffect } from 'react';

export interface DashboardStats {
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

export function useDashboardData() {
    const [stats, setStats] = useState<DashboardStats>({
        estudiantes: 0,
        docentes: 0,
        cursos: 0,
        pagos_pendientes: 0
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let mounted = true;

        async function fetchStats() {
            try {
                const res = await fetch('/api/dashboard/stats');
                if (res.ok) {
                    const data = await res.json();
                    if (mounted) setStats(data);
                } else {
                    if (mounted) setError('Error al cargar datos');
                }
            } catch (error) {
                console.error('Error fetching stats:', error);
                if (mounted) setError('Error de conexión');
            } finally {
                if (mounted) setLoading(false);
            }
        }

        fetchStats();

        return () => { mounted = false; };
    }, []);

    return { stats, loading, error };
}

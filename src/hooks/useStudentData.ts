import { useState, useEffect } from 'react';

export function useStudentData() {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [studentId, setStudentId] = useState<string | null>(null);
    const [data, setData] = useState<any>(null);

    useEffect(() => {
        let mounted = true;

        async function init() {
            try {
                const storedUser = localStorage.getItem('user');
                if (!storedUser) return;
                const user = JSON.parse(storedUser);

                // 1. Get Student ID
                const meRes = await fetch(`/api/me/student?userId=${user.id_usuario}`);
                if (!meRes.ok) {
                    throw new Error('No se encontró perfil de estudiante para este usuario');
                }
                const meData = await meRes.json();
                if (mounted) setStudentId(meData.id_estudiante);

                // 2. Get Full Details
                const detailsRes = await fetch(`/api/estudiantes/${meData.id_estudiante}/details-full`);
                if (!detailsRes.ok) {
                    throw new Error('Error al cargar datos del estudiante');
                }
                const detailsData = await detailsRes.json();
                if (mounted) setData(detailsData);
            } catch (err: any) {
                if (mounted) setError(err.message || 'Error desconocido');
            } finally {
                if (mounted) setLoading(false);
            }
        }
        init();

        return () => { mounted = false; };
    }, []);

    return { data, loading, error, studentId };
}

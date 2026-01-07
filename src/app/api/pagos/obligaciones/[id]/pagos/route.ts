import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const db = getDatabase();
        const pagos = db.prepare(`
      SELECT 
        id_pago, 
        id_obligacion, 
        monto, 
        fecha_pago, 
        metodo_pago as medio_pago
      FROM pagos 
      WHERE id_obligacion = ? 
      ORDER BY fecha_pago DESC
    `).all(params.id);

        return NextResponse.json(pagos);
    } catch (error) {
        console.error('Error fetching pagos for obligacion:', error);
        return NextResponse.json(
            { error: 'Error al obtener pagos' },
            { status: 500 }
        );
    }
}

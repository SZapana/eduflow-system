import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Search, Plus, Download, Edit, Trash2, Eye, DollarSign, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';

// Mock data for payments
const mockPayments = [
  { 
    id: 'PAY-001', 
    estudiante: 'Juan Carlos Pérez García',
    concepto: 'Pensión Enero 2024',
    monto: 850.00,
    fechaPago: '2024-01-15',
    metodoPago: 'Transferencia',
    estado: 'PAGADO',
    comprobante: 'B001-00234'
  },
  { 
    id: 'PAY-002', 
    estudiante: 'María Elena López Martínez',
    concepto: 'Pensión Enero 2024',
    monto: 850.00,
    fechaPago: '2024-01-14',
    metodoPago: 'Efectivo',
    estado: 'PAGADO',
    comprobante: 'B001-00235'
  },
  { 
    id: 'PAY-003', 
    estudiante: 'Carlos Alberto Rodríguez Silva',
    concepto: 'Matrícula 2024',
    monto: 1200.00,
    fechaPago: '2024-01-10',
    metodoPago: 'Tarjeta',
    estado: 'PAGADO',
    comprobante: 'B001-00236'
  },
  { 
    id: 'PAY-004', 
    estudiante: 'Ana María Torres Vega',
    concepto: 'Pensión Enero 2024',
    monto: 650.00,
    fechaPago: null,
    metodoPago: null,
    estado: 'PENDIENTE',
    comprobante: null
  },
  { 
    id: 'PAY-005', 
    estudiante: 'Luis Fernando Mendoza Ríos',
    concepto: 'Pensión Diciembre 2023',
    monto: 850.00,
    fechaPago: null,
    metodoPago: null,
    estado: 'VENCIDO',
    comprobante: null
  },
];

const mockObligations = [
  {
    id: 'OBL-001',
    estudiante: 'Juan Carlos Pérez García',
    concepto: 'Pensión Febrero 2024',
    monto: 850.00,
    fechaVencimiento: '2024-02-28',
    estado: 'PENDIENTE',
  },
  {
    id: 'OBL-002',
    estudiante: 'María Elena López Martínez',
    concepto: 'Pensión Febrero 2024',
    monto: 850.00,
    fechaVencimiento: '2024-02-28',
    estado: 'PENDIENTE',
  },
  {
    id: 'OBL-003',
    estudiante: 'Carlos Alberto Rodríguez Silva',
    concepto: 'Pensión Febrero 2024',
    monto: 850.00,
    fechaVencimiento: '2024-02-28',
    estado: 'PENDIENTE',
  },
];

export default function PaymentsPage() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [activeTab, setActiveTab] = useState<'payments' | 'obligations'>('payments');

  const filteredPayments = mockPayments.filter(payment => {
    const matchesSearch = 
      payment.estudiante.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.concepto.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || payment.estado === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const isFinanceRole = user?.role === 'ADMIN' || user?.role === 'TESORERIA';

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Pagos</h1>
            <p className="text-muted-foreground">
              {isFinanceRole ? 'Gestión de pagos y obligaciones' : 'Historial de pagos'}
            </p>
          </div>
          
          {isFinanceRole && (
            <div className="flex items-center gap-2">
              <Button variant="outline">
                <Download className="mr-2 h-4 w-4" />
                Exportar
              </Button>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Registrar Pago
              </Button>
            </div>
          )}
        </div>

        {/* Summary Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-success/10 text-success">
                  <CheckCircle className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Pagados (Mes)</p>
                  <p className="text-2xl font-bold">S/ 178,450</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-warning/10 text-warning">
                  <Clock className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Pendientes</p>
                  <p className="text-2xl font-bold">S/ 67,800</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
                  <AlertTriangle className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Vencidos</p>
                  <p className="text-2xl font-bold">S/ 23,400</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <DollarSign className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Pagos Hoy</p>
                  <p className="text-2xl font-bold">S/ 4,250</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        {isFinanceRole && (
          <div className="flex gap-2">
            <Button
              variant={activeTab === 'payments' ? 'default' : 'outline'}
              onClick={() => setActiveTab('payments')}
            >
              Pagos Realizados
            </Button>
            <Button
              variant={activeTab === 'obligations' ? 'default' : 'outline'}
              onClick={() => setActiveTab('obligations')}
            >
              Obligaciones
            </Button>
          </div>
        )}

        {/* Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Buscar por estudiante o concepto..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="PAGADO">Pagado</SelectItem>
                  <SelectItem value="PENDIENTE">Pendiente</SelectItem>
                  <SelectItem value="VENCIDO">Vencido</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Payments Table */}
        {activeTab === 'payments' && (
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Estudiante</TableHead>
                    <TableHead>Concepto</TableHead>
                    <TableHead>Monto</TableHead>
                    <TableHead>Fecha Pago</TableHead>
                    <TableHead>Método</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPayments.map((payment) => (
                    <TableRow key={payment.id}>
                      <TableCell className="font-mono text-sm">{payment.id}</TableCell>
                      <TableCell className="font-medium">{payment.estudiante}</TableCell>
                      <TableCell>{payment.concepto}</TableCell>
                      <TableCell className="font-medium">S/ {payment.monto.toFixed(2)}</TableCell>
                      <TableCell>{payment.fechaPago || '-'}</TableCell>
                      <TableCell>{payment.metodoPago || '-'}</TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={cn(
                            payment.estado === 'PAGADO' && 'bg-success/10 text-success border-success/30',
                            payment.estado === 'PENDIENTE' && 'bg-warning/10 text-warning border-warning/30',
                            payment.estado === 'VENCIDO' && 'bg-destructive/10 text-destructive border-destructive/30'
                          )}
                        >
                          {payment.estado}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Eye className="h-4 w-4" />
                          </Button>
                          {isFinanceRole && payment.estado === 'PENDIENTE' && (
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-success">
                              <CheckCircle className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}

        {/* Obligations Table */}
        {activeTab === 'obligations' && isFinanceRole && (
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Estudiante</TableHead>
                    <TableHead>Concepto</TableHead>
                    <TableHead>Monto</TableHead>
                    <TableHead>Vencimiento</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockObligations.map((obligation) => (
                    <TableRow key={obligation.id}>
                      <TableCell className="font-mono text-sm">{obligation.id}</TableCell>
                      <TableCell className="font-medium">{obligation.estudiante}</TableCell>
                      <TableCell>{obligation.concepto}</TableCell>
                      <TableCell className="font-medium">S/ {obligation.monto.toFixed(2)}</TableCell>
                      <TableCell>{obligation.fechaVencimiento}</TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className="bg-warning/10 text-warning border-warning/30"
                        >
                          {obligation.estado}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button size="sm">
                          Registrar Pago
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </div>
    </MainLayout>
  );
}

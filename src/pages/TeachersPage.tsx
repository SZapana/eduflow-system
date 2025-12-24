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
import { Search, Plus, Download, Edit, Trash2, Eye, Filter, School } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

// Mock data for teachers
const mockTeachers = [
  { 
    id: 'DOC-001', 
    codigo: 'D2024001', 
    nombres: 'Carlos Alberto', 
    apellidos: 'Mendoza Ríos',
    especialidad: 'Matemática',
    email: 'c.mendoza@edugesion.edu.pe',
    telefono: '987654321',
    estado: 'ACTIVO',
    fechaIngreso: '2018-03-01'
  },
  { 
    id: 'DOC-002', 
    codigo: 'D2024002', 
    nombres: 'María Elena', 
    apellidos: 'García López',
    especialidad: 'Comunicación',
    email: 'm.garcia@edugesion.edu.pe',
    telefono: '987654322',
    estado: 'ACTIVO',
    fechaIngreso: '2019-03-01'
  },
  { 
    id: 'DOC-003', 
    codigo: 'D2024003', 
    nombres: 'Roberto Luis', 
    apellidos: 'Rodríguez Vega',
    especialidad: 'Ciencias',
    email: 'r.rodriguez@edugesion.edu.pe',
    telefono: '987654323',
    estado: 'ACTIVO',
    fechaIngreso: '2020-03-01'
  },
  { 
    id: 'DOC-004', 
    codigo: 'D2024004', 
    nombres: 'Ana Patricia', 
    apellidos: 'Torres Silva',
    especialidad: 'Historia',
    email: 'a.torres@edugesion.edu.pe',
    telefono: '987654324',
    estado: 'ACTIVO',
    fechaIngreso: '2021-03-01'
  },
  { 
    id: 'DOC-005', 
    codigo: 'D2024005', 
    nombres: 'Jorge Manuel', 
    apellidos: 'Vargas Luna',
    especialidad: 'Inglés',
    email: 'j.vargas@edugesion.edu.pe',
    telefono: '987654325',
    estado: 'LICENCIA',
    fechaIngreso: '2017-03-01'
  },
];

export default function TeachersPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  const filteredTeachers = mockTeachers.filter(teacher => {
    const matchesSearch = 
      teacher.nombres.toLowerCase().includes(searchTerm.toLowerCase()) ||
      teacher.apellidos.toLowerCase().includes(searchTerm.toLowerCase()) ||
      teacher.especialidad.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || teacher.estado === filterStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Docentes</h1>
            <p className="text-muted-foreground">
              Gestión del personal docente
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            <Button variant="outline">
              <Download className="mr-2 h-4 w-4" />
              Exportar
            </Button>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Nuevo Docente
            </Button>
          </div>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Buscar por nombre o especialidad..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-[150px]">
                  <Filter className="mr-2 h-4 w-4" />
                  <SelectValue placeholder="Estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="ACTIVO">Activo</SelectItem>
                  <SelectItem value="LICENCIA">Con Licencia</SelectItem>
                  <SelectItem value="INACTIVO">Inactivo</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Teachers Table */}
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Código</TableHead>
                  <TableHead>Docente</TableHead>
                  <TableHead>Especialidad</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Teléfono</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTeachers.map((teacher) => (
                  <TableRow key={teacher.id}>
                    <TableCell className="font-mono text-sm">{teacher.codigo}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary">
                          <School className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-medium">{teacher.nombres} {teacher.apellidos}</p>
                          <p className="text-xs text-muted-foreground">Desde: {teacher.fechaIngreso}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{teacher.especialidad}</TableCell>
                    <TableCell className="text-sm">{teacher.email}</TableCell>
                    <TableCell>{teacher.telefono}</TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={cn(
                          teacher.estado === 'ACTIVO' && 'bg-success/10 text-success border-success/30',
                          teacher.estado === 'LICENCIA' && 'bg-warning/10 text-warning border-warning/30',
                          teacher.estado === 'INACTIVO' && 'bg-muted text-muted-foreground'
                        )}
                      >
                        {teacher.estado}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}

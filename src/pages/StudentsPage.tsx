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
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Search, Plus, Download, Edit, Trash2, Eye, Filter, GraduationCap } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

// Mock data for students
const mockStudents = [
  { 
    id: 'EST-001', 
    codigo: '2024001', 
    nombres: 'Juan Carlos', 
    apellidos: 'Pérez García',
    nivel: 'Secundaria',
    grado: '3ro',
    seccion: 'A',
    estado: 'ACTIVO',
    esInternacional: false,
    fechaIngreso: '2022-03-01'
  },
  { 
    id: 'EST-002', 
    codigo: '2024002', 
    nombres: 'María Elena', 
    apellidos: 'López Martínez',
    nivel: 'Secundaria',
    grado: '2do',
    seccion: 'B',
    estado: 'ACTIVO',
    esInternacional: false,
    fechaIngreso: '2023-03-01'
  },
  { 
    id: 'EST-003', 
    codigo: '2024003', 
    nombres: 'Carlos Alberto', 
    apellidos: 'Rodríguez Silva',
    nivel: 'Primaria',
    grado: '5to',
    seccion: 'A',
    estado: 'ACTIVO',
    esInternacional: true,
    fechaIngreso: '2024-03-01'
  },
  { 
    id: 'EST-004', 
    codigo: '2024004', 
    nombres: 'Ana María', 
    apellidos: 'Torres Vega',
    nivel: 'Inicial',
    grado: '5 años',
    seccion: 'C',
    estado: 'ACTIVO',
    esInternacional: false,
    fechaIngreso: '2024-03-01'
  },
  { 
    id: 'EST-005', 
    codigo: '2024005', 
    nombres: 'Luis Fernando', 
    apellidos: 'Mendoza Ríos',
    nivel: 'Secundaria',
    grado: '4to',
    seccion: 'B',
    estado: 'RETIRADO',
    esInternacional: false,
    fechaIngreso: '2021-03-01'
  },
  { 
    id: 'EST-006', 
    codigo: '2024006', 
    nombres: 'Sofia Valentina', 
    apellidos: 'Castro Herrera',
    nivel: 'Primaria',
    grado: '3ro',
    seccion: 'A',
    estado: 'ACTIVO',
    esInternacional: false,
    fechaIngreso: '2023-03-01'
  },
  { 
    id: 'EST-007', 
    codigo: '2024007', 
    nombres: 'Diego Alejandro', 
    apellidos: 'Vargas Luna',
    nivel: 'Secundaria',
    grado: '1ro',
    seccion: 'C',
    estado: 'ACTIVO',
    esInternacional: true,
    fechaIngreso: '2024-03-01'
  },
];

export default function StudentsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterLevel, setFilterLevel] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const filteredStudents = mockStudents.filter(student => {
    const matchesSearch = 
      student.nombres.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.apellidos.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.codigo.includes(searchTerm);
    const matchesLevel = filterLevel === 'all' || student.nivel === filterLevel;
    const matchesStatus = filterStatus === 'all' || student.estado === filterStatus;
    return matchesSearch && matchesLevel && matchesStatus;
  });

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Estudiantes</h1>
            <p className="text-muted-foreground">
              Gestión de estudiantes del colegio
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            <Button variant="outline">
              <Download className="mr-2 h-4 w-4" />
              Exportar
            </Button>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Nuevo Estudiante
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                  <DialogTitle>Registrar Nuevo Estudiante</DialogTitle>
                  <DialogDescription>
                    Complete los datos para registrar un nuevo estudiante en el sistema.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="nombres">Nombres</Label>
                      <Input id="nombres" placeholder="Nombres del estudiante" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="apellidos">Apellidos</Label>
                      <Input id="apellidos" placeholder="Apellidos del estudiante" />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="nivel">Nivel</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccionar" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="inicial">Inicial</SelectItem>
                          <SelectItem value="primaria">Primaria</SelectItem>
                          <SelectItem value="secundaria">Secundaria</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="grado">Grado</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccionar" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">1ro</SelectItem>
                          <SelectItem value="2">2do</SelectItem>
                          <SelectItem value="3">3ro</SelectItem>
                          <SelectItem value="4">4to</SelectItem>
                          <SelectItem value="5">5to</SelectItem>
                          <SelectItem value="6">6to</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="seccion">Sección</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccionar" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="a">A</SelectItem>
                          <SelectItem value="b">B</SelectItem>
                          <SelectItem value="c">C</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="fechaNacimiento">Fecha de Nacimiento</Label>
                      <Input id="fechaNacimiento" type="date" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="dni">DNI</Label>
                      <Input id="dni" placeholder="12345678" maxLength={8} />
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancelar
                  </Button>
                  <Button onClick={() => setIsDialogOpen(false)}>
                    Guardar Estudiante
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Buscar por nombre, apellido o código..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select value={filterLevel} onValueChange={setFilterLevel}>
                <SelectTrigger className="w-[150px]">
                  <Filter className="mr-2 h-4 w-4" />
                  <SelectValue placeholder="Nivel" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="Inicial">Inicial</SelectItem>
                  <SelectItem value="Primaria">Primaria</SelectItem>
                  <SelectItem value="Secundaria">Secundaria</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="ACTIVO">Activo</SelectItem>
                  <SelectItem value="RETIRADO">Retirado</SelectItem>
                  <SelectItem value="EGRESADO">Egresado</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Results Count */}
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Mostrando <span className="font-medium">{filteredStudents.length}</span> de <span className="font-medium">{mockStudents.length}</span> estudiantes
          </p>
        </div>

        {/* Students Table */}
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Código</TableHead>
                  <TableHead>Estudiante</TableHead>
                  <TableHead>Nivel</TableHead>
                  <TableHead>Grado/Sección</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Internacional</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredStudents.map((student) => (
                  <TableRow key={student.id}>
                    <TableCell className="font-mono text-sm">{student.codigo}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary">
                          <GraduationCap className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-medium">{student.nombres} {student.apellidos}</p>
                          <p className="text-xs text-muted-foreground">Ingreso: {student.fechaIngreso}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{student.nivel}</TableCell>
                    <TableCell>{student.grado} "{student.seccion}"</TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={cn(
                          student.estado === 'ACTIVO' && 'bg-success/10 text-success border-success/30',
                          student.estado === 'RETIRADO' && 'bg-destructive/10 text-destructive border-destructive/30',
                          student.estado === 'EGRESADO' && 'bg-primary/10 text-primary border-primary/30'
                        )}
                      >
                        {student.estado}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {student.esInternacional && (
                        <Badge variant="outline" className="bg-accent text-accent-foreground">
                          🌍 Sí
                        </Badge>
                      )}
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

        {/* Pagination */}
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Página 1 de 1
          </p>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" disabled>
              Anterior
            </Button>
            <Button variant="outline" size="sm" disabled>
              Siguiente
            </Button>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}

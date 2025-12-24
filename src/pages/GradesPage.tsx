import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Save, Download, Calculator } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

// Mock data for grades
const mockStudentsForGrades = [
  { id: '1', codigo: '2024001', nombres: 'Juan Carlos', apellidos: 'Pérez García', nota1: 15, nota2: 16, nota3: 14, examen: 17, promedio: 15.5 },
  { id: '2', codigo: '2024002', nombres: 'María Elena', apellidos: 'López Martínez', nota1: 18, nota2: 17, nota3: 19, examen: 18, promedio: 18.0 },
  { id: '3', codigo: '2024003', nombres: 'Carlos Alberto', apellidos: 'Rodríguez Silva', nota1: 12, nota2: 10, nota3: 11, examen: 13, promedio: 11.5 },
  { id: '4', codigo: '2024004', nombres: 'Ana María', apellidos: 'Torres Vega', nota1: 14, nota2: 15, nota3: 16, examen: 15, promedio: 15.0 },
  { id: '5', codigo: '2024005', nombres: 'Luis Fernando', apellidos: 'Mendoza Ríos', nota1: 9, nota2: 8, nota3: 10, examen: 11, promedio: 9.5 },
  { id: '6', codigo: '2024006', nombres: 'Sofia Valentina', apellidos: 'Castro Herrera', nota1: 16, nota2: 17, nota3: 16, examen: 18, promedio: 16.75 },
  { id: '7', codigo: '2024007', nombres: 'Diego Alejandro', apellidos: 'Vargas Luna', nota1: 13, nota2: 14, nota3: 12, examen: 15, promedio: 13.5 },
  { id: '8', codigo: '2024008', nombres: 'Valeria Nicole', apellidos: 'Ruiz Paredes', nota1: 17, nota2: 18, nota3: 17, examen: 19, promedio: 17.75 },
];

const evaluations = [
  { id: 'nota1', name: 'Práctica 1', weight: 20 },
  { id: 'nota2', name: 'Práctica 2', weight: 20 },
  { id: 'nota3', name: 'Trabajo', weight: 20 },
  { id: 'examen', name: 'Examen', weight: 40 },
];

export default function GradesPage() {
  const [grades, setGrades] = useState<Record<string, Record<string, number>>>(
    Object.fromEntries(
      mockStudentsForGrades.map(s => [
        s.id,
        { nota1: s.nota1, nota2: s.nota2, nota3: s.nota3, examen: s.examen }
      ])
    )
  );
  const { toast } = useToast();

  const calculateAverage = (studentGrades: Record<string, number>) => {
    const nota1 = studentGrades.nota1 * 0.2;
    const nota2 = studentGrades.nota2 * 0.2;
    const nota3 = studentGrades.nota3 * 0.2;
    const examen = studentGrades.examen * 0.4;
    return (nota1 + nota2 + nota3 + examen).toFixed(2);
  };

  const handleGradeChange = (studentId: string, evalId: string, value: string) => {
    const numValue = Math.min(20, Math.max(0, parseFloat(value) || 0));
    setGrades(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [evalId]: numValue
      }
    }));
  };

  const handleSave = () => {
    toast({
      title: 'Calificaciones guardadas',
      description: 'Las notas se han guardado correctamente.',
    });
  };

  const getGradeColor = (grade: number) => {
    if (grade >= 17) return 'text-success';
    if (grade >= 14) return 'text-primary';
    if (grade >= 11) return 'text-warning';
    return 'text-destructive';
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Registro de Calificaciones</h1>
            <p className="text-muted-foreground">
              Ingrese las notas de los estudiantes
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            <Button variant="outline">
              <Download className="mr-2 h-4 w-4" />
              Exportar
            </Button>
            <Button onClick={handleSave}>
              <Save className="mr-2 h-4 w-4" />
              Guardar
            </Button>
          </div>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="grid gap-4 sm:grid-cols-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Año Escolar</label>
                <Select defaultValue="2024">
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar año" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="2024">2024</SelectItem>
                    <SelectItem value="2023">2023</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Periodo</label>
                <Select defaultValue="1">
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar periodo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">I Bimestre</SelectItem>
                    <SelectItem value="2">II Bimestre</SelectItem>
                    <SelectItem value="3">III Bimestre</SelectItem>
                    <SelectItem value="4">IV Bimestre</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Sección</label>
                <Select defaultValue="3a-sec">
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar sección" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="3a-sec">3ro A - Secundaria</SelectItem>
                    <SelectItem value="3b-sec">3ro B - Secundaria</SelectItem>
                    <SelectItem value="2a-sec">2do A - Secundaria</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Curso</label>
                <Select defaultValue="mat">
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar curso" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="mat">Matemática</SelectItem>
                    <SelectItem value="com">Comunicación</SelectItem>
                    <SelectItem value="cie">Ciencias</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Evaluation Info */}
        <div className="flex flex-wrap gap-4">
          {evaluations.map((ev) => (
            <Badge key={ev.id} variant="outline" className="px-3 py-1">
              {ev.name}: {ev.weight}%
            </Badge>
          ))}
        </div>

        {/* Grades Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="h-5 w-5 text-primary" />
              3ro A - Secundaria | Matemática | I Bimestre 2024
            </CardTitle>
            <CardDescription>
              Ingrese notas del 0 al 20. El promedio se calcula automáticamente.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="px-4 py-3 text-left text-sm font-semibold">Código</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Estudiante</th>
                    {evaluations.map((ev) => (
                      <th key={ev.id} className="px-2 py-3 text-center text-sm font-semibold">
                        <div>{ev.name}</div>
                        <div className="text-xs font-normal text-muted-foreground">{ev.weight}%</div>
                      </th>
                    ))}
                    <th className="px-4 py-3 text-center text-sm font-semibold bg-muted/50">Promedio</th>
                  </tr>
                </thead>
                <tbody>
                  {mockStudentsForGrades.map((student) => {
                    const studentGrades = grades[student.id];
                    const average = parseFloat(calculateAverage(studentGrades));
                    return (
                      <tr key={student.id} className="border-b hover:bg-muted/30">
                        <td className="px-4 py-3 font-mono text-sm">{student.codigo}</td>
                        <td className="px-4 py-3">
                          <span className="font-medium">{student.apellidos}, {student.nombres}</span>
                        </td>
                        {evaluations.map((ev) => (
                          <td key={ev.id} className="px-2 py-2">
                            <Input
                              type="number"
                              min="0"
                              max="20"
                              step="0.5"
                              value={studentGrades[ev.id as keyof typeof studentGrades]}
                              onChange={(e) => handleGradeChange(student.id, ev.id, e.target.value)}
                              className="w-16 text-center mx-auto"
                            />
                          </td>
                        ))}
                        <td className="px-4 py-3 text-center bg-muted/50">
                          <span className={cn(
                            'text-lg font-bold',
                            getGradeColor(average)
                          )}>
                            {average}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Statistics */}
        <div className="grid gap-4 sm:grid-cols-4">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Promedio del Curso</p>
                <p className="text-3xl font-bold text-primary">14.56</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Aprobados</p>
                <p className="text-3xl font-bold text-success">6</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Desaprobados</p>
                <p className="text-3xl font-bold text-destructive">2</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Nota más alta</p>
                <p className="text-3xl font-bold text-success">18.0</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </MainLayout>
  );
}

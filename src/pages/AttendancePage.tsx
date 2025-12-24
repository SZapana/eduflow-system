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
import { Calendar, Check, Clock, X, AlertTriangle, Save, Download } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

// Mock data for attendance
const mockStudentsForAttendance = [
  { id: '1', codigo: '2024001', nombres: 'Juan Carlos', apellidos: 'Pérez García', asistencia: 'PRESENTE' },
  { id: '2', codigo: '2024002', nombres: 'María Elena', apellidos: 'López Martínez', asistencia: 'PRESENTE' },
  { id: '3', codigo: '2024003', nombres: 'Carlos Alberto', apellidos: 'Rodríguez Silva', asistencia: 'TARDANZA' },
  { id: '4', codigo: '2024004', nombres: 'Ana María', apellidos: 'Torres Vega', asistencia: 'FALTA' },
  { id: '5', codigo: '2024005', nombres: 'Luis Fernando', apellidos: 'Mendoza Ríos', asistencia: 'PRESENTE' },
  { id: '6', codigo: '2024006', nombres: 'Sofia Valentina', apellidos: 'Castro Herrera', asistencia: 'PRESENTE' },
  { id: '7', codigo: '2024007', nombres: 'Diego Alejandro', apellidos: 'Vargas Luna', asistencia: 'JUSTIFICADO' },
  { id: '8', codigo: '2024008', nombres: 'Valeria Nicole', apellidos: 'Ruiz Paredes', asistencia: 'PRESENTE' },
];

const attendanceTypes = [
  { value: 'PRESENTE', label: 'Presente', icon: Check, color: 'bg-success text-success-foreground' },
  { value: 'TARDANZA', label: 'Tardanza', icon: Clock, color: 'bg-warning text-warning-foreground' },
  { value: 'FALTA', label: 'Falta', icon: X, color: 'bg-destructive text-destructive-foreground' },
  { value: 'JUSTIFICADO', label: 'Justificado', icon: AlertTriangle, color: 'bg-primary text-primary-foreground' },
];

export default function AttendancePage() {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedSection, setSelectedSection] = useState('3a-sec');
  const [selectedCourse, setSelectedCourse] = useState('mat');
  const [attendance, setAttendance] = useState<Record<string, string>>(
    Object.fromEntries(mockStudentsForAttendance.map(s => [s.id, s.asistencia]))
  );
  const { toast } = useToast();

  const handleAttendanceChange = (studentId: string, value: string) => {
    setAttendance(prev => ({ ...prev, [studentId]: value }));
  };

  const handleSave = () => {
    toast({
      title: 'Asistencia guardada',
      description: 'Los registros de asistencia se han guardado correctamente.',
    });
  };

  const getAttendanceStats = () => {
    const values = Object.values(attendance);
    return {
      presentes: values.filter(v => v === 'PRESENTE').length,
      tardanzas: values.filter(v => v === 'TARDANZA').length,
      faltas: values.filter(v => v === 'FALTA').length,
      justificados: values.filter(v => v === 'JUSTIFICADO').length,
    };
  };

  const stats = getAttendanceStats();

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Registro de Asistencia</h1>
            <p className="text-muted-foreground">
              Marque la asistencia de los estudiantes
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
                <label className="text-sm font-medium">Fecha</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="form-input pl-9"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Sección</label>
                <Select value={selectedSection} onValueChange={setSelectedSection}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar sección" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="3a-sec">3ro A - Secundaria</SelectItem>
                    <SelectItem value="3b-sec">3ro B - Secundaria</SelectItem>
                    <SelectItem value="2a-sec">2do A - Secundaria</SelectItem>
                    <SelectItem value="2b-sec">2do B - Secundaria</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Curso</label>
                <Select value={selectedCourse} onValueChange={setSelectedCourse}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar curso" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="mat">Matemática</SelectItem>
                    <SelectItem value="com">Comunicación</SelectItem>
                    <SelectItem value="cie">Ciencias</SelectItem>
                    <SelectItem value="his">Historia</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Hora</label>
                <Select defaultValue="1">
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar hora" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1ra Hora (8:00 - 8:45)</SelectItem>
                    <SelectItem value="2">2da Hora (8:45 - 9:30)</SelectItem>
                    <SelectItem value="3">3ra Hora (9:30 - 10:15)</SelectItem>
                    <SelectItem value="4">4ta Hora (10:30 - 11:15)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-4">
          <Card className="bg-success/10 border-success/30">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Presentes</p>
                  <p className="text-3xl font-bold text-success">{stats.presentes}</p>
                </div>
                <Check className="h-8 w-8 text-success" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-warning/10 border-warning/30">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Tardanzas</p>
                  <p className="text-3xl font-bold text-warning">{stats.tardanzas}</p>
                </div>
                <Clock className="h-8 w-8 text-warning" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-destructive/10 border-destructive/30">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Faltas</p>
                  <p className="text-3xl font-bold text-destructive">{stats.faltas}</p>
                </div>
                <X className="h-8 w-8 text-destructive" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-primary/10 border-primary/30">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Justificados</p>
                  <p className="text-3xl font-bold text-primary">{stats.justificados}</p>
                </div>
                <AlertTriangle className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Attendance Grid */}
        <Card>
          <CardHeader>
            <CardTitle>3ro A - Secundaria | Matemática</CardTitle>
            <CardDescription>
              {new Date(selectedDate).toLocaleDateString('es-PE', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {mockStudentsForAttendance.map((student) => (
                <div 
                  key={student.id}
                  className="flex items-center justify-between rounded-lg border p-4 transition-colors hover:bg-muted/50"
                >
                  <div className="flex items-center gap-4">
                    <span className="font-mono text-sm text-muted-foreground">{student.codigo}</span>
                    <span className="font-medium">
                      {student.apellidos}, {student.nombres}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {attendanceTypes.map((type) => {
                      const Icon = type.icon;
                      const isSelected = attendance[student.id] === type.value;
                      return (
                        <button
                          key={type.value}
                          onClick={() => handleAttendanceChange(student.id, type.value)}
                          className={cn(
                            'flex h-10 w-10 items-center justify-center rounded-lg border-2 transition-all',
                            isSelected 
                              ? type.color + ' border-transparent' 
                              : 'border-muted bg-background hover:border-muted-foreground/30'
                          )}
                          title={type.label}
                        >
                          <Icon className="h-5 w-5" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}

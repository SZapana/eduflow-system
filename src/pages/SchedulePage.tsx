import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Clock, MapPin, User, BookOpen } from 'lucide-react';
import { cn } from '@/lib/utils';

// Mock schedule data
const days = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];
const hours = [
  { id: '1', start: '7:30', end: '8:15' },
  { id: '2', start: '8:15', end: '9:00' },
  { id: '3', start: '9:00', end: '9:45' },
  { id: '4', start: '10:00', end: '10:45' },
  { id: '5', start: '10:45', end: '11:30' },
  { id: '6', start: '11:30', end: '12:15' },
  { id: '7', start: '12:15', end: '13:00' },
];

const mockSchedule: Record<string, Record<string, { curso: string; docente: string; ambiente: string; color: string } | null>> = {
  'Lunes': {
    '1': { curso: 'Matemática', docente: 'Prof. Mendoza', ambiente: 'Aula 301', color: 'bg-chart-1/20 border-chart-1/50 text-chart-1' },
    '2': { curso: 'Matemática', docente: 'Prof. Mendoza', ambiente: 'Aula 301', color: 'bg-chart-1/20 border-chart-1/50 text-chart-1' },
    '3': { curso: 'Comunicación', docente: 'Prof. García', ambiente: 'Aula 301', color: 'bg-chart-2/20 border-chart-2/50 text-chart-2' },
    '4': { curso: 'Inglés', docente: 'Prof. Smith', ambiente: 'Lab. Idiomas', color: 'bg-chart-3/20 border-chart-3/50 text-chart-3' },
    '5': { curso: 'Historia', docente: 'Prof. Torres', ambiente: 'Aula 301', color: 'bg-chart-4/20 border-chart-4/50 text-chart-4' },
    '6': { curso: 'Ed. Física', docente: 'Prof. Vargas', ambiente: 'Patio', color: 'bg-chart-5/20 border-chart-5/50 text-chart-5' },
    '7': null,
  },
  'Martes': {
    '1': { curso: 'Ciencias', docente: 'Prof. Rodríguez', ambiente: 'Lab. Ciencias', color: 'bg-success/20 border-success/50 text-success' },
    '2': { curso: 'Ciencias', docente: 'Prof. Rodríguez', ambiente: 'Lab. Ciencias', color: 'bg-success/20 border-success/50 text-success' },
    '3': { curso: 'Matemática', docente: 'Prof. Mendoza', ambiente: 'Aula 301', color: 'bg-chart-1/20 border-chart-1/50 text-chart-1' },
    '4': { curso: 'Arte', docente: 'Prof. Luna', ambiente: 'Taller Arte', color: 'bg-warning/20 border-warning/50 text-warning' },
    '5': { curso: 'Arte', docente: 'Prof. Luna', ambiente: 'Taller Arte', color: 'bg-warning/20 border-warning/50 text-warning' },
    '6': { curso: 'Tutoría', docente: 'Prof. Mendoza', ambiente: 'Aula 301', color: 'bg-muted border-muted-foreground/30 text-muted-foreground' },
    '7': null,
  },
  'Miércoles': {
    '1': { curso: 'Comunicación', docente: 'Prof. García', ambiente: 'Aula 301', color: 'bg-chart-2/20 border-chart-2/50 text-chart-2' },
    '2': { curso: 'Comunicación', docente: 'Prof. García', ambiente: 'Aula 301', color: 'bg-chart-2/20 border-chart-2/50 text-chart-2' },
    '3': { curso: 'Historia', docente: 'Prof. Torres', ambiente: 'Aula 301', color: 'bg-chart-4/20 border-chart-4/50 text-chart-4' },
    '4': { curso: 'Matemática', docente: 'Prof. Mendoza', ambiente: 'Aula 301', color: 'bg-chart-1/20 border-chart-1/50 text-chart-1' },
    '5': { curso: 'Inglés', docente: 'Prof. Smith', ambiente: 'Lab. Idiomas', color: 'bg-chart-3/20 border-chart-3/50 text-chart-3' },
    '6': { curso: 'Inglés', docente: 'Prof. Smith', ambiente: 'Lab. Idiomas', color: 'bg-chart-3/20 border-chart-3/50 text-chart-3' },
    '7': null,
  },
  'Jueves': {
    '1': { curso: 'Ciencias', docente: 'Prof. Rodríguez', ambiente: 'Lab. Ciencias', color: 'bg-success/20 border-success/50 text-success' },
    '2': { curso: 'Matemática', docente: 'Prof. Mendoza', ambiente: 'Aula 301', color: 'bg-chart-1/20 border-chart-1/50 text-chart-1' },
    '3': { curso: 'Matemática', docente: 'Prof. Mendoza', ambiente: 'Aula 301', color: 'bg-chart-1/20 border-chart-1/50 text-chart-1' },
    '4': { curso: 'Comunicación', docente: 'Prof. García', ambiente: 'Aula 301', color: 'bg-chart-2/20 border-chart-2/50 text-chart-2' },
    '5': { curso: 'Ed. Física', docente: 'Prof. Vargas', ambiente: 'Patio', color: 'bg-chart-5/20 border-chart-5/50 text-chart-5' },
    '6': { curso: 'Ed. Física', docente: 'Prof. Vargas', ambiente: 'Patio', color: 'bg-chart-5/20 border-chart-5/50 text-chart-5' },
    '7': null,
  },
  'Viernes': {
    '1': { curso: 'Historia', docente: 'Prof. Torres', ambiente: 'Aula 301', color: 'bg-chart-4/20 border-chart-4/50 text-chart-4' },
    '2': { curso: 'Historia', docente: 'Prof. Torres', ambiente: 'Aula 301', color: 'bg-chart-4/20 border-chart-4/50 text-chart-4' },
    '3': { curso: 'Ciencias', docente: 'Prof. Rodríguez', ambiente: 'Lab. Ciencias', color: 'bg-success/20 border-success/50 text-success' },
    '4': { curso: 'Comunicación', docente: 'Prof. García', ambiente: 'Aula 301', color: 'bg-chart-2/20 border-chart-2/50 text-chart-2' },
    '5': { curso: 'Religión', docente: 'Prof. Paz', ambiente: 'Aula 301', color: 'bg-muted border-muted-foreground/30 text-muted-foreground' },
    '6': null,
    '7': null,
  },
};

export default function SchedulePage() {
  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Mi Horario</h1>
            <p className="text-muted-foreground">
              Visualiza tu horario de clases semanal
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            <Select defaultValue="3a-sec">
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Seleccionar sección" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="3a-sec">3ro A - Secundaria</SelectItem>
                <SelectItem value="3b-sec">3ro B - Secundaria</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Schedule Info */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-wrap items-center gap-6">
              <div className="flex items-center gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <BookOpen className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Sección</p>
                  <p className="font-medium">3ro A - Secundaria</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Turno</p>
                  <p className="font-medium">Mañana (7:30 - 13:00)</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Aula Base</p>
                  <p className="font-medium">Aula 301 - Pabellón A</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Schedule Grid */}
        <Card>
          <CardHeader>
            <CardTitle>Horario Semanal</CardTitle>
            <CardDescription>Año Escolar 2024 - I Bimestre</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px]">
                <thead>
                  <tr>
                    <th className="w-24 border-b px-3 py-3 text-left text-sm font-semibold bg-muted/50">Hora</th>
                    {days.map((day) => (
                      <th key={day} className="border-b px-3 py-3 text-center text-sm font-semibold bg-muted/50">
                        {day}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {hours.map((hour, hourIndex) => (
                    <tr key={hour.id}>
                      <td className="border-b px-3 py-2 text-sm">
                        <div className="flex flex-col items-center">
                          <span className="font-medium">{hour.start}</span>
                          <span className="text-xs text-muted-foreground">{hour.end}</span>
                        </div>
                      </td>
                      {days.map((day) => {
                        const slot = mockSchedule[day]?.[hour.id];
                        // Check if this is a continuation of the previous hour (same course)
                        const prevSlot = hours[hourIndex - 1] ? mockSchedule[day]?.[hours[hourIndex - 1].id] : null;
                        const isContinuation = prevSlot && slot && prevSlot.curso === slot.curso;
                        
                        if (isContinuation) {
                          return null; // Will be merged with previous cell
                        }
                        
                        // Check how many hours this course spans
                        let rowSpan = 1;
                        for (let i = hourIndex + 1; i < hours.length; i++) {
                          const nextSlot = mockSchedule[day]?.[hours[i].id];
                          if (nextSlot && slot && nextSlot.curso === slot.curso) {
                            rowSpan++;
                          } else {
                            break;
                          }
                        }
                        
                        return (
                          <td 
                            key={`${day}-${hour.id}`} 
                            className="border-b border-r p-1"
                            rowSpan={rowSpan}
                          >
                            {slot ? (
                              <div className={cn(
                                'h-full rounded-lg border-2 p-2 transition-all hover:shadow-md',
                                slot.color
                              )}>
                                <p className="font-semibold text-sm">{slot.curso}</p>
                                <div className="mt-1 space-y-0.5">
                                  <p className="text-xs flex items-center gap-1">
                                    <User className="h-3 w-3" />
                                    {slot.docente}
                                  </p>
                                  <p className="text-xs flex items-center gap-1">
                                    <MapPin className="h-3 w-3" />
                                    {slot.ambiente}
                                  </p>
                                </div>
                              </div>
                            ) : (
                              <div className="h-full rounded-lg bg-muted/30 p-2 flex items-center justify-center">
                                <span className="text-xs text-muted-foreground">Libre</span>
                              </div>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Course Legend */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Leyenda de Cursos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              {[
                { name: 'Matemática', color: 'bg-chart-1/20 border-chart-1/50' },
                { name: 'Comunicación', color: 'bg-chart-2/20 border-chart-2/50' },
                { name: 'Inglés', color: 'bg-chart-3/20 border-chart-3/50' },
                { name: 'Historia', color: 'bg-chart-4/20 border-chart-4/50' },
                { name: 'Ed. Física', color: 'bg-chart-5/20 border-chart-5/50' },
                { name: 'Ciencias', color: 'bg-success/20 border-success/50' },
                { name: 'Arte', color: 'bg-warning/20 border-warning/50' },
                { name: 'Otros', color: 'bg-muted border-muted-foreground/30' },
              ].map((course) => (
                <Badge key={course.name} variant="outline" className={cn('px-3 py-1', course.color)}>
                  {course.name}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}

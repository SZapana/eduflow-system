import { 
  Users, 
  GraduationCap, 
  School, 
  ClipboardList, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  FileText, 
  DollarSign, 
  CreditCard, 
  AlertTriangle,
  Building2,
  Percent,
  TrendingUp,
  Calendar,
  Globe,
  BarChart3,
  UserCheck,
  BookOpen,
  Wallet
} from 'lucide-react';

export interface KPIData {
  id: string;
  title: string;
  value: string | number;
  delta: number;
  deltaLabel: string;
  trend: 'up' | 'down' | 'neutral';
  icon: typeof Users;
  category: 'students' | 'staff' | 'attendance' | 'grades' | 'finance' | 'infrastructure';
  sparkline?: number[];
  description?: string;
}

// Mock KPI data - In production, this would come from API
export const mockKPIData: KPIData[] = [
  // Students KPIs (1-5)
  {
    id: 'total-students',
    title: 'Total Estudiantes',
    value: 1247,
    delta: 8.2,
    deltaLabel: 'vs año anterior',
    trend: 'up',
    icon: GraduationCap,
    category: 'students',
    sparkline: [980, 1020, 1085, 1120, 1180, 1210, 1247],
    description: 'Estudiantes registrados en el sistema',
  },
  {
    id: 'enrolled-students',
    title: 'Matriculados',
    value: 1198,
    delta: 5.4,
    deltaLabel: 'del total',
    trend: 'up',
    icon: UserCheck,
    category: 'students',
    sparkline: [950, 980, 1020, 1080, 1140, 1170, 1198],
  },
  {
    id: 'withdrawn-students',
    title: 'Retirados',
    value: 32,
    delta: -15.8,
    deltaLabel: 'vs año anterior',
    trend: 'up',
    icon: XCircle,
    category: 'students',
  },
  {
    id: 'graduated-students',
    title: 'Graduados (2024)',
    value: 156,
    delta: 12.3,
    deltaLabel: 'vs 2023',
    trend: 'up',
    icon: GraduationCap,
    category: 'students',
  },
  {
    id: 'international-students',
    title: 'Estudiantes Internacionales',
    value: 23,
    delta: 4,
    deltaLabel: 'nuevos este año',
    trend: 'up',
    icon: Globe,
    category: 'students',
    description: '3 visas próximas a vencer',
  },

  // Staff KPIs (6-8)
  {
    id: 'active-teachers',
    title: 'Docentes Activos',
    value: 78,
    delta: 2.6,
    deltaLabel: 'vs semestre anterior',
    trend: 'up',
    icon: School,
    category: 'staff',
    sparkline: [68, 70, 72, 74, 75, 77, 78],
  },
  {
    id: 'active-sections',
    title: 'Secciones Activas',
    value: 45,
    delta: 0,
    deltaLabel: 'sin cambios',
    trend: 'neutral',
    icon: ClipboardList,
    category: 'staff',
  },
  {
    id: 'avg-occupation',
    title: 'Ocupación Promedio',
    value: '87%',
    delta: 3.2,
    deltaLabel: 'vs capacidad',
    trend: 'up',
    icon: Percent,
    category: 'staff',
    description: '5 secciones sobre 90%',
  },

  // Attendance KPIs (9-13)
  {
    id: 'attendance-rate',
    title: '% Asistencia (Mes)',
    value: '94.2%',
    delta: 1.8,
    deltaLabel: 'vs mes anterior',
    trend: 'up',
    icon: CheckCircle2,
    category: 'attendance',
    sparkline: [91, 92, 93, 92, 94, 93, 94],
  },
  {
    id: 'tardiness-count',
    title: 'Tardanzas (Mes)',
    value: 342,
    delta: -8.5,
    deltaLabel: 'vs mes anterior',
    trend: 'up',
    icon: Clock,
    category: 'attendance',
  },
  {
    id: 'absence-count',
    title: 'Faltas (Mes)',
    value: 187,
    delta: -12.3,
    deltaLabel: 'vs mes anterior',
    trend: 'up',
    icon: XCircle,
    category: 'attendance',
  },
  {
    id: 'evaluations-completed',
    title: 'Evaluaciones Realizadas',
    value: 234,
    delta: 15.2,
    deltaLabel: 'este periodo',
    trend: 'up',
    icon: FileText,
    category: 'attendance',
  },

  // Grades KPIs (14-16)
  {
    id: 'avg-grade',
    title: 'Promedio General',
    value: '14.7',
    delta: 0.5,
    deltaLabel: 'vs periodo anterior',
    trend: 'up',
    icon: TrendingUp,
    category: 'grades',
    sparkline: [14.0, 14.2, 14.3, 14.5, 14.6, 14.7, 14.7],
  },
  {
    id: 'failing-rate',
    title: '% Desaprobados',
    value: '8.3%',
    delta: -2.1,
    deltaLabel: 'vs periodo anterior',
    trend: 'up',
    icon: AlertTriangle,
    category: 'grades',
  },
  {
    id: 'courses-count',
    title: 'Cursos Activos',
    value: 86,
    delta: 4,
    deltaLabel: 'nuevos este año',
    trend: 'up',
    icon: BookOpen,
    category: 'grades',
  },

  // Finance KPIs (17-20)
  {
    id: 'pending-obligations',
    title: 'Obligaciones Pendientes',
    value: 423,
    delta: -5.2,
    deltaLabel: 'vs mes anterior',
    trend: 'up',
    icon: CreditCard,
    category: 'finance',
  },
  {
    id: 'overdue-obligations',
    title: 'Obligaciones Vencidas',
    value: 67,
    delta: 12.5,
    deltaLabel: 'vs mes anterior',
    trend: 'down',
    icon: AlertTriangle,
    category: 'finance',
    description: 'Requiere atención',
  },
  {
    id: 'pending-amount',
    title: 'Monto Pendiente',
    value: 'S/ 245,800',
    delta: -3.4,
    deltaLabel: 'vs mes anterior',
    trend: 'up',
    icon: Wallet,
    category: 'finance',
  },
  {
    id: 'monthly-revenue',
    title: 'Recaudación (Mes)',
    value: 'S/ 178,450',
    delta: 8.7,
    deltaLabel: 'vs mes anterior',
    trend: 'up',
    icon: DollarSign,
    category: 'finance',
    sparkline: [140000, 152000, 158000, 165000, 170000, 175000, 178450],
  },
];

export const topSectionsWithAbsences = [
  { section: '3ro A - Secundaria', absences: 28, students: 32 },
  { section: '2do B - Secundaria', absences: 24, students: 30 },
  { section: '4to A - Secundaria', absences: 22, students: 31 },
  { section: '1ro C - Secundaria', absences: 20, students: 29 },
  { section: '5to B - Secundaria', absences: 18, students: 28 },
];

export const topCoursesLowestGrades = [
  { course: 'Matemática', grade: 12.3, teacher: 'Prof. Rodríguez' },
  { course: 'Física', grade: 12.8, teacher: 'Prof. García' },
  { course: 'Química', grade: 13.1, teacher: 'Prof. López' },
  { course: 'Inglés', grade: 13.4, teacher: 'Prof. Smith' },
  { course: 'Historia', grade: 13.6, teacher: 'Prof. Mendoza' },
];

export const recentPayments = [
  { id: 'PAY-001', student: 'Juan Pérez', amount: 850, date: '2024-01-15', status: 'completed' },
  { id: 'PAY-002', student: 'María García', amount: 850, date: '2024-01-15', status: 'completed' },
  { id: 'PAY-003', student: 'Carlos López', amount: 1200, date: '2024-01-14', status: 'completed' },
  { id: 'PAY-004', student: 'Ana Rodríguez', amount: 650, date: '2024-01-14', status: 'pending' },
  { id: 'PAY-005', student: 'Luis Torres', amount: 850, date: '2024-01-13', status: 'completed' },
];

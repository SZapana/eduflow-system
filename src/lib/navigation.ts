import { 
  LayoutDashboard, 
  Users, 
  GraduationCap, 
  BookOpen, 
  Calendar, 
  ClipboardCheck, 
  FileText, 
  DollarSign, 
  Building2, 
  Settings, 
  Shield,
  UserCircle,
  UsersRound,
  School,
  Clock,
  CreditCard,
  BarChart3,
  BookMarked,
  UserCheck,
  CalendarDays,
  Wallet,
  ClipboardList,
  type LucideIcon
} from 'lucide-react';

export interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
  children?: NavItem[];
}

export interface NavSection {
  title: string;
  items: NavItem[];
  roles: string[];
}

export const navigationConfig: NavSection[] = [
  {
    title: 'Principal',
    roles: ['ADMIN', 'SECRETARIA', 'DOCENTE', 'TESORERIA', 'APODERADO', 'ESTUDIANTE'],
    items: [
      {
        title: 'Dashboard',
        href: '/dashboard',
        icon: LayoutDashboard,
      },
    ],
  },
  {
    title: 'Seguridad',
    roles: ['ADMIN'],
    items: [
      {
        title: 'Usuarios',
        href: '/users',
        icon: Users,
      },
      {
        title: 'Roles',
        href: '/roles',
        icon: Shield,
      },
    ],
  },
  {
    title: 'Gestión de Personas',
    roles: ['ADMIN', 'SECRETARIA'],
    items: [
      {
        title: 'Personas',
        href: '/people',
        icon: UserCircle,
      },
      {
        title: 'Estudiantes',
        href: '/students',
        icon: GraduationCap,
      },
      {
        title: 'Docentes',
        href: '/teachers',
        icon: School,
      },
      {
        title: 'Apoderados',
        href: '/guardians',
        icon: UsersRound,
      },
    ],
  },
  {
    title: 'Académico',
    roles: ['ADMIN', 'SECRETARIA'],
    items: [
      {
        title: 'Años Escolares',
        href: '/school-years',
        icon: CalendarDays,
      },
      {
        title: 'Periodos',
        href: '/periods',
        icon: Calendar,
      },
      {
        title: 'Niveles Educativos',
        href: '/levels',
        icon: BookMarked,
      },
      {
        title: 'Grados',
        href: '/grades',
        icon: BookOpen,
      },
      {
        title: 'Secciones',
        href: '/sections',
        icon: ClipboardList,
      },
      {
        title: 'Áreas Curriculares',
        href: '/curriculum-areas',
        icon: FileText,
      },
      {
        title: 'Cursos',
        href: '/courses',
        icon: BookOpen,
      },
      {
        title: 'Matrículas',
        href: '/enrollments',
        icon: UserCheck,
        badge: 'Nuevo',
      },
    ],
  },
  {
    title: 'Horarios',
    roles: ['ADMIN', 'DOCENTE'],
    items: [
      {
        title: 'Horarios Base',
        href: '/schedules',
        icon: Clock,
      },
      {
        title: 'Detalle Horario',
        href: '/schedule-details',
        icon: Calendar,
      },
    ],
  },
  {
    title: 'Mi Horario',
    roles: ['DOCENTE', 'ESTUDIANTE'],
    items: [
      {
        title: 'Ver Horario',
        href: '/my-schedule',
        icon: Clock,
      },
    ],
  },
  {
    title: 'Asistencia',
    roles: ['ADMIN', 'DOCENTE'],
    items: [
      {
        title: 'Registrar Asistencia',
        href: '/attendance/register',
        icon: ClipboardCheck,
      },
      {
        title: 'Reportes',
        href: '/attendance/reports',
        icon: BarChart3,
      },
    ],
  },
  {
    title: 'Mi Asistencia',
    roles: ['ESTUDIANTE', 'APODERADO'],
    items: [
      {
        title: 'Ver Asistencia',
        href: '/my-attendance',
        icon: ClipboardCheck,
      },
    ],
  },
  {
    title: 'Calificaciones',
    roles: ['ADMIN', 'DOCENTE'],
    items: [
      {
        title: 'Evaluaciones',
        href: '/evaluations',
        icon: FileText,
      },
      {
        title: 'Registrar Notas',
        href: '/grades/register',
        icon: ClipboardCheck,
      },
      {
        title: 'Reportes',
        href: '/grades/reports',
        icon: BarChart3,
      },
    ],
  },
  {
    title: 'Mis Calificaciones',
    roles: ['ESTUDIANTE', 'APODERADO'],
    items: [
      {
        title: 'Ver Notas',
        href: '/my-grades',
        icon: FileText,
      },
    ],
  },
  {
    title: 'Finanzas',
    roles: ['ADMIN', 'TESORERIA'],
    items: [
      {
        title: 'Conceptos de Pago',
        href: '/payment-concepts',
        icon: Wallet,
      },
      {
        title: 'Obligaciones',
        href: '/obligations',
        icon: CreditCard,
      },
      {
        title: 'Pagos',
        href: '/payments',
        icon: DollarSign,
      },
      {
        title: 'Morosidad',
        href: '/delinquency',
        icon: BarChart3,
      },
    ],
  },
  {
    title: 'Estado de Cuenta',
    roles: ['APODERADO'],
    items: [
      {
        title: 'Obligaciones',
        href: '/my-obligations',
        icon: CreditCard,
      },
      {
        title: 'Pagos Realizados',
        href: '/my-payments',
        icon: DollarSign,
      },
    ],
  },
  {
    title: 'Infraestructura',
    roles: ['ADMIN'],
    items: [
      {
        title: 'Ambientes',
        href: '/environments',
        icon: Building2,
      },
    ],
  },
  {
    title: 'Reportes',
    roles: ['ADMIN', 'SECRETARIA', 'TESORERIA'],
    items: [
      {
        title: 'Generar Reportes',
        href: '/reports',
        icon: BarChart3,
      },
    ],
  },
  {
    title: 'Configuración',
    roles: ['ADMIN'],
    items: [
      {
        title: 'Ajustes',
        href: '/settings',
        icon: Settings,
      },
    ],
  },
];

export function getNavigationForRole(role: string): NavSection[] {
  return navigationConfig.filter(section => section.roles.includes(role));
}

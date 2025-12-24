// Supabase Configuration
// These are public/anon keys - safe to include in client code
export const SUPABASE_CONFIG = {
  url: "https://ovezfwcoeqctezjintcc.supabase.co",
  anonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im92ZXpmd2NvZXFjdGV6amludGNjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY0NTE1NzMsImV4cCI6MjA4MjAyNzU3M30.LP9vqJj2BKPsUqmvhDY7KcdgQfF5KXkJ7WJ0ItpAZf4",
};

// App Configuration
export const APP_CONFIG = {
  name: "EduGestión",
  description: "Sistema de Gestión Escolar",
  version: "1.0.0",
};

// Demo Credentials - For testing purposes only
export const DEMO_CREDENTIALS = [
  { role: "ADMIN", username: "admin", password: "Admin@12345", description: "Acceso total al sistema" },
  { role: "SECRETARIA", username: "secretaria", password: "Secr@12345", description: "Gestión de matrículas y estudiantes" },
  { role: "DOCENTE", username: "docente", password: "Doc@12345", description: "Asistencia, calificaciones, horarios" },
  { role: "TESORERIA", username: "tesoreria", password: "Teso@12345", description: "Finanzas y pagos" },
  { role: "APODERADO", username: "apoderado", password: "Apo@12345", description: "Ver info de estudiantes asociados" },
  { role: "ESTUDIANTE", username: "estudiante", password: "Estu@12345", description: "Ver horarios, notas, asistencia" },
];

// Role Access Levels
export const ROLE_ACCESS = {
  ADMIN: {
    level: 100,
    modules: ['dashboard', 'users', 'roles', 'people', 'students', 'teachers', 'guardians', 'academic', 'schedules', 'attendance', 'grades', 'finance', 'infrastructure', 'reports'],
  },
  SECRETARIA: {
    level: 70,
    modules: ['dashboard', 'students', 'guardians', 'enrollments', 'sections', 'reports'],
  },
  DOCENTE: {
    level: 50,
    modules: ['dashboard', 'my-schedule', 'attendance', 'grades', 'students'],
  },
  TESORERIA: {
    level: 60,
    modules: ['dashboard', 'finance', 'payments', 'obligations', 'reports'],
  },
  APODERADO: {
    level: 20,
    modules: ['dashboard', 'my-students', 'attendance-view', 'grades-view', 'payments-view'],
  },
  ESTUDIANTE: {
    level: 10,
    modules: ['dashboard', 'my-schedule', 'my-attendance', 'my-grades'],
  },
};

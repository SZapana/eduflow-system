import { MainLayout } from '@/components/layout/MainLayout';
import { KPICard } from '@/components/dashboard/KPICard';
import { useAuth } from '@/contexts/AuthContext';
import { mockKPIData, topSectionsWithAbsences, topCoursesLowestGrades, recentPayments } from '@/lib/mockData';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Legend,
  Area,
  AreaChart
} from 'recharts';
import { Calendar, Download, RefreshCw, Filter, TrendingUp, AlertCircle, Users, DollarSign } from 'lucide-react';
import { cn } from '@/lib/utils';

// Chart data
const attendanceChartData = [
  { month: 'Ene', presentes: 94, tardanzas: 4, faltas: 2 },
  { month: 'Feb', presentes: 92, tardanzas: 5, faltas: 3 },
  { month: 'Mar', presentes: 93, tardanzas: 4, faltas: 3 },
  { month: 'Abr', presentes: 91, tardanzas: 6, faltas: 3 },
  { month: 'May', presentes: 94, tardanzas: 4, faltas: 2 },
  { month: 'Jun', presentes: 95, tardanzas: 3, faltas: 2 },
];

const enrollmentByLevelData = [
  { name: 'Inicial', value: 180, color: 'hsl(239 84% 67%)' },
  { name: 'Primaria', value: 520, color: 'hsl(160 84% 39%)' },
  { name: 'Secundaria', value: 498, color: 'hsl(38 92% 50%)' },
];

const revenueChartData = [
  { month: 'Jul', ingresos: 145000 },
  { month: 'Ago', ingresos: 158000 },
  { month: 'Sep', ingresos: 162000 },
  { month: 'Oct', ingresos: 155000 },
  { month: 'Nov', ingresos: 170000 },
  { month: 'Dic', ingresos: 178450 },
];

const gradesDistributionData = [
  { range: '0-10', count: 45, fill: 'hsl(0 84% 60%)' },
  { range: '11-13', count: 180, fill: 'hsl(38 92% 50%)' },
  { range: '14-16', count: 420, fill: 'hsl(160 84% 39%)' },
  { range: '17-20', count: 290, fill: 'hsl(239 84% 67%)' },
];

export default function DashboardPage() {
  const { user } = useAuth();

  const getKPIsForRole = () => {
    if (!user) return [];
    
    switch (user.role) {
      case 'ADMIN':
        return mockKPIData;
      case 'SECRETARIA':
        return mockKPIData.filter(kpi => ['students', 'staff'].includes(kpi.category));
      case 'DOCENTE':
        return mockKPIData.filter(kpi => ['attendance', 'grades'].includes(kpi.category));
      case 'TESORERIA':
        return mockKPIData.filter(kpi => kpi.category === 'finance');
      case 'APODERADO':
      case 'ESTUDIANTE':
        return mockKPIData.filter(kpi => 
          ['attendance-rate', 'avg-grade', 'pending-obligations'].includes(kpi.id)
        );
      default:
        return mockKPIData.slice(0, 6);
    }
  };

  const kpis = getKPIsForRole();
  const showFullDashboard = user?.role === 'ADMIN' || user?.role === 'SECRETARIA';
  const showFinanceDashboard = user?.role === 'ADMIN' || user?.role === 'TESORERIA';

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
            <p className="text-muted-foreground">
              Bienvenido, {user?.fullName}. Vista general del sistema.
            </p>
          </div>
          
          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <Select defaultValue="2024">
              <SelectTrigger className="w-[140px]">
                <Calendar className="mr-2 h-4 w-4" />
                <SelectValue placeholder="Año" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="2024">2024</SelectItem>
                <SelectItem value="2023">2023</SelectItem>
                <SelectItem value="2022">2022</SelectItem>
              </SelectContent>
            </Select>
            
            <Select defaultValue="1">
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Periodo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">I Bimestre</SelectItem>
                <SelectItem value="2">II Bimestre</SelectItem>
                <SelectItem value="3">III Bimestre</SelectItem>
                <SelectItem value="4">IV Bimestre</SelectItem>
              </SelectContent>
            </Select>
            
            <Button variant="outline" size="icon">
              <RefreshCw className="h-4 w-4" />
            </Button>
            
            <Button variant="outline">
              <Download className="mr-2 h-4 w-4" />
              Exportar
            </Button>
          </div>
        </div>

        {/* Demo Warning */}
        <div className="rounded-lg border border-warning/50 bg-warning/10 p-4">
          <div className="flex items-center gap-3">
            <AlertCircle className="h-5 w-5 text-warning" />
            <div>
              <p className="font-medium text-warning">Modo Demostración</p>
              <p className="text-sm text-muted-foreground">
                Los datos mostrados son de ejemplo. Conecte la base de datos para ver información real.
              </p>
            </div>
          </div>
        </div>

        {/* KPI Cards Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 stagger-animation">
          {kpis.slice(0, 8).map((kpi) => (
            <KPICard
              key={kpi.id}
              title={kpi.title}
              value={kpi.value}
              delta={kpi.delta}
              deltaLabel={kpi.deltaLabel}
              trend={kpi.trend}
              icon={kpi.icon}
              sparkline={kpi.sparkline}
              description={kpi.description}
            />
          ))}
        </div>

        {/* More KPIs for Admin */}
        {showFullDashboard && kpis.length > 8 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 stagger-animation">
            {kpis.slice(8, 12).map((kpi) => (
              <KPICard
                key={kpi.id}
                title={kpi.title}
                value={kpi.value}
                delta={kpi.delta}
                deltaLabel={kpi.deltaLabel}
                trend={kpi.trend}
                icon={kpi.icon}
                sparkline={kpi.sparkline}
                description={kpi.description}
              />
            ))}
          </div>
        )}

        {/* Finance KPIs */}
        {showFinanceDashboard && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 stagger-animation">
            {kpis.filter(k => k.category === 'finance').map((kpi) => (
              <KPICard
                key={kpi.id}
                title={kpi.title}
                value={kpi.value}
                delta={kpi.delta}
                deltaLabel={kpi.deltaLabel}
                trend={kpi.trend}
                icon={kpi.icon}
                sparkline={kpi.sparkline}
                description={kpi.description}
              />
            ))}
          </div>
        )}

        {/* Charts Row */}
        {showFullDashboard && (
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Attendance Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-primary" />
                  Evolución de Asistencia
                </CardTitle>
                <CardDescription>Porcentaje mensual por tipo</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={attendanceChartData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="month" className="text-xs" />
                    <YAxis className="text-xs" />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: 'var(--radius)'
                      }}
                    />
                    <Legend />
                    <Area 
                      type="monotone" 
                      dataKey="presentes" 
                      stackId="1" 
                      stroke="hsl(160 84% 39%)" 
                      fill="hsl(160 84% 39% / 0.5)" 
                      name="Presentes %"
                    />
                    <Area 
                      type="monotone" 
                      dataKey="tardanzas" 
                      stackId="2" 
                      stroke="hsl(38 92% 50%)" 
                      fill="hsl(38 92% 50% / 0.5)" 
                      name="Tardanzas %"
                    />
                    <Area 
                      type="monotone" 
                      dataKey="faltas" 
                      stackId="3" 
                      stroke="hsl(0 84% 60%)" 
                      fill="hsl(0 84% 60% / 0.5)" 
                      name="Faltas %"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Enrollment by Level */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  Matrícula por Nivel
                </CardTitle>
                <CardDescription>Distribución de estudiantes</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={enrollmentByLevelData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {enrollmentByLevelData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: 'var(--radius)'
                      }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Finance Charts */}
        {showFinanceDashboard && (
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Revenue Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-primary" />
                  Recaudación Mensual
                </CardTitle>
                <CardDescription>Últimos 6 meses en soles</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={revenueChartData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="month" className="text-xs" />
                    <YAxis className="text-xs" tickFormatter={(value) => `${value / 1000}k`} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: 'var(--radius)'
                      }}
                      formatter={(value: number) => [`S/ ${value.toLocaleString()}`, 'Ingresos']}
                    />
                    <Bar dataKey="ingresos" fill="hsl(239 84% 67%)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Grades Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  Distribución de Notas
                </CardTitle>
                <CardDescription>Cantidad de estudiantes por rango</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={gradesDistributionData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis type="number" className="text-xs" />
                    <YAxis dataKey="range" type="category" className="text-xs" width={60} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: 'var(--radius)'
                      }}
                    />
                    <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                      {gradesDistributionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Tables Row */}
        {showFullDashboard && (
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Top Sections with Absences */}
            <Card>
              <CardHeader>
                <CardTitle>Top 5 Secciones con Más Faltas</CardTitle>
                <CardDescription>Este mes</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {topSectionsWithAbsences.map((item, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-sm font-medium">
                          {index + 1}
                        </span>
                        <div>
                          <p className="font-medium">{item.section}</p>
                          <p className="text-xs text-muted-foreground">{item.students} estudiantes</p>
                        </div>
                      </div>
                      <Badge variant={index < 2 ? 'destructive' : 'secondary'}>
                        {item.absences} faltas
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Top Courses Lowest Grades */}
            <Card>
              <CardHeader>
                <CardTitle>Cursos con Menor Promedio</CardTitle>
                <CardDescription>Requieren atención</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {topCoursesLowestGrades.map((item, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-sm font-medium">
                          {index + 1}
                        </span>
                        <div>
                          <p className="font-medium">{item.course}</p>
                          <p className="text-xs text-muted-foreground">{item.teacher}</p>
                        </div>
                      </div>
                      <Badge 
                        variant="outline"
                        className={cn(
                          item.grade < 13 ? 'border-warning text-warning' : ''
                        )}
                      >
                        {item.grade.toFixed(1)}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Recent Payments */}
        {showFinanceDashboard && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Pagos Recientes</CardTitle>
                  <CardDescription>Últimas transacciones registradas</CardDescription>
                </div>
                <Button variant="outline" size="sm">
                  Ver todos
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Estudiante</th>
                      <th>Monto</th>
                      <th>Fecha</th>
                      <th>Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentPayments.map((payment) => (
                      <tr key={payment.id}>
                        <td className="font-mono text-sm">{payment.id}</td>
                        <td>{payment.student}</td>
                        <td className="font-medium">S/ {payment.amount.toLocaleString()}</td>
                        <td className="text-muted-foreground">{payment.date}</td>
                        <td>
                          <Badge
                            variant={payment.status === 'completed' ? 'default' : 'secondary'}
                            className={cn(
                              payment.status === 'completed' 
                                ? 'bg-success/10 text-success hover:bg-success/20' 
                                : 'bg-warning/10 text-warning hover:bg-warning/20'
                            )}
                          >
                            {payment.status === 'completed' ? 'Completado' : 'Pendiente'}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </MainLayout>
  );
}

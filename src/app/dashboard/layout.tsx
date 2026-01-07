'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    LayoutDashboard,
    Users,
    GraduationCap,
    BookOpen,
    Calendar,
    CreditCard,
    Settings,
    LogOut,
    Menu,
    X,
    Bell,
    Search
} from 'lucide-react';
import Link from 'next/link';

interface User {
    id_usuario: string;
    username: string;
    id_rol: string;
    nivel_acceso: number;
}

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [user, setUser] = useState<User | null>(null);
    const router = useRouter();

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (!storedUser) {
            router.push('/');
            return;
        }
        setUser(JSON.parse(storedUser));
    }, [router]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        router.push('/');
    };

    // Menu Logic
    const allMenuItems = [
        // Admin / Director / Secretary items
        { icon: LayoutDashboard, label: 'Dashboard', href: '/dashboard', roles: ['ADMIN', 'DIRECTOR', 'SECRETARIA'] },
        { icon: Users, label: 'Personas', href: '/dashboard/personas', roles: ['ADMIN', 'DIRECTOR', 'SECRETARIA'] },
        { icon: GraduationCap, label: 'Estudiantes', href: '/dashboard/estudiantes', roles: ['ADMIN', 'DIRECTOR', 'SECRETARIA'] },
        { icon: BookOpen, label: 'Gestor Académico', href: '/dashboard/gestor', roles: ['ADMIN', 'DIRECTOR'] },
        { icon: Users, label: 'Docentes', href: '/dashboard/docentes', roles: ['ADMIN', 'DIRECTOR', 'SECRETARIA'] },
        { icon: BookOpen, label: 'Matrículas', href: '/dashboard/matriculas', roles: ['ADMIN', 'SECRETARIA'] },
        { icon: BookOpen, label: 'Cursos', href: '/dashboard/cursos', roles: ['ADMIN', 'DIRECTOR'] },
        { icon: Calendar, label: 'Horarios', href: '/dashboard/horarios', roles: ['ADMIN', 'DIRECTOR', 'SECRETARIA', 'DOCENTE'] },
        { icon: Calendar, label: 'Asistencias', href: '/dashboard/asistencias', roles: ['ADMIN', 'DOCENTE'] },
        { icon: CreditCard, label: 'Pagos', href: '/dashboard/pagos', roles: ['ADMIN', 'SECRETARIA'] },
        { icon: Settings, label: 'Configuración', href: '/dashboard/configuracion', roles: ['ADMIN'] },

        // Student items
        { icon: LayoutDashboard, label: 'Mi Panel', href: '/dashboard/estudiante', roles: ['ESTUDIANTE'] },
        // { icon: Calendar, label: 'Mi Horario', href: '/dashboard/estudiante/horario', roles: ['ESTUDIANTE'] },
    ];

    const getRoleName = (level: number) => {
        if (level >= 100) return 'ADMIN';
        if (level >= 90) return 'DIRECTOR';
        if (level >= 80) return 'DOCENTE';
        if (level >= 70) return 'SECRETARIA';
        if (level === 40) return 'ESTUDIANTE';
        return 'GUEST';
    };

    const userRole = user ? getRoleName(user.nivel_acceso) : 'GUEST';

    const filteredMenu = allMenuItems.filter(item => {
        if (!item.roles) return true;
        return item.roles.includes(userRole);
    });

    if (!user) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background flex">
            {/* Mobile Overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={`
        sidebar fixed lg:static inset-y-0 left-0 z-50
        w-64 flex flex-col
        transform transition-transform duration-300
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
                {/* Logo */}
                <div className="h-16 flex items-center justify-between px-4 border-b border-border">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                            <GraduationCap className="w-5 h-5 text-white" />
                        </div>
                        <span className="font-bold text-lg">SGAI</span>
                    </div>
                    <button
                        className="lg:hidden text-muted hover:text-foreground"
                        onClick={() => setSidebarOpen(false)}
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 py-4 overflow-y-auto">
                    {filteredMenu.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            className="flex items-center gap-3 px-4 py-3 text-muted hover:text-foreground hover:bg-primary/10 transition-colors"
                        >
                            <item.icon className="w-5 h-5" />
                            <span>{item.label}</span>
                        </Link>
                    ))}
                </nav>

                {/* User */}
                <div className="p-4 border-t border-border">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                            <span className="text-primary font-semibold">
                                {user.username.charAt(0).toUpperCase()}
                            </span>
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="font-medium truncate">{user.username}</p>
                            <p className="text-xs text-muted">Nivel: {user.nivel_acceso}</p>
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 w-full px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                    >
                        <LogOut className="w-4 h-4" />
                        Cerrar Sesión
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0">
                {/* Header */}
                <header className="h-16 flex items-center justify-between px-4 border-b border-border bg-background/80 backdrop-blur-sm sticky top-0 z-30">
                    <div className="flex items-center gap-4">
                        <button
                            className="lg:hidden text-muted hover:text-foreground"
                            onClick={() => setSidebarOpen(true)}
                        >
                            <Menu className="w-6 h-6" />
                        </button>
                        <div className="relative hidden sm:block">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                            <input
                                type="search"
                                placeholder="Buscar..."
                                className="input-field input-with-icon w-64"
                            />
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <button className="relative p-2 text-muted hover:text-foreground transition-colors">
                            <Bell className="w-5 h-5" />
                            <span className="absolute top-1 right-1 w-2 h-2 bg-accent rounded-full" />
                        </button>
                    </div>
                </header>

                {/* Content */}
                <main className="flex-1 p-6 overflow-auto">
                    {children}
                </main>
            </div>
        </div>
    );
}

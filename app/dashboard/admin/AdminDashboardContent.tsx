"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import TicketRow from "@/components/admin/TicketRow";
import {
  Ticket as TicketIcon,
  Search,
  SlidersHorizontal,
  Clock,
  CheckCircle2,
  Activity,
  FileText,
  ShieldAlert,
  LogOut,
  BellRing,
  FilterX
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { signOut } from "next-auth/react";

interface AdminUser {
  name: string;
  email: string;
}

interface TicketAdmin {
  id: string;
  user: {
    name: string;
    email: string;
    department: string;
  };
  title: string;
  description: string;
  priority: "BAJA" | "MEDIA" | "ALTA";
  status: "PENDIENTE" | "EN_PROCESO" | "RESUELTO";
  createdAt: string;
}

interface AdminDashboardContentProps {
  user: AdminUser;
  initialTickets: TicketAdmin[];
  currentStatusFilter?: string;
}

const INITIAL_ADMIN_TICKETS: TicketAdmin[] = [
  {
    id: "TCK-8721",
    user: { name: "Carlos Martínez", email: "carlos.m@devops.com", department: "DevOps / Infraestructura" },
    title: "Caída del servidor de producción (API Gateway)",
    description: "El balanceador de carga ha dejado de recibir peticiones en la IP principal. Todo el backend de producción se encuentra offline.",
    priority: "ALTA",
    status: "PENDIENTE",
    createdAt: "2026-06-03",
  },
  {
    id: "TCK-7612",
    user: { name: "Elena Gómez", email: "elena.g@dev.com", department: "Desarrollo Backend" },
    title: "Error de despliegue en AWS (Pipeline roto)",
    description: "Fallo en el deploy automático del entorno de staging debido a un problema con los roles IAM y permisos de ECS.",
    priority: "ALTA",
    status: "EN_PROCESO",
    createdAt: "2026-06-03",
  },
  {
    id: "TCK-5412",
    user: { name: "Ana Martínez", email: "ana.martinez@diseno.com", department: "Diseño & UX" },
    title: "Licencia expirada de Adobe CC",
    description: "Al abrir Photoshop e Illustrator aparece una alerta indicando que la suscripción ha finalizado y se requiere renovación.",
    priority: "MEDIA",
    status: "EN_PROCESO",
    createdAt: "2026-06-02",
  },
  {
    id: "TCK-4321",
    user: { name: "Jorge Ruiz", email: "jorge.ruiz@qa.com", department: "Control de Calidad (QA)" },
    title: "Laptop de desarrollo no enciende",
    description: "La MacBook Pro de pruebas se apagó repentinamente durante una prueba de carga y no responde al cargador ni al botón de encendido.",
    priority: "ALTA",
    status: "PENDIENTE",
    createdAt: "2026-06-02",
  },
  {
    id: "TCK-3210",
    user: { name: "David León", email: "david.leon@ventas.com", department: "Ventas Internacionales" },
    title: "Solicitud de nuevo monitor de 27 pulgadas",
    description: "Petición de hardware adicional para el puesto de trabajo en la oficina principal. Aprobado previamente por el jefe del área.",
    priority: "BAJA",
    status: "RESUELTO",
    createdAt: "2026-05-28",
  },
  {
    id: "TCK-2908",
    user: { name: "Sofía Castro", email: "sofia.c@finanzas.com", department: "Finanzas & Contabilidad" },
    title: "Fallo de conexión a la VPN corporativa",
    description: "Al intentar conectar desde la red del hogar, la VPN se queda colgada en la fase de autenticación y lanza un error de timeout.",
    priority: "MEDIA",
    status: "PENDIENTE",
    createdAt: "2026-06-03",
  },
  {
    id: "TCK-1985",
    user: { name: "Lucía Sanz", email: "lucia.s@rrhh.com", department: "Recursos Humanos" },
    title: "Fallo de sincronización en OneDrive",
    description: "La carpeta compartida de contratos no se sincroniza localmente en el explorador de archivos. Lanza conflicto de credenciales.",
    priority: "BAJA",
    status: "RESUELTO",
    createdAt: "2026-05-27",
  },
  {
    id: "TCK-1092",
    user: { name: "Marcos Díaz", email: "marcos.d@dev.com", department: "Desarrollo Frontend" },
    title: "Acceso denegado a base de datos de staging",
    description: "Al intentar conectar al clúster de base de datos de prueba, se retorna un error de autenticación con las credenciales provistas.",
    priority: "MEDIA",
    status: "EN_PROCESO",
    createdAt: "2026-06-01",
  },
];

export default function AdminDashboardContent({ user, initialTickets, currentStatusFilter = "ALL" }: AdminDashboardContentProps) {
  const router = useRouter();
  const [tickets, setTickets] = useState<TicketAdmin[]>(initialTickets);

  useEffect(() => {
    setTickets(initialTickets);
  }, [initialTickets]);
  
  // Filtering States
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>(currentStatusFilter);
  const [priorityFilter, setPriorityFilter] = useState<string>("ALL");

  useEffect(() => {
    setStatusFilter(currentStatusFilter);
  }, [currentStatusFilter]);

  const handleStatusFilterChange = (value: string) => {
    setStatusFilter(value);
    router.push(`?status=${value}`);
  };

  // Notification State for logs/toasts simulation
  const [notification, setNotification] = useState<{ message: string; type: "success" | "info" } | null>(null);

  // Helper to trigger temporary notification
  const triggerNotification = (message: string, type: "success" | "info" = "success") => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };



  // Derived state for filters
  const filteredTickets = useMemo(() => {
    return tickets.filter((ticket) => {
      const matchesSearch = ticket.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            ticket.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            ticket.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            ticket.user.department.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = statusFilter === "ALL" || ticket.status === statusFilter;
      const matchesPriority = priorityFilter === "ALL" || ticket.priority === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [tickets, searchTerm, statusFilter, priorityFilter]);

  // Derived statistics (reactive to updates)
  const stats = useMemo(() => {
    return {
      total: tickets.length,
      pendiente: tickets.filter((t) => t.status === "PENDIENTE").length,
      proceso: tickets.filter((t) => t.status === "EN_PROCESO").length,
      resuelto: tickets.filter((t) => t.status === "RESUELTO").length,
    };
  }, [tickets]);

  const clearFilters = () => {
    setSearchTerm("");
    setStatusFilter("ALL");
    setPriorityFilter("ALL");
  };

  // Initials for the avatar
  const initials = user.name
    ? user.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "AD";

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans selection:bg-indigo-500/30">
      
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-violet-600 to-rose-500 shadow-lg shadow-violet-500/20">
              <ShieldAlert className="h-5 w-5 text-white" />
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-200 bg-clip-text text-transparent">
                SoporteCentral
              </span>
              <span className="ml-1.5 rounded-md bg-rose-500/10 border border-rose-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-rose-400 uppercase tracking-wider">
                Admin
              </span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2.5 rounded-lg border border-slate-800 bg-slate-900/50 p-1.5 pr-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-rose-500/10 text-rose-400 font-semibold text-sm">
                {initials}
              </div>
              <div className="hidden text-left sm:block">
                <p className="text-xs font-semibold text-slate-200">{user.name}</p>
                <p className="text-[10px] text-slate-300">{user.email}</p>
              </div>
            </div>
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="rounded-lg p-1.5 text-slate-300 hover:bg-slate-800 hover:text-rose-400 transition-colors"
              title="Cerrar sesión"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Grid */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        
        {/* Header Title Section */}
        <div className="flex flex-col gap-2 bg-gradient-to-r from-slate-950 to-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-indigo-100 to-violet-300 bg-clip-text text-transparent">
            Centro de Operaciones IT 🛡️
          </h1>
          <p className="text-sm text-slate-300">
            Panel administrativo global para la monitorización, asignación de prioridades y cambios de estado de tickets técnicos.
          </p>
        </div>

        {/* Global Statistics Cards */}
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Card className="bg-slate-950 border-slate-800/80 shadow-md">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Tickets Abiertos</span>
              <FileText className="h-4 w-4 text-slate-450" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{stats.total}</div>
              <p className="text-[10px] text-slate-300 mt-1">Registrados en la plataforma</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-950 border-slate-800/80 shadow-md">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Pendientes</span>
              <Clock className="h-4 w-4 text-amber-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-amber-500">{stats.pendiente}</div>
              <p className="text-[10px] text-slate-300 mt-1">Esperando asignación</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-950 border-slate-800/80 shadow-md">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">En Proceso</span>
              <Activity className="h-4 w-4 text-indigo-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-indigo-400">{stats.proceso}</div>
              <p className="text-[10px] text-slate-300 mt-1">Siendo revisados por personal IT</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-950 border-slate-800/80 shadow-md">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Resueltos</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-emerald-400">{stats.resuelto}</div>
              <p className="text-[10px] text-slate-300 mt-1">Solucionados con éxito</p>
            </CardContent>
          </Card>
        </section>

        {/* Real-time event log notification banner */}
        {notification && (
          <div className={`flex items-center gap-3 rounded-xl border p-4 shadow-lg transition-all duration-300 ${
            notification.type === "success" 
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-450" 
              : "bg-indigo-500/10 border-indigo-500/30 text-indigo-400"
          }`}>
            <BellRing className="h-5 w-5 animate-bounce shrink-0" />
            <div>
              <p className="text-sm font-semibold">Cambio de Estado Procesado (React UI Sync)</p>
              <p className="text-xs opacity-80">{notification.message}</p>
            </div>
            <div className="ml-auto text-[10px] font-semibold border border-slate-700 bg-slate-850 px-2 py-0.5 rounded-md uppercase tracking-wider">
              Guardado
            </div>
          </div>
        )}

        {/* Filter and Table Card */}
        <Card className="bg-slate-950 border-slate-800 shadow-xl overflow-hidden rounded-2xl">
          
          {/* Header & Advanced Filters */}
          <CardHeader className="border-b border-slate-800/65 bg-slate-950 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg font-bold text-slate-200 flex items-center gap-2">
                  <SlidersHorizontal className="h-5 w-5 text-indigo-400" />
                  Listado Global de Incidencias
                </CardTitle>
                <CardDescription className="text-slate-300">
                  Visualiza los detalles, filtra por criterios y realiza modificaciones inmediatas haciendo clic sobre el estado o la prioridad.
                </CardDescription>
              </div>
            </div>

            {/* Server-Side Status Tabs */}
            <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-3">
              <span className="text-xs text-slate-400 font-medium mr-2">Filtrar por Estado (Servidor):</span>
              {[
                { label: "Todos", value: "ALL", href: "?status=ALL" },
                { label: "Pendiente", value: "PENDIENTE", href: "?status=PENDIENTE" },
                { label: "En Proceso", value: "EN_PROCESO", href: "?status=EN_PROCESO" },
                { label: "Resuelto", value: "RESUELTO", href: "?status=RESUELTO" }
              ].map((tab) => {
                const isActive = currentStatusFilter === tab.value;
                return (
                  <Link
                    key={tab.value}
                    href={tab.href}
                    className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all border ${
                      isActive
                        ? "bg-indigo-650 text-white border-indigo-500 shadow-md shadow-indigo-600/15"
                        : "bg-slate-900/50 text-slate-300 border-slate-800 hover:bg-slate-850 hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </Link>
                );
              })}
            </div>

            {/* Filter Controls Row */}
            <div className="flex flex-col gap-3 md:flex-row md:items-center justify-between pt-2">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-slate-300" />
                <Input
                  placeholder="Buscar por título, usuario, departamento o ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="bg-slate-900/50 border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 pl-10 text-sm h-9 rounded-lg"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {/* Status Filter */}
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-300 font-medium">Estado:</span>
                  <Select value={statusFilter} onValueChange={handleStatusFilterChange}>
                    <SelectTrigger className="bg-slate-900/50 border-slate-800 text-slate-200 h-9 rounded-lg w-[140px] text-xs">
                      <SelectValue placeholder="Todos" />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-900 border border-slate-800 text-slate-100">
                      <SelectItem value="ALL" className="focus:bg-slate-800">Todos</SelectItem>
                      <SelectItem value="PENDIENTE" className="focus:bg-slate-800">Pendiente</SelectItem>
                      <SelectItem value="EN_PROCESO" className="focus:bg-slate-800">En Proceso</SelectItem>
                      <SelectItem value="RESUELTO" className="focus:bg-slate-800">Resuelto</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Priority Filter */}
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-300 font-medium">Prioridad:</span>
                  <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                    <SelectTrigger className="bg-slate-900/50 border-slate-800 text-slate-200 h-9 rounded-lg w-[120px] text-xs">
                      <SelectValue placeholder="Todas" />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-900 border border-slate-800 text-slate-100">
                      <SelectItem value="ALL" className="focus:bg-slate-800">Todas</SelectItem>
                      <SelectItem value="BAJA" className="focus:bg-slate-800">Baja</SelectItem>
                      <SelectItem value="MEDIA" className="focus:bg-slate-800">Media</SelectItem>
                      <SelectItem value="ALTA" className="focus:bg-slate-800">Alta</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Clear filters trigger */}
                {(searchTerm || statusFilter !== "ALL" || priorityFilter !== "ALL") && (
                  <Button
                    onClick={clearFilters}
                    variant="ghost"
                    size="sm"
                    className="h-9 px-3 text-slate-300 hover:text-white hover:bg-slate-900 rounded-lg flex items-center gap-1.5"
                  >
                    <FilterX className="h-4 w-4" />
                    Limpiar
                  </Button>
                )}
              </div>
            </div>
          </CardHeader>

          {/* Advanced Interactive Table */}
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-slate-900/30">
                  <TableRow className="border-b border-slate-850 hover:bg-transparent">
                    <TableHead className="text-slate-300 font-semibold h-12 px-6 w-[120px]">ID del Ticket</TableHead>
                    <TableHead className="text-slate-300 font-semibold h-12">Usuario / Departamento</TableHead>
                    <TableHead className="text-slate-300 font-semibold h-12">Descripción Breve</TableHead>
                    <TableHead className="text-slate-300 font-semibold h-12 w-[150px]">Prioridad</TableHead>
                    <TableHead className="text-slate-300 font-semibold h-12 text-right pr-6 w-[185px]">Estado</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTickets.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-16 text-slate-300">
                        Ningún ticket coincide con los criterios de búsqueda seleccionados.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredTickets.map((ticket) => (
                      <TicketRow key={ticket.id} ticket={ticket} />
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

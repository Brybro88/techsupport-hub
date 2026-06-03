"use client";

import React, { useState, useEffect } from "react";
import {
  PlusCircle,
  Ticket as TicketIcon,
  Clock,
  CheckCircle2,
  Activity,
  FileText,
  LogOut
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

interface Ticket {
  id: string;
  title: string;
  description: string;
  priority: "BAJA" | "MEDIA" | "ALTA";
  status: "PENDIENTE" | "EN_PROCESO" | "RESUELTO";
  createdAt: string;
}

interface UserDashboardContentProps {
  user: {
    name: string;
    email: string;
  };
  initialTickets: Ticket[];
}

// 1. Definir el esquema estricto de Zod para la validación del ticket
const ticketFormSchema = z.object({
  title: z
    .string()
    .min(5, { message: "El título debe tener al menos 5 caracteres" })
    .max(100, { message: "El título no puede exceder los 100 caracteres" }),
  description: z
    .string()
    .min(15, { message: "La descripción del problema debe detallar al menos 15 caracteres" }),
  priority: z.enum(["BAJA", "MEDIA", "ALTA"], {
    message: "Por favor, selecciona un nivel de prioridad válido",
  }),
});

type TicketFormValues = z.infer<typeof ticketFormSchema>;

export default function UserDashboardContent({ user, initialTickets }: UserDashboardContentProps) {
  const router = useRouter();
  
  // Sincronizar el estado local con los tickets obtenidos desde el Server Component
  const [tickets, setTickets] = useState<Ticket[]>(initialTickets);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setTickets(initialTickets);
  }, [initialTickets]);

  // Feedback states
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // 2. Configurar React Hook Form con Zod Resolver
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<TicketFormValues>({
    resolver: zodResolver(ticketFormSchema),
    defaultValues: {
      title: "",
      description: "",
      priority: undefined,
    },
  });

  // Registrar el campo de prioridad dinámicamente y observar su valor actual
  useEffect(() => {
    register("priority");
  }, [register]);

  const priorityValue = watch("priority");

  // Resetear errores/mensajes cuando el modal se abre o cierra
  useEffect(() => {
    if (!isDialogOpen) {
      reset();
      setError("");
      setSuccess("");
    }
  }, [isDialogOpen, reset]);

  // Statistics calculation
  const totalTickets = tickets.length;
  const pendingTickets = tickets.filter(t => t.status === "PENDIENTE").length;
  const inProcessTickets = tickets.filter(t => t.status === "EN_PROCESO").length;
  const resolvedTickets = tickets.filter(t => t.status === "RESUELTO").length;

  // 3. onSubmit handler para crear tickets reales
  const onSubmit = async (values: TicketFormValues) => {
    setError("");
    setSuccess("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/tickets", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(values),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Ocurrió un error al enviar el reporte");
      }

      setSuccess("¡Reporte enviado exitosamente!");

      // Limpiar formulario con react-hook-form reset
      reset();

      // Esperar un breve momento para mostrar el mensaje de éxito antes de cerrar el modal
      setTimeout(() => {
        setIsDialogOpen(false);
        setSuccess("");
        // Refrescar los datos del Server Component para ver el nuevo ticket en la tabla
        router.refresh();
      }, 1500);

    } catch (err: any) {
      setError(err.message || "Error de conexión con el servidor");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Generate user initials
  const initials = user.name
    ? user.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "US";

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans selection:bg-indigo-500/30">
      {/* Sleek Top Navigation Bar */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 shadow-lg shadow-indigo-500/20">
              <TicketIcon className="h-5 w-5 text-white" />
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-200 bg-clip-text text-transparent">
                SoporteCentral
              </span>
              <span className="ml-1.5 rounded-md bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold text-slate-300 uppercase tracking-wider">
                User
              </span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2.5 rounded-lg border border-slate-800 bg-slate-900/50 p-1.5 pr-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-indigo-500/10 text-indigo-400 font-semibold text-sm">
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

      {/* Main Container */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        
        {/* Welcome Section / Header Dashboard */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between bg-gradient-to-r from-slate-950 to-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-indigo-100 to-violet-300 bg-clip-text text-transparent">
              Mis Reportes de Soporte 🛠️
            </h1>
            <p className="text-sm text-slate-300 mt-1">
              Visualiza tus reportes abiertos o crea un nuevo ticket para recibir asistencia de nuestro equipo de soporte de TI.
            </p>
          </div>
          
          <div className="shrink-0">
            {/* Create Ticket Modal Trigger */}
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="w-full sm:w-auto h-11 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold rounded-xl shadow-lg shadow-indigo-600/20 border-0 flex items-center gap-2 cursor-pointer transition-all hover:scale-[1.02] active:scale-[0.98]">
                  <PlusCircle className="h-5 w-5" />
                  Abrir Nuevo Ticket
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[480px] bg-slate-950 border border-slate-800 text-slate-100 shadow-2xl rounded-2xl">
                <DialogHeader className="space-y-1.5">
                  <DialogTitle className="text-xl font-bold tracking-tight bg-gradient-to-r from-white to-slate-100 bg-clip-text text-transparent">
                    Abrir Nuevo Ticket
                  </DialogTitle>
                  <DialogDescription className="text-slate-300">
                    Describe detalladamente el inconveniente. Nuestro equipo técnico lo atenderá lo antes posible.
                  </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 py-4">
                  {error && (
                    <div className="rounded-lg bg-rose-500/10 border border-rose-500/20 p-3 text-xs text-rose-455 font-medium">
                      {error}
                    </div>
                  )}
                  {success && (
                    <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-3 text-xs text-emerald-455 font-medium">
                      {success}
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="title" className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                      Título del Problema
                    </Label>
                    <Input
                      id="title"
                      placeholder="Ej. Fallo de conexión a la VPN"
                      disabled={isSubmitting}
                      {...register("title")}
                      className="bg-slate-900/50 border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 h-10 text-slate-100 rounded-lg"
                    />
                    {errors.title && (
                      <p className="text-[11px] text-rose-400 font-medium mt-1">
                        {errors.title.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description" className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                      Descripción del Problema
                    </Label>
                    <Textarea
                      id="description"
                      placeholder="Describe los detalles de lo ocurrido..."
                      disabled={isSubmitting}
                      rows={4}
                      {...register("description")}
                      className="bg-slate-900/50 border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-slate-100 rounded-lg resize-none"
                    />
                    {errors.description && (
                      <p className="text-[11px] text-rose-400 font-medium mt-1">
                        {errors.description.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="priority" className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                      Nivel de Prioridad
                    </Label>
                    <Select
                      value={priorityValue}
                      onValueChange={(value: "BAJA" | "MEDIA" | "ALTA") => setValue("priority", value, { shouldValidate: true })}
                      disabled={isSubmitting}
                    >
                      <SelectTrigger className="w-full bg-slate-900/50 border-slate-800 text-slate-100 h-10 rounded-lg">
                        <SelectValue placeholder="Selecciona la prioridad" />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-900 border border-slate-800 text-slate-100">
                        <SelectItem value="BAJA" className="focus:bg-slate-800 focus:text-white">Baja</SelectItem>
                        <SelectItem value="MEDIA" className="focus:bg-slate-800 focus:text-white">Media</SelectItem>
                        <SelectItem value="ALTA" className="focus:bg-slate-800 focus:text-white">Alta</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.priority && (
                      <p className="text-[11px] text-rose-400 font-medium mt-1">
                        {errors.priority.message}
                      </p>
                    )}
                  </div>

                  <DialogFooter className="pt-2">
                    <DialogTrigger asChild>
                      <Button
                        type="button"
                        variant="outline"
                        disabled={isSubmitting}
                        className="border-slate-800 text-slate-300 hover:bg-slate-900 hover:text-white rounded-lg cursor-pointer"
                      >
                        Cancelar
                      </Button>
                    </DialogTrigger>
                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg px-5 cursor-pointer flex items-center gap-1.5"
                    >
                      {isSubmitting ? "Enviando..." : "Enviar Reporte"}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Dynamic Statistics Grid */}
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Card className="bg-slate-950 border-slate-800/80 shadow-md hover:border-slate-700/80 transition-all duration-300">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Total Tickets</span>
              <FileText className="h-4 w-4 text-slate-300" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{totalTickets}</div>
              <p className="text-[10px] text-slate-300 mt-1">Acumulados en tu historial</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-950 border-slate-800/80 shadow-md hover:border-amber-500/20 transition-all duration-300">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Pendientes</span>
              <Clock className="h-4 w-4 text-amber-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-amber-500">{pendingTickets}</div>
              <p className="text-[10px] text-slate-300 mt-1">Esperando asignación</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-950 border-slate-800/80 shadow-md hover:border-indigo-500/20 transition-all duration-300">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">En Proceso</span>
              <Activity className="h-4 w-4 text-indigo-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-indigo-400">{inProcessTickets}</div>
              <p className="text-[10px] text-slate-300 mt-1">Siendo revisados</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-950 border-slate-800/80 shadow-md hover:border-emerald-500/20 transition-all duration-300">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Resueltos</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-emerald-400">{resolvedTickets}</div>
              <p className="text-[10px] text-slate-300 mt-1">Solucionados con éxito</p>
            </CardContent>
          </Card>
        </section>

        {/* Tickets History Table Section */}
        <Card className="bg-slate-950 border-slate-800 shadow-xl overflow-hidden rounded-2xl">
          <CardHeader className="border-b border-slate-800/65 bg-slate-950 p-6">
            <CardTitle className="text-lg font-bold text-slate-200 flex items-center gap-2">
              <TicketIcon className="h-5 w-5 text-indigo-400" />
              Historial de Incidencias
            </CardTitle>
            <CardDescription className="text-slate-300">
              Listado completo de tus reportes de soporte técnico y sus estados actuales.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-slate-900/30">
                  <TableRow className="border-b border-slate-850 hover:bg-transparent">
                    <TableHead className="text-slate-300 font-semibold h-11 px-6">Título del Problema</TableHead>
                    <TableHead className="text-slate-300 font-semibold h-11">Fecha de Creación</TableHead>
                    <TableHead className="text-slate-300 font-semibold h-11">Prioridad</TableHead>
                    <TableHead className="text-slate-300 font-semibold h-11 text-right pr-6">Estado</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tickets.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-12 text-slate-300">
                        No tienes incidencias registradas en este momento. Si experimentas algún problema técnico, utiliza el botón superior para abrir un ticket.
                      </TableCell>
                    </TableRow>
                  ) : (
                    tickets.map((ticket) => (
                      <TableRow
                        key={ticket.id}
                        className="border-b border-slate-800/50 hover:bg-slate-900/25 transition-colors group"
                      >
                        <TableCell className="px-6 py-4">
                          <div className="flex flex-col gap-1">
                            <span className="text-[11px] font-bold text-indigo-400 tracking-wider font-mono">
                              {ticket.id}
                            </span>
                            <span className="text-sm font-semibold text-slate-200 group-hover:text-white transition-colors line-clamp-1">
                              {ticket.title}
                            </span>
                          </div>
                        </TableCell>
                        
                        <TableCell className="text-sm text-slate-300">
                          {ticket.createdAt}
                        </TableCell>
                        
                        <TableCell>
                          {ticket.priority === "ALTA" && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-rose-500/10 text-rose-450 border border-rose-500/20">
                              Alta
                            </span>
                          )}
                          {ticket.priority === "MEDIA" && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-orange-500/10 text-orange-450 border border-orange-500/20">
                              Media
                            </span>
                          )}
                          {ticket.priority === "BAJA" && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                              Baja
                            </span>
                          )}
                        </TableCell>
                        
                        <TableCell className="text-right pr-6">
                          <div className="flex justify-end">
                            {ticket.status === "PENDIENTE" && (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-500 border border-amber-500/25 shadow-xs">
                                <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
                                Pendiente
                              </span>
                            )}
                            {ticket.status === "EN_PROCESO" && (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/25 shadow-xs">
                                <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-pulse" />
                                En Proceso
                              </span>
                            )}
                            {ticket.status === "RESUELTO" && (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-450 border border-emerald-500/25 shadow-xs">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                Resuelto
                              </span>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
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

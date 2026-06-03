"use client";

import React, { useState, useEffect } from "react";
import { TableRow, TableCell } from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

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

interface TicketRowProps {
  ticket: TicketAdmin;
}

export default function TicketRow({ ticket }: TicketRowProps) {
  const router = useRouter();
  const [status, setStatus] = useState(ticket.status);
  const [priority, setPriority] = useState(ticket.priority);
  const [isUpdating, setIsUpdating] = useState(false);

  // Sincronizar el estado local si las propiedades cambian en el servidor
  useEffect(() => {
    setStatus(ticket.status);
    setPriority(ticket.priority);
  }, [ticket.status, ticket.priority]);

  const handleStatusChange = async (newStatus: "PENDIENTE" | "EN_PROCESO" | "RESUELTO") => {
    const oldStatus = status;
    setStatus(newStatus); // Actualización optimista en el cliente
    setIsUpdating(true);

    try {
      const response = await fetch(`/api/tickets/${ticket.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        throw new Error("Fallo al actualizar el estado");
      }

      toast.success(`Estado del ticket ${ticket.id} actualizado a "${newStatus.replace("_", " ")}" con éxito.`);
      router.refresh();
    } catch (error) {
      toast.error(`Error al actualizar el estado del ticket ${ticket.id}`);
      setStatus(oldStatus); // Revertir al estado anterior si falla
    } finally {
      setIsUpdating(false);
    }
  };

  const handlePriorityChange = async (newPriority: "BAJA" | "MEDIA" | "ALTA") => {
    const oldPriority = priority;
    setPriority(newPriority); // Actualización optimista en el cliente
    setIsUpdating(true);

    try {
      const response = await fetch(`/api/tickets/${ticket.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ priority: newPriority }),
      });

      if (!response.ok) {
        throw new Error("Fallo al actualizar la prioridad");
      }

      toast.success(`Prioridad del ticket ${ticket.id} actualizada a "${newPriority}" con éxito.`);
      router.refresh();
    } catch (error) {
      toast.error(`Error al actualizar la prioridad del ticket ${ticket.id}`);
      setPriority(oldPriority); // Revertir a la prioridad anterior si falla
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <TableRow className="border-b border-slate-800/50 hover:bg-slate-900/20 transition-colors group">
      {/* ID del Ticket */}
      <TableCell className="px-6 py-4 font-mono text-[11px] font-bold text-indigo-400 tracking-wider">
        {ticket.id}
      </TableCell>

      {/* Usuario / Departamento */}
      <TableCell>
        <div className="flex flex-col">
          <span className="text-sm font-semibold text-slate-200">{ticket.user.name}</span>
          <span className="text-[10px] text-slate-300 font-medium">{ticket.user.department}</span>
        </div>
      </TableCell>

      {/* Título y Descripción */}
      <TableCell className="max-w-xs md:max-w-md">
        <div className="flex flex-col">
          <span className="text-sm font-semibold text-slate-200 group-hover:text-white transition-colors line-clamp-1">
            {ticket.title}
          </span>
          <span className="text-[11px] text-slate-300 line-clamp-1 mt-0.5">
            {ticket.description}
          </span>
        </div>
      </TableCell>

      {/* Selector de Prioridad Interactivo */}
      <TableCell>
        <Select
          value={priority}
          onValueChange={(val: "BAJA" | "MEDIA" | "ALTA") => handlePriorityChange(val)}
          disabled={isUpdating}
        >
          <SelectTrigger className={`h-8 w-[100px] border-0 rounded-lg text-xs font-semibold focus:ring-0 focus:ring-offset-0 px-2.5 py-1 cursor-pointer transition-colors ${
            priority === "ALTA" 
              ? "bg-rose-500/10 text-rose-450 hover:bg-rose-500/15" 
              : priority === "MEDIA" 
              ? "bg-orange-500/10 text-orange-450 hover:bg-orange-500/15" 
              : "bg-slate-800 text-slate-300 hover:bg-slate-750"
          }`}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-slate-900 border border-slate-800 text-slate-100">
            <SelectItem value="BAJA" className="focus:bg-slate-850 focus:text-white text-xs font-semibold text-slate-300">Baja</SelectItem>
            <SelectItem value="MEDIA" className="focus:bg-slate-850 focus:text-white text-xs font-semibold text-orange-450">Media</SelectItem>
            <SelectItem value="ALTA" className="focus:bg-slate-850 focus:text-white text-xs font-semibold text-rose-450">Alta</SelectItem>
          </SelectContent>
        </Select>
      </TableCell>

      {/* Selector de Estado Interactivo */}
      <TableCell className="text-right pr-6">
        <div className="flex justify-end">
          <Select
            value={status}
            onValueChange={(val: "PENDIENTE" | "EN_PROCESO" | "RESUELTO") => handleStatusChange(val)}
            disabled={isUpdating}
          >
            <SelectTrigger className={`h-8.5 w-[145px] border border-slate-800 rounded-full text-xs font-bold focus:ring-0 focus:ring-offset-0 pl-3 pr-2 py-1 flex items-center justify-between transition-all cursor-pointer ${
              status === "PENDIENTE" 
                ? "bg-amber-500/10 text-amber-500 border-amber-500/25 hover:bg-amber-500/20" 
                : status === "EN_PROCESO" 
                ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/25 hover:bg-indigo-500/20" 
                : "bg-emerald-500/10 text-emerald-450 border-emerald-500/25 hover:bg-emerald-500/20"
            }`}>
              <div className="flex items-center gap-1.5">
                {status === "PENDIENTE" && <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />}
                {status === "EN_PROCESO" && <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-pulse" />}
                {status === "RESUELTO" && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />}
                <SelectValue />
              </div>
            </SelectTrigger>
            <SelectContent className="bg-slate-900 border border-slate-800 text-slate-100">
              <SelectItem value="PENDIENTE" className="focus:bg-slate-850 focus:text-white text-xs font-bold text-amber-500">
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                  Pendiente
                </div>
              </SelectItem>
              <SelectItem value="EN_PROCESO" className="focus:bg-slate-850 focus:text-white text-xs font-bold text-indigo-400">
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
                  En Proceso
                </div>
              </SelectItem>
              <SelectItem value="RESUELTO" className="focus:bg-slate-850 focus:text-white text-xs font-bold text-emerald-400">
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Resuelto
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </TableCell>
    </TableRow>
  );
}

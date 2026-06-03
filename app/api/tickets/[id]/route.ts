import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import prisma from "@/lib/prisma";
import { Status, Priority } from "@/app/generated/prisma";

// PATCH /api/tickets/[id] - Actualizar ticket (Estado y/o Prioridad - Solo Administradores con sesión activa)
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // 1. Obtener y verificar los parámetros dinámicos de forma asíncrona (Soporte Next.js 15)
    const { id } = await params;

    // 2. Validar la sesión del usuario en el servidor
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json(
        { error: "No autorizado. Inicie sesión para continuar." },
        { status: 401 }
      );
    }

    // 3. Validación estricta de Rol: Solo ADMIN puede realizar esta acción
    if (session.user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Acceso prohibido. Se requieren privilegios de administrador." },
        { status: 403 }
      );
    }

    // 4. Leer y validar el cuerpo de la petición
    const body = await request.json();
    const { status, priority } = body;

    // Validar que al menos se envíe un campo para actualizar
    if (status === undefined && priority === undefined) {
      return NextResponse.json(
        { error: "Debe proporcionar al menos un campo para actualizar (status o priority)" },
        { status: 400 }
      );
    }

    // Objeto dinámico con los datos a actualizar
    const updateData: { status?: Status; priority?: Priority } = {};

    // Validar y asignar Status si viene en el cuerpo
    if (status !== undefined) {
      const validStatuses: Status[] = ["PENDIENTE", "EN_PROCESO", "RESUELTO"];
      if (!validStatuses.includes(status as Status)) {
        return NextResponse.json(
          { error: `Estado no válido. Debe ser uno de los siguientes: ${validStatuses.join(", ")}` },
          { status: 400 }
        );
      }
      updateData.status = status as Status;
    }

    // Validar y asignar Priority si viene en el cuerpo
    if (priority !== undefined) {
      const validPriorities: Priority[] = ["BAJA", "MEDIA", "ALTA"];
      if (!validPriorities.includes(priority as Priority)) {
        return NextResponse.json(
          { error: `Prioridad no válida. Debe ser una de las siguientes: ${validPriorities.join(", ")}` },
          { status: 400 }
        );
      }
      updateData.priority = priority as Priority;
    }

    // 5. Verificar si el ticket existe antes de proceder con la actualización
    const ticketExists = await prisma.ticket.findUnique({
      where: { id },
    });

    if (!ticketExists) {
      return NextResponse.json(
        { error: "El ticket especificado no existe" },
        { status: 404 }
      );
    }

    // 6. Actualizar el ticket en la base de datos con los datos dinámicos
    const updatedTicket = await prisma.ticket.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json(updatedTicket, { status: 200 });
  } catch (error: any) {
    console.error("Error al actualizar el ticket:", error);
    return NextResponse.json(
      { error: "Error interno del servidor al actualizar el ticket", details: error.message },
      { status: 500 }
    );
  }
}

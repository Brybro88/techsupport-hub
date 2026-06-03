import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import prisma from "@/lib/prisma";
import { Priority } from "@/app/generated/prisma";

// GET /api/tickets - Leer Tickets (con protección y filtrado por Rol)
export async function GET() {
  try {
    // 1. Validar la sesión
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json(
        { error: "No autorizado. Inicie sesión para acceder." },
        { status: 401 }
      );
    }

    let tickets;

    // 2. Filtrado basado en Rol
    if (session.user.role === "ADMIN") {
      // Si es ADMIN: Traer TODOS los tickets, incluyendo al creador, ordenados por fecha descendente
      tickets = await prisma.ticket.findMany({
        include: {
          user: true,
        },
        orderBy: {
          createdAt: "desc",
        },
      });
    } else {
      // Si es USER: Traer SOLO los tickets creados por el usuario de la sesión actual
      tickets = await prisma.ticket.findMany({
        where: {
          userId: session.user.id,
        },
        orderBy: {
          createdAt: "desc",
        },
      });
    }

    return NextResponse.json(tickets, { status: 200 });
  } catch (error: any) {
    console.error("Error al obtener tickets:", error);
    return NextResponse.json(
      { error: "Error interno del servidor", details: error.message },
      { status: 500 }
    );
  }
}

// POST /api/tickets - Crear Ticket (con protección y asignación automática del usuario)
export async function POST(request: Request) {
  try {
    // 1. Validar la sesión
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json(
        { error: "No autorizado. Inicie sesión para realizar esta acción." },
        { status: 401 }
      );
    }

    // 2. Extraer campos del body
    const body = await request.json();
    const { title, description, priority } = body;

    // 3. Validaciones básicas
    if (!title || typeof title !== "string" || !title.trim()) {
      return NextResponse.json(
        { error: "El título es obligatorio y debe ser un texto" },
        { status: 400 }
      );
    }

    if (!description || typeof description !== "string" || !description.trim()) {
      return NextResponse.json(
        { error: "La descripción es obligatoria y debe ser un texto" },
        { status: 400 }
      );
    }

    if (!priority) {
      return NextResponse.json(
        { error: "La prioridad es obligatoria" },
        { status: 400 }
      );
    }

    const validPriorities: Priority[] = ["BAJA", "MEDIA", "ALTA"];
    if (!validPriorities.includes(priority as Priority)) {
      return NextResponse.json(
        { error: `Prioridad no válida. Debe ser una de las siguientes: ${validPriorities.join(", ")}` },
        { status: 400 }
      );
    }

    // 4. Crear el ticket asociándolo automáticamente al ID de la sesión
    const newTicket = await prisma.ticket.create({
      data: {
        title: title.trim(),
        description: description.trim(),
        priority: priority as Priority,
        status: "PENDIENTE", // Forzar explícitamente el estado por defecto solicitado
        userId: session.user.id,
      },
    });

    return NextResponse.json(newTicket, { status: 201 });
  } catch (error: any) {
    console.error("Error al crear ticket:", error);
    return NextResponse.json(
      { error: "Error interno del servidor", details: error.message },
      { status: 500 }
    );
  }
}

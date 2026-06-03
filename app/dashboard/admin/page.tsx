import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import prisma from "@/lib/prisma";
import AdminDashboardContent from "./AdminDashboardContent";
import { Status } from "@/app/generated/prisma";

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  // 1. Obtener la sesión actual del servidor
  const session = await getServerSession(authOptions);

  // 2. RBAC — Doble validación estricta
  if (!session) {
    redirect("/login");
  }

  if (session.user.role !== "ADMIN") {
    redirect("/dashboard/user");
  }

  // 3. Procesar searchParams de Next.js 15
  const params = await searchParams;
  const statusQuery = params.status;

  // Determinar si debemos filtrar por un estado específico en la base de datos
  const hasStatusFilter = statusQuery && statusQuery !== "ALL" && statusQuery !== "TODOS";
  
  // 4. Obtener los tickets desde PostgreSQL aplicando el filtro de estado si existe
  const dbTickets = await prisma.ticket.findMany({
    where: hasStatusFilter
      ? {
          status: statusQuery as Status,
        }
      : undefined,
    include: {
      user: {
        select: {
          name: true,
          email: true,
        },
      },
    },
  });

  // 5. Serializar los datos para el componente cliente
  const serializedTickets = dbTickets.map((ticket) => ({
    id: ticket.id,
    title: ticket.title,
    description: ticket.description,
    priority: ticket.priority,
    status: ticket.status,
    createdAt: ticket.createdAt.toISOString().split("T")[0],
    user: {
      name: ticket.user?.name ?? "Usuario Desconocido",
      email: ticket.user?.email ?? "",
      department: "Soporte General",
    },
  }));

  // 6. Lógica de Ordenamiento: Prioridad ALTA primero, luego por fecha más reciente
  const priorityWeight: Record<string, number> = {
    ALTA: 3,
    MEDIA: 2,
    BAJA: 1,
  };

  serializedTickets.sort((a, b) => {
    const weightA = priorityWeight[a.priority] || 0;
    const weightB = priorityWeight[b.priority] || 0;

    if (weightB !== weightA) {
      return weightB - weightA; // Mayor peso primero (ALTA -> MEDIA -> BAJA)
    }

    // Si tienen el mismo peso de prioridad, ordenar por fecha de creación descendente (más reciente primero)
    return b.createdAt.localeCompare(a.createdAt);
  });

  // 7. Renderizar el componente cliente pasando los datos reales ordenados y el filtro activo
  return (
    <AdminDashboardContent
      user={{
        name: session.user.name ?? "Administrador",
        email: session.user.email ?? "",
      }}
      initialTickets={serializedTickets}
      currentStatusFilter={statusQuery || "ALL"}
    />
  );
}

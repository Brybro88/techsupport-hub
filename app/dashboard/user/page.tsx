import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import prisma from "@/lib/prisma";
import UserDashboardContent from "./UserDashboardContent";

export default async function UserDashboardPage() {
  // 1. Obtener la sesión actual del servidor
  const session = await getServerSession(authOptions);

  // 2. Validación de sesión
  if (!session) {
    redirect("/login");
  }

  // 3. Obtener los tickets reales del usuario desde la base de datos
  const dbTickets = await prisma.ticket.findMany({
    where: {
      userId: session.user.id,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  // 4. Serializar las fechas para que puedan pasarse como props a un Client Component
  const serializedTickets = dbTickets.map((ticket) => ({
    id: ticket.id,
    title: ticket.title,
    description: ticket.description,
    priority: ticket.priority,
    status: ticket.status,
    createdAt: ticket.createdAt.toISOString().split("T")[0],
  }));

  // 5. Renderizar el componente cliente con la sesión y los tickets de la BD
  return (
    <UserDashboardContent
      user={{
        name: session.user.name ?? "Usuario",
        email: session.user.email ?? "",
      }}
      initialTickets={serializedTickets}
    />
  );
}

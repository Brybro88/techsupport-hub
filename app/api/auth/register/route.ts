import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { hash } from "bcrypt";

// POST /api/auth/register - Registrar un nuevo usuario (pendiente de aprobación)
export async function POST(request: Request) {
  try {
    // 0. Parsear el body y loguear para depuración
    let body: Record<string, unknown>;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "El cuerpo de la petición no es un JSON válido" },
        { status: 400 }
      );
    }

    console.log("[REGISTER] Body recibido:", body);

    const { name, email, password } = body as {
      name: unknown;
      email: unknown;
      password: unknown;
    };

    // 1. Validaciones básicas de presencia y tipo
    if (!name || typeof name !== "string" || !name.trim()) {
      console.log("[REGISTER] Validación fallida: name inválido →", name);
      return NextResponse.json(
        { error: "El nombre es obligatorio y debe ser un texto" },
        { status: 400 }
      );
    }

    if (!email || typeof email !== "string" || !email.trim()) {
      console.log("[REGISTER] Validación fallida: email inválido →", email);
      return NextResponse.json(
        { error: "El correo electrónico es obligatorio y debe ser un texto" },
        { status: 400 }
      );
    }

    if (!password || typeof password !== "string" || password.length < 6) {
      console.log("[REGISTER] Validación fallida: password inválido o muy corto");
      return NextResponse.json(
        { error: "La contraseña es obligatoria y debe tener al menos 6 caracteres" },
        { status: 400 }
      );
    }

    // 2. Verificar si el correo ya está registrado en la base de datos
    const normalizedEmail = email.trim().toLowerCase();
    console.log("[REGISTER] Buscando usuario existente con email:", normalizedEmail);

    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      console.log("[REGISTER] Email ya registrado:", normalizedEmail);
      return NextResponse.json(
        { error: "El correo ya está registrado" },
        { status: 400 }
      );
    }

    // 3. Hashear la contraseña de forma segura con bcrypt (salt = 10)
    console.log("[REGISTER] Hasheando contraseña...");
    const hashedPassword = await hash(password, 10);

    // 4. Crear el registro en PostgreSQL a través de Prisma
    console.log("[REGISTER] Creando usuario en la base de datos...");
    const newUser = await prisma.user.create({
      data: {
        name: name.trim(),
        email: normalizedEmail,
        password: hashedPassword,
        role: "USER",
        isApproved: false,
      },
    });

    console.log("[REGISTER] Usuario creado exitosamente:", {
      id: newUser.id,
      email: newUser.email,
      role: newUser.role,
      isApproved: newUser.isApproved,
    });

    // 5. Retornar respuesta exitosa (omitir el hash de contraseña de la respuesta)
    return NextResponse.json(
      {
        message: "Cuenta creada exitosamente. Esperando aprobación del administrador.",
        user: {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
          isApproved: newUser.isApproved,
        },
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    // Catch global: Siempre retorna un JSON válido con detalles del error
    const errorMessage =
      error instanceof Error ? error.message : "Error desconocido";

    console.error("[REGISTER] Error interno capturado:", errorMessage);
    console.error("[REGISTER] Stack trace:", error);

    return NextResponse.json(
      {
        error: "Error interno del servidor",
        details: errorMessage,
      },
      { status: 500 }
    );
  }
}

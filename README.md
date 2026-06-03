# TechSupport Hub 🛠️

**TechSupport Hub** es una plataforma moderna y centralizada para la gestión de incidencias y reportes de soporte técnico de TI. Permite a los usuarios registrar tickets de soporte técnico con diferentes niveles de prioridad y realizar un seguimiento en tiempo real, mientras que los administradores de TI pueden gestionar los estados de las incidencias y priorizar la cola de soporte de forma eficiente.

## 🚀 Tech Stack

La aplicación está construida sobre las siguientes tecnologías y herramientas modernas:

* **Framework:** [Next.js 16 (App Router)](https://nextjs.org/)
* **ORM:** [Prisma ORM](https://www.prisma.io/)
* **Base de Datos:** [PostgreSQL](https://www.postgresql.org/)
* **Autenticación:** [NextAuth.js](https://next-auth.js.org/)
* **Estilos:** [Tailwind CSS v4](https://tailwindcss.com/)
* **Componentes & UI:** [Radix UI](https://www.radix-ui.com/) & [Lucide Icons](https://lucide.dev/)
* **Validación de Formularios:** [React Hook Form](https://react-hook-form.com/) y [Zod](https://zod.dev/)

---

## 🛠️ Getting Started (Guía de Inicio)

Sigue estos sencillos pasos para configurar y correr el proyecto en tu entorno local tras clonar el repositorio:

### 1. Instalar dependencias
Asegúrate de instalar los paquetes necesarios ejecutando:
```bash
npm install
```

### 2. Configurar variables de entorno
Copia el archivo de ejemplo `.env.example` a un nuevo archivo `.env` en la raíz del proyecto:
```bash
cp .env.example .env
```
Abre el archivo `.env` recién creado y actualiza los campos, especialmente los datos de conexión de la base de datos PostgreSQL (`DATABASE_URL`) con tus credenciales locales.

### 3. Sincronizar el esquema de la base de datos
Usa Prisma para crear las tablas y relaciones correspondientes en tu base de datos local:
```bash
npx prisma db push
```

### 4. Ejecutar el servidor de desarrollo
Inicia el servidor local de Next.js:
```bash
npm run dev
```
La aplicación estará disponible en [http://localhost:3000](http://localhost:3000).

---

## 🔑 Creación del Primer Usuario Administrador ("ADMIN")

Para acceder al Panel de Administración (`/dashboard/admin`), necesitas una cuenta con el rol `ADMIN`. Dado que el registro público inicial asigna de manera segura el rol `USER` de forma predeterminada por razones de seguridad, sigue estos pasos para configurar tu primer Administrador:

1. **Registra una cuenta:** Ve a la interfaz de registro de la aplicación (`/register`) y crea un usuario normal con tu nombre, correo y contraseña.
2. **Abre Prisma Studio:** En tu terminal, ejecuta el siguiente comando para abrir el panel de control interactivo de tu base de datos:
   ```bash
   npx prisma studio
   ```
3. **Modifica el usuario:** 
   * En la pestaña **User**, localiza el registro que acabas de crear.
   * Cambia el campo `role` de `USER` a **`ADMIN`**.
   * Cambia el campo `isApproved` de `false` a **`true`** (los administradores deben estar aprobados para poder iniciar sesión).
   * Haz clic en **Save changes** en la barra superior de Prisma Studio.
4. **Listo:** Ahora puedes iniciar sesión con esas credenciales e ingresar al portal administrativo de soporte.

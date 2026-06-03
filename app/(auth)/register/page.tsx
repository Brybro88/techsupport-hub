"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Ticket, User, Mail, Lock, ShieldCheck, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess(false);

    if (!name.trim() || !email.trim() || !password.trim()) {
      setError("Todos los campos son obligatorios.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Algo salió mal durante el registro.");
      }

      setSuccess(true);
      setName("");
      setEmail("");
      setPassword("");
    } catch (err: any) {
      setError(err.message || "Error al conectar con el servidor.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col justify-center items-center px-4 font-sans selection:bg-indigo-500/30">
      
      {/* Background decorations */}
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-40" />
      <div className="absolute h-[350px] w-[500px] rounded-full bg-indigo-500/10 blur-[100px] pointer-events-none -z-10" />

      <div className="w-full max-w-md space-y-6">
        
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center gap-2">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 shadow-lg shadow-indigo-500/25">
            <Ticket className="h-5 w-5 text-white" />
          </div>
          <span className="font-bold text-xl bg-gradient-to-r from-white via-slate-200 to-slate-450 bg-clip-text text-transparent">
            TechSupport Hub
          </span>
        </div>

        {/* Card Form */}
        <Card className="bg-slate-950 border-slate-800 shadow-2xl rounded-2xl overflow-hidden">
          <CardHeader className="space-y-1">
            <CardTitle className="text-xl font-bold tracking-tight bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
              Crear una cuenta
            </CardTitle>
            <CardDescription className="text-slate-400">
              Registra tus datos para solicitar acceso al portal de soporte técnico corporativo.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            
            {success && (
              <Alert className="bg-emerald-500/10 border-emerald-500/30 text-emerald-450 rounded-xl">
                <ShieldCheck className="h-5 w-5 text-emerald-400 shrink-0" />
                <div>
                  <AlertTitle className="font-semibold text-emerald-400">¡Registro Exitoso!</AlertTitle>
                  <AlertDescription className="text-xs opacity-90 mt-0.5">
                    La cuenta ha sido creada y está esperando aprobación por un administrador.
                  </AlertDescription>
                </div>
              </Alert>
            )}

            {error && (
              <Alert variant="destructive" className="bg-rose-500/10 border-rose-500/30 text-rose-450 rounded-xl">
                <AlertCircle className="h-5 w-5 text-rose-400 shrink-0" />
                <div>
                  <AlertTitle className="font-semibold text-rose-450">Error al Registrarse</AlertTitle>
                  <AlertDescription className="text-xs opacity-90 mt-0.5">
                    {error}
                  </AlertDescription>
                </div>
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="name" className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Nombre Completo
                </Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                  <Input
                    id="name"
                    placeholder="Ej. Bastián García"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="bg-slate-900/50 border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 pl-10 h-10 text-slate-100 rounded-lg"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Correo Electrónico
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="nombre@empresa.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="bg-slate-900/50 border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 pl-10 h-10 text-slate-100 rounded-lg"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password" className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Contraseña
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="bg-slate-900/50 border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 pl-10 h-10 text-slate-100 rounded-lg"
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full h-10 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold rounded-lg shadow-lg shadow-indigo-600/10 cursor-pointer mt-2"
              >
                {loading ? "Registrando..." : "Registrar Cuenta"}
              </Button>
            </form>

          </CardContent>
          <CardFooter className="border-t border-slate-900 bg-slate-950/50 py-4 flex justify-center text-xs text-slate-400">
            ¿Ya tienes una cuenta?{" "}
            <Link href="/login" className="text-indigo-400 hover:underline hover:text-indigo-300 ml-1.5 font-medium">
              Inicia sesión aquí
            </Link>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}

import { useState } from "react";
import { Home, UserPlus, LogIn } from "lucide-react";
import { supabase } from "../../../config/supabase";

export function AuthScreen() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");

  // Opciones al registrarse: crear hogar nuevo o unirse con código
  const [joinMode, setJoinMode] = useState<"create" | "join">("create");
  const [householdName, setHouseholdName] = useState("Nuestro Hogar");
  const [inviteCode, setInviteCode] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isLogin) {
        // 1. Iniciar sesión
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) throw signInError;
      } else {
        // 2. Registro de nuevo usuario
        const { data: authData, error: signUpError } =
          await supabase.auth.signUp({
            email,
            password,
          });
        if (signUpError) throw signUpError;
        if (!authData.user) throw new Error("No se pudo crear el usuario");

        let householdId: string;

        if (joinMode === "create") {
          // Crear hogar nuevo
          const { data: household, error: hhError } = await supabase
            .from("households")
            .insert({ name: householdName.trim() || "Nuestro Hogar" })
            .select("id")
            .single();
          if (hhError) throw hhError;
          householdId = household.id;
        } else {
          // Buscar hogar existente por código de invitación
          const { data: household, error: hhError } = await supabase
            .from("households")
            .select("id")
            .eq("invite_code", inviteCode.trim().toLowerCase())
            .single();
          if (hhError || !household) {
            throw new Error("Código de invitación no válido");
          }
          householdId = household.id;
        }

        // Crear el perfil enlazado al hogar
        const { error: profileError } = await supabase.from("profiles").insert({
          id: authData.user.id,
          name: name.trim(),
          household_id: householdId,
        });
        if (profileError) throw profileError;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ha ocurrido un error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md p-8 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2.5 bg-indigo-600 text-white rounded-xl">
            <Home className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Gastos Familiares
            </h1>
            <p className="text-xs text-slate-500">
              Control compartido del hogar
            </p>
          </div>
        </div>

        {/* Selector Login / Registro */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl mb-6">
          <button
            type="button"
            onClick={() => {
              setIsLogin(true);
              setError(null);
            }}
            className={`py-2 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
              isLogin ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
            }`}
          >
            Entrar
          </button>
          <button
            type="button"
            onClick={() => {
              setIsLogin(false);
              setError(null);
            }}
            className={`py-2 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
              !isLogin ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
            }`}
          >
            Crear cuenta
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Tu nombre (cómo te verá tu pareja)
              </label>
              <input
                type="text"
                required
                placeholder="Ej. Ivo"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Correo electrónico
            </label>
            <input
              type="email"
              required
              placeholder="tu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Contraseña
            </label>
            <input
              type="password"
              required
              minLength={6}
              placeholder="Mínimo 6 caracteres"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {!isLogin && (
            <div className="pt-2 border-t border-slate-100 space-y-3">
              <div className="flex gap-4 text-xs font-medium">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    checked={joinMode === "create"}
                    onChange={() => setJoinMode("create")}
                  />
                  <span>Crear hogar nuevo</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    checked={joinMode === "join"}
                    onChange={() => setJoinMode("join")}
                  />
                  <span>Tengo un código</span>
                </label>
              </div>

              {joinMode === "create" ? (
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Nombre del hogar
                  </label>
                  <input
                    type="text"
                    required
                    value={householdName}
                    onChange={(e) => setHouseholdName(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Código de invitación de tu pareja
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. a8f92c1b"
                    value={inviteCode}
                    onChange={(e) => setInviteCode(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-medium text-sm py-2.5 rounded-xl transition-colors cursor-pointer"
          >
            {isLogin ? (
              <LogIn className="w-4 h-4" />
            ) : (
              <UserPlus className="w-4 h-4" />
            )}
            {loading
              ? "Cargando..."
              : isLogin
                ? "Iniciar sesión"
                : "Registrarme"}
          </button>
        </form>
      </div>
    </div>
  );
}

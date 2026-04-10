import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Navigate, useSearchParams, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";
import {
  DollarSign,
  TrendingUp,
  Shield,
  ArrowRight,
  ArrowLeft,
  Mail,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type AuthView = "login" | "signup" | "forgot";

export default function Auth() {
  const { user, loading } = useAuth();
  const [searchParams] = useSearchParams();
  const [view, setView] = useState<AuthView>(
    searchParams.get("signup") ? "signup" : "login"
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [forgotEmailSent, setForgotEmailSent] = useState(false);
  const { signIn, signUp, resetPassword } = useAuth();
  const { toast } = useToast();

  if (loading) return null;
  if (user) return <Navigate to="/dashboard" replace />;

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    if (view === "login") {
      const { error } = await signIn(email, password);
      if (error)
        toast({ title: "Erro", description: error, variant: "destructive" });
    } else if (view === "signup") {
      const { error } = await signUp(email, password, fullName);
      if (error) {
        toast({ title: "Erro", description: error, variant: "destructive" });
      } else {
        toast({
          title: "Conta criada!",
          description: "Verifique seu email para confirmar o cadastro.",
        });
      }
    }

    setSubmitting(false);
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email) {
      toast({
        title: "Campo obrigatório",
        description: "Digite seu email para recuperar a senha.",
        variant: "destructive",
      });
      return;
    }

    setSubmitting(true);
    const { error } = await resetPassword(email);

    if (error) {
      toast({ title: "Erro", description: error, variant: "destructive" });
      setSubmitting(false);
    } else {
      setForgotEmailSent(true);
      setSubmitting(false);
      toast({
        title: "Email enviado!",
        description: "Verifique sua caixa de entrada para redefinir a senha.",
      });
    }
  };

  const features = [
    { icon: DollarSign, label: "Controle total das finanças" },
    { icon: TrendingUp, label: "IA que organiza seus gastos" },
    { icon: Shield, label: "Seguro e personalizado" },
  ];

  const getTitle = () => {
    if (view === "login") return "Entrar";
    if (view === "signup") return "Criar conta";
    return "Recuperar senha";
  };

  const getSubtitle = () => {
    if (view === "login") return "Acesse sua conta financeira";
    if (view === "signup") return "Comece a organizar suas finanças";
    return "Enviaremos um link para redefinir sua senha";
  };

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-center px-16 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-background" />
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="relative z-10"
        >
          <h1 className="text-5xl font-display font-bold mb-3">
            <span className="gradient-text">SICOFI</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-10">
            Sistema Inteligente de Controle Financeiro
          </p>

          <div className="space-y-6">
            {features.map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.15 }}
                className="flex items-center gap-4"
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <f.icon className="w-6 h-6 text-primary" />
                </div>
                <span className="text-foreground/80 text-lg">{f.label}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-8">
        <motion.div
          key={view}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar ao início
          </Link>

          <div className="lg:hidden mb-8 text-center">
            <h1 className="text-3xl font-display font-bold gradient-text">
              SICOFI
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Controle Financeiro Inteligente
            </p>
          </div>

          <div className="glass-card p-8">
            <h2 className="text-2xl font-display font-semibold mb-1">
              {getTitle()}
            </h2>
            <p className="text-muted-foreground text-sm mb-6">
              {getSubtitle()}
            </p>

            {/* ─── FORGOT PASSWORD: SUCCESS STATE ─── */}
            {view === "forgot" && forgotEmailSent && (
              <div className="text-center py-4">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 200, damping: 15 }}
                >
                  <CheckCircle2 className="w-14 h-14 text-green-500 mx-auto mb-4" />
                </motion.div>
                <p className="text-foreground mb-2 font-medium">
                  Verifique seu email
                </p>
                <p className="text-muted-foreground text-sm mb-6">
                  Enviamos um link de recuperação para{" "}
                  <span className="font-medium text-foreground">{email}</span>.
                  O link expira em 1 hora.
                </p>
                <Button
                  variant="outline"
                  onClick={() => {
                    setView("login");
                    setForgotEmailSent(false);
                  }}
                  className="w-full"
                >
                  <ArrowLeft className="mr-2 w-4 h-4" />
                  Voltar ao login
                </Button>
              </div>
            )}

            {/* ─── FORGOT PASSWORD: FORM ─── */}
            {view === "forgot" && !forgotEmailSent && (
              <form onSubmit={handleForgotPassword} className="space-y-4">
                <div className="bg-muted/50 border border-border/50 rounded-lg p-3 text-sm text-muted-foreground">
                  Digite o email cadastrado e enviaremos um link seguro para
                  você redefinir sua senha.
                </div>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type="email"
                    placeholder="Seu email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="pl-10 bg-secondary/50 border-border/50"
                    autoFocus
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-semibold"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <Loader2 className="mr-2 w-4 h-4 animate-spin" />
                      Enviando...
                    </>
                  ) : (
                    <>
                      Enviar link de recuperação
                      <ArrowRight className="ml-2 w-4 h-4" />
                    </>
                  )}
                </Button>
              </form>
            )}

            {/* ─── LOGIN / SIGNUP FORM ─── */}
            {view !== "forgot" && (
              <form onSubmit={handleAuthSubmit} className="space-y-4">
                {view === "signup" && (
                  <Input
                    placeholder="Nome completo"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    className="bg-secondary/50 border-border/50"
                  />
                )}
                <Input
                  type="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="bg-secondary/50 border-border/50"
                />
                <Input
                  type="password"
                  placeholder="Senha"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  className="bg-secondary/50 border-border/50"
                />
                {view === "login" && (
                  <div className="text-right">
                    <button
                      type="button"
                      onClick={() => setView("forgot")}
                      className="text-sm text-primary hover:underline font-medium"
                    >
                      Esqueceu a senha?
                    </button>
                  </div>
                )}
                <Button
                  type="submit"
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-semibold"
                  disabled={submitting}
                >
                  {submitting
                    ? "Carregando..."
                    : view === "login"
                    ? "Entrar"
                    : "Criar conta"}
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </form>
            )}

            {/* ─── SWITCH BETWEEN VIEWS ─── */}
            {!forgotEmailSent && (
              <p className="text-center text-sm text-muted-foreground mt-6">
                {view === "login" && (
                  <>
                    Não tem conta?{" "}
                    <button
                      onClick={() => setView("signup")}
                      className="text-primary hover:underline font-medium"
                    >
                      Criar conta
                    </button>
                  </>
                )}
                {view === "signup" && (
                  <>
                    Já tem conta?{" "}
                    <button
                      onClick={() => setView("login")}
                      className="text-primary hover:underline font-medium"
                    >
                      Entrar
                    </button>
                  </>
                )}
                {view === "forgot" && (
                  <>
                    Lembrou a senha?{" "}
                    <button
                      onClick={() => setView("login")}
                      className="text-primary hover:underline font-medium"
                    >
                      Voltar ao login
                    </button>
                  </>
                )}
              </p>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

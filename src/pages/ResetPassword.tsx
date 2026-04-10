import { useState, useEffect } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, KeyRound } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

type Step = "loading" | "reset" | "success" | "error";

/**
 * Página de redefinição de senha.
 *
 * O fluxo funciona assim:
 * 1. O usuário solicita a recuperação de senha na página de login.
 * 2. O Supabase envia um email com um link para esta página (/reset-password).
 * 3. O link contém o fragmento `#access_token=...&type=recovery`.
 * 4. O Supabase client intercepta automaticamente esse fragmento e aplica o token de sessão.
 * 5. Esta página detecta a sessão ativa e permite ao usuário definir uma nova senha.
 * 6. Após a redefinição, o usuário é redirecionado para o login.
 */
export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, loading: authLoading, updatePassword } = useAuth();
  const { toast } = useToast();

  const [step, setStep] = useState<Step>("loading");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (authLoading) return; // Ainda carregando a sessão

    // Verifica se veio de um link de recuperação (token type=recovery nos fragmentos)
    const hash = window.location.hash;
    const hasRecoveryToken =
      hash.includes("type=recovery") || hash.includes("access_token");

    if (user && hasRecoveryToken) {
      // Usuário com token de recuperação válido — pode redefinir a senha
      setStep("reset");
    } else if (user) {
      // Usuário logado mas sem token de recuperação — redireciona para dashboard
      navigate("/dashboard", { replace: true });
    } else {
      // Sem sessão e sem token — link inválido ou expirado
      setStep("error");
      setErrorMessage(
        "Este link é inválido ou expirou. Solicite uma nova recuperação de senha."
      );
    }
  }, [user, authLoading, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword.length < 6) {
      toast({
        title: "Senha fraca",
        description: "A senha deve ter pelo menos 6 caracteres.",
        variant: "destructive",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      toast({
        title: "Senhas diferentes",
        description: "A nova senha e a confirmação não coincidem.",
        variant: "destructive",
      });
      return;
    }

    setSubmitting(true);
    const { error } = await updatePassword(newPassword);

    if (error) {
      setSubmitting(false);
      toast({
        title: "Erro ao redefinir",
        description: error,
        variant: "destructive",
      });
    } else {
      setStep("success");
      toast({
        title: "Senha atualizada!",
        description: "Sua senha foi redefinida com sucesso.",
      });
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left panel - visible only on large screens */}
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

          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <KeyRound className="w-6 h-6 text-primary" />
            </div>
            <span className="text-foreground/80 text-lg">
              Redefina sua senha com segurança
            </span>
          </div>
        </motion.div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-8">
        <motion.div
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
            <h1 className="text-3xl font-display font-bold gradient-text">SICOFI</h1>
            <p className="text-muted-foreground text-sm mt-1">
              Controle Financeiro Inteligente
            </p>
          </div>

          {/* LOADING STATE */}
          {step === "loading" && (
            <div className="glass-card p-8 flex flex-col items-center justify-center py-16">
              <Loader2 className="w-8 h-8 text-primary animate-spin mb-4" />
              <p className="text-muted-foreground">Verificando seu link...</p>
            </div>
          )}

          {/* RESET PASSWORD FORM */}
          {step === "reset" && (
            <div className="glass-card p-8">
              <div className="flex items-center gap-3 mb-1">
                <KeyRound className="w-6 h-6 text-primary" />
                <h2 className="text-2xl font-display font-semibold">
                  Nova senha
                </h2>
              </div>
              <p className="text-muted-foreground text-sm mb-6">
                Digite sua nova senha abaixo. Use pelo menos 6 caracteres.
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                  type="password"
                  placeholder="Nova senha"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  minLength={6}
                  className="bg-secondary/50 border-border/50"
                  autoFocus
                />
                <Input
                  type="password"
                  placeholder="Confirmar nova senha"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={6}
                  className="bg-secondary/50 border-border/50"
                />

                {/* Indicador de força da senha */}
                <div className="space-y-1">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4].map((level) => (
                      <div
                        key={level}
                        className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
                          newPassword.length === 0
                            ? "bg-muted"
                            : level <= getStrengthLevel(newPassword)
                            ? getStrengthColor(newPassword)
                            : "bg-muted"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {newPassword.length === 0
                      ? "Digite uma senha"
                      : getStrengthLabel(newPassword)}
                  </p>
                </div>

                <Button
                  type="submit"
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-semibold"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <Loader2 className="mr-2 w-4 h-4 animate-spin" />
                      Redefinindo...
                    </>
                  ) : (
                    <>
                      Redefinir senha
                      <ArrowRight className="ml-2 w-4 h-4" />
                    </>
                  )}
                </Button>
              </form>
            </div>
          )}

          {/* SUCCESS STATE */}
          {step === "success" && (
            <div className="glass-card p-8 text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200, damping: 15 }}
              >
                <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
              </motion.div>
              <h2 className="text-2xl font-display font-semibold mb-2">
                Senha redefinida!
              </h2>
              <p className="text-muted-foreground mb-6">
                Sua senha foi atualizada com sucesso. Agora você pode entrar com
                sua nova senha.
              </p>
              <Button
                onClick={() => navigate("/auth")}
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-semibold"
              >
                Ir para o login
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </div>
          )}

          {/* ERROR STATE */}
          {step === "error" && (
            <div className="glass-card p-8 text-center">
              <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-4">
                <KeyRound className="w-8 h-8 text-destructive" />
              </div>
              <h2 className="text-2xl font-display font-semibold mb-2">
                Link inválido
              </h2>
              <p className="text-muted-foreground mb-6">{errorMessage}</p>
              <Button
                onClick={() => navigate("/auth?signup=false")}
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-semibold"
              >
                Solicitar novo link
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}

/* ─── Funções auxiliares de força da senha ─── */

function getStrengthLevel(password: string): number {
  let strength = 0;
  if (password.length >= 6) strength++;
  if (password.length >= 10) strength++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) strength++;
  if (/[0-9]/.test(password) && /[^A-Za-z0-9]/.test(password)) strength++;
  return strength;
}

function getStrengthColor(password: string): string {
  const level = getStrengthLevel(password);
  if (level <= 1) return "bg-red-500";
  if (level === 2) return "bg-yellow-500";
  if (level === 3) return "bg-blue-500";
  return "bg-green-500";
}

function getStrengthLabel(password: string): string {
  const level = getStrengthLevel(password);
  if (level <= 1) return "Senha fraca";
  if (level === 2) return "Senha razoável";
  if (level === 3) return "Senha forte";
  return "Senha muito forte";
}

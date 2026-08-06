import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { StatusDot } from "@/components/terminal";
import { useAuth } from "@/hooks/use-auth";
import { ArrowRight, Loader2, Mail, UserX } from "lucide-react";
import { Suspense, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";

interface AuthProps {
  redirectAfterAuth?: string;
}

function resolveRedirectAfterAuth(
  returnTo: string | null,
  fallback = "/dashboard",
) {
  if (returnTo?.startsWith("/") && !returnTo.startsWith("//")) {
    return returnTo;
  }
  return fallback;
}

function Auth({ redirectAfterAuth }: AuthProps = {}) {
  const { isLoading: authLoading, isAuthenticated, signIn } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = resolveRedirectAfterAuth(
    searchParams.get("returnTo"),
    redirectAfterAuth,
  );
  const [step, setStep] = useState<"signIn" | { email: string }>("signIn");
  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      navigate(redirect);
    }
  }, [authLoading, isAuthenticated, navigate, redirect]);

  const handleEmailSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      const formData = new FormData(event.currentTarget);
      await signIn("email-otp", formData);
      setStep({ email: formData.get("email") as string });
      setIsLoading(false);
    } catch (error) {
      console.error("Email sign-in error:", error);
      setError(
        error instanceof Error
          ? error.message
          : "Failed to send verification code. Please try again.",
      );
      setIsLoading(false);
    }
  };

  const handleOtpSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      const formData = new FormData(event.currentTarget);
      await signIn("email-otp", formData);
      navigate(redirect);
    } catch (error) {
      console.error("OTP verification error:", error);
      setError("The verification code you entered is incorrect.");
      setIsLoading(false);
      setOtp("");
    }
  };

  const handleGuestLogin = async () => {
    setIsLoading(true);
    setError(null);
    try {
      await signIn("anonymous");
      navigate(redirect);
    } catch (error) {
      console.error("Guest login error:", error);
      setError(
        `Failed to sign in as guest: ${error instanceof Error ? error.message : "Unknown error"}`,
      );
      setIsLoading(false);
    }
  };

  return (
    <div className="terminal-grid min-h-screen flex flex-col">
      {/* Terminal chrome strip */}
      <div className="flex h-10 items-center justify-between border-b border-term-line bg-term-paper/80 px-4 sm:px-6">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="flex items-center gap-2 text-[12px] font-semibold text-term-ink"
        >
          <span className="flex size-5 items-center justify-center rounded border border-term-green/40 bg-term-green-wash text-[10px] font-bold text-term-green">
            &gt;_
          </span>
          JantleQA.ai <span className="font-normal text-term-faint">~/auth</span>
        </button>
        <StatusDot tone="green" label="secure" />
      </div>

      {/* Auth Content */}
      <div className="flex flex-1 items-center justify-center px-4 py-12">
        <Card className="w-full max-w-sm overflow-hidden rounded-md border border-term-line bg-term-paper/95 shadow-[0_20px_50px_-30px_oklch(0.26_0.012_75/0.4)]">
          {step === "signIn" ? (
            <>
              <CardHeader className="border-b border-term-line/70 pb-4 text-left">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-term-green">
                  jantleqa auth — session
                </p>
                <CardTitle className="mt-1 font-mono text-lg tracking-tight text-term-ink">
                  Enter your email
                </CardTitle>
                <CardDescription className="font-mono text-[12px] text-term-muted">
                  We&apos;ll send a one-time code to sign you in or create your workspace.
                </CardDescription>
              </CardHeader>
              <form onSubmit={handleEmailSubmit}>
                <CardContent className="pt-5">
                  <div className="relative flex items-center gap-2">
                    <div className="relative flex-1">
                      <Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-term-faint" />
                      <Input
                        name="email"
                        placeholder="you@example.com"
                        type="email"
                        className="h-10 rounded border-term-line bg-term-paper pl-9 font-mono text-[13px]"
                        disabled={isLoading}
                        required
                      />
                    </div>
                    <Button
                      type="submit"
                      variant="outline"
                      size="icon"
                      disabled={isLoading}
                      className="rounded border-term-green/50 bg-term-green text-primary-foreground hover:bg-term-green-bright"
                    >
                      {isLoading ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <ArrowRight className="size-4" />
                      )}
                    </Button>
                  </div>
                  {error && (
                    <p className="mt-3 font-mono text-[12px] text-term-red">✗ {error}</p>
                  )}

                  <div className="mt-5">
                    <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t border-term-line" />
                      </div>
                      <div className="relative flex justify-center">
                        <span className="bg-term-paper px-2 font-mono text-[10px] uppercase tracking-wider text-term-faint">
                          or
                        </span>
                      </div>
                    </div>

                    <Button
                      type="button"
                      variant="outline"
                      className="mt-4 w-full rounded border-term-line bg-term-paper font-mono text-[13px] text-term-ink hover:bg-term-soft"
                      onClick={handleGuestLogin}
                      disabled={isLoading}
                    >
                      <UserX className="mr-2 size-4 text-term-muted" />
                      Continue as guest
                    </Button>
                  </div>
                </CardContent>
              </form>
            </>
          ) : (
            <>
              <CardHeader className="border-b border-term-line/70 pb-4 text-left">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-term-amber">
                  jantleqa auth — otp
                </p>
                <CardTitle className="mt-1 font-mono text-lg tracking-tight text-term-ink">
                  Check your email
                </CardTitle>
                <CardDescription className="font-mono text-[12px] text-term-muted">
                  We sent a code to <span className="text-term-ink">{step.email}</span>
                </CardDescription>
              </CardHeader>
              <form onSubmit={handleOtpSubmit}>
                <CardContent className="pb-4 pt-5">
                  <input type="hidden" name="email" value={step.email} />
                  <input type="hidden" name="code" value={otp} />

                  <div className="flex justify-center">
                    <InputOTP
                      value={otp}
                      onChange={setOtp}
                      maxLength={6}
                      disabled={isLoading}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && otp.length === 6 && !isLoading) {
                          const form = (e.target as HTMLElement).closest("form");
                          if (form) form.requestSubmit();
                        }
                      }}
                    >
                      <InputOTPGroup>
                        {Array.from({ length: 6 }).map((_, index) => (
                          <InputOTPSlot
                            key={index}
                            index={index}
                            className="font-mono text-term-ink"
                          />
                        ))}
                      </InputOTPGroup>
                    </InputOTP>
                  </div>
                  {error && (
                    <p className="mt-3 text-center font-mono text-[12px] text-term-red">
                      ✗ {error}
                    </p>
                  )}
                  <p className="mt-4 text-center font-mono text-[12px] text-term-muted">
                    Didn&apos;t receive a code?{" "}
                    <Button
                      variant="link"
                      className="h-auto p-0 font-mono text-term-green"
                      onClick={() => setStep("signIn")}
                    >
                      Try again
                    </Button>
                  </p>
                </CardContent>
                <CardFooter className="flex-col gap-2 border-t border-term-line/70 pt-4">
                  <Button
                    type="submit"
                    className="w-full rounded border border-term-green bg-term-green font-mono text-[13px] text-primary-foreground hover:bg-term-green-bright"
                    disabled={isLoading || otp.length !== 6}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 size-4 animate-spin" />
                        Verifying…
                      </>
                    ) : (
                      <>
                        Verify code
                        <ArrowRight className="ml-2 size-4" />
                      </>
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setStep("signIn")}
                    disabled={isLoading}
                    className="w-full rounded font-mono text-[12px] text-term-muted hover:bg-term-soft hover:text-term-ink"
                  >
                    Use different email
                  </Button>
                </CardFooter>
              </form>
            </>
          )}

          <div className="border-t border-term-line/70 bg-term-soft/50 px-6 py-3 text-center font-mono text-[10px] uppercase tracking-wider text-term-faint">
            email otp · anonymous sessions — secured by freebuff
          </div>
        </Card>
      </div>
    </div>
  );
}

export default function AuthPage(props: AuthProps) {
  return (
    <Suspense>
      <Auth {...props} />
    </Suspense>
  );
}

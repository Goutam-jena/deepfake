import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { HexBackground } from "@/components/HexBackground";
import { ThemeToggle } from "@/components/ThemeToggle";
import {
  ArrowLeft,
  Mail,
  KeyRound,
  Lock,
  Eye,
  EyeOff,
  Check,
  X,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/components/ui/use-toast";
import { checkEmail, updatePassword } from "@/features/Auth/AuthService";

type Step = "email" | "verifying" | "otp" | "verifying_otp" | "new_password";

export default function ChangePassword() {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const OTP_LENGTH = 6;

  const [serverOtp, setServerOtp] = useState("");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  // Timer states
  const [timeLeft, setTimeLeft] = useState(60);
  const [canResend, setCanResend] = useState(false);

  const passwordRequirements = [
    { label: "At least 8 characters", test: (p: string) => p.length >= 8 },
    {
      label: "Contains uppercase letter",
      test: (p: string) => /[A-Z]/.test(p),
    },
    {
      label: "Contains lowercase letter",
      test: (p: string) => /[a-z]/.test(p),
    },
    { label: "Contains a number", test: (p: string) => /\d/.test(p) },
  ];

  // Handle timer countdown
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (step === "otp" && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setCanResend(true);
    }
    return () => clearInterval(timer);
  }, [step, timeLeft]);

  const handleProceed = async () => {
    if (!email) return;
    setStep("verifying");

    try {
      const response = await checkEmail(email);

      if (response && response.data && response.data.exists) {
        setServerOtp(response.data.otp);

        localStorage.setItem(
          "ResetPassUserId",
          response.data.userId.toString(),
        );

        toast({
          title: "Email verified",
          description: "OTP Sent To your mail, Please Check",
        });

        // Reset timer when entering OTP step
        setTimeLeft(60);
        setCanResend(false);
        setStep("otp");
      } else {
        toast({
          title: "Account Not Found",
          description: "No account exists with that email address.",
          variant: "destructive",
        });
        setStep("email");
      }
    } catch (error) {
      setStep("email");
    }
  };

  const handleResendOtp = async () => {
    setCanResend(false);
    setTimeLeft(60);
    setOtp("");

    try {
      const response = await checkEmail(email);

      if (response && response.data && response.data.exists) {
        setServerOtp(response.data.otp);
        toast({
          title: "OTP Resent",
          description: "A new OTP has been sent to your email address.",
        });
      } else {
        toast({
          title: "Error",
          description: "Something went wrong. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Failed to resend OTP",
        description: "Please check your connection and try again.",
        variant: "destructive",
      });
      setCanResend(true);
      setTimeLeft(0);
    }
  };

  const handleVerifyOtp = async () => {
    if (otp.length !== OTP_LENGTH) return;

    setStep("verifying_otp");

    await new Promise((resolve) => setTimeout(resolve, 1500));

    if (otp === serverOtp) {
      toast({
        title: "OTP Verified",
        description: "You can now reset your password.",
      });
      setStep("new_password");
    } else {
      toast({
        title: "Invalid OTP",
        description: "The code you entered is incorrect. Please try again.",
        variant: "destructive",
      });
      setOtp("");
      setStep("otp");
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const meetsRequirements = passwordRequirements.every((req) =>
      req.test(newPassword),
    );
    if (!meetsRequirements) {
      toast({
        title: "Weak Password",
        description: "Please ensure your password meets all requirements.",
        variant: "destructive",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      toast({
        title: "Passwords do not match",
        description: "Please make sure both passwords are exactly the same.",
        variant: "destructive",
      });
      return;
    }

    const storedUserIdString = localStorage.getItem("ResetPassUserId");

    if (!storedUserIdString) {
      toast({
        title: "Session Expired",
        description:
          "Your session was lost. Please restart the password reset process.",
        variant: "destructive",
      });
      setStep("email");
      return;
    }

    const userId = parseInt(storedUserIdString, 10);

    setIsUpdating(true);

    try {
      await updatePassword(userId, newPassword);

      toast({
        title: "Password Changed",
        description:
          "Your password has been updated successfully! You can now log in.",
      });

      localStorage.removeItem("ResetPassUserId");

      navigate("/login");
    } catch (error: any) {
      toast({
        title: "Update Failed",
        description: error.message || "Failed to update password. Try again.",
        variant: "destructive",
      });
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background relative">
      <HexBackground />

      <div className="absolute top-4 left-4 z-20">
        <Link to="/login">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </Link>
      </div>

      <div className="absolute top-4 right-4 z-20">
        <ThemeToggle />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md z-10 my-8"
      >
        <Card className="backdrop-blur-sm shadow-2xl border-0">
          <CardHeader className="text-center pb-2">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="mx-auto mb-4"
            >
              <div className="w-16 h-16 rounded-2xl backdrop-blur-md bg-white/10 border border-white/20 flex items-center justify-center">
                {step === "otp" ||
                step === "verifying_otp" ||
                step === "new_password" ? (
                  <KeyRound className="h-8 w-8 text-foreground" />
                ) : (
                  <img
                    src="/app_logo.svg"
                    alt="DeepFake Logo"
                    width={32}
                    height={32}
                  />
                )}
              </div>
            </motion.div>

            <CardTitle className="text-2xl font-bold">
              {step === "new_password" ? "Set New Password" : "Change Password"}
            </CardTitle>
            <CardDescription>
              {step === "email" && "Enter your email to receive an OTP"}
              {step === "verifying" && "Verifying your email address"}
              {step === "otp" &&
                "Enter the verification code sent to your email"}
              {step === "verifying_otp" && "Verifying your code securely..."}
              {step === "new_password" && "Create a strong, new password"}
            </CardDescription>
          </CardHeader>

          <CardContent className="pt-4">
            <AnimatePresence mode="wait">
              {step === "email" && (
                <motion.div
                  key="email"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-4"
                >
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        type="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>

                  <Button
                    className="w-full"
                    onClick={handleProceed}
                    disabled={!email}
                  >
                    Proceed
                  </Button>
                </motion.div>
              )}

              {(step === "verifying" || step === "verifying_otp") && (
                <motion.div
                  key="verifying"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center justify-center gap-4 py-8"
                >
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{
                      duration: 1.2,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                    className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent"
                  />
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-sm text-muted-foreground"
                  >
                    {step === "verifying"
                      ? "Verifying email securely…"
                      : "Authenticating code…"}
                  </motion.p>
                </motion.div>
              )}

              {step === "otp" && (
                <motion.div
                  key="otp"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-4"
                >
                  <div className="flex justify-center">
                    <InputOTP
                      maxLength={OTP_LENGTH}
                      value={otp}
                      onChange={setOtp}
                    >
                      <InputOTPGroup>
                        {Array.from({ length: OTP_LENGTH }).map((_, i) => (
                          <InputOTPSlot key={i} index={i} />
                        ))}
                      </InputOTPGroup>
                    </InputOTP>
                  </div>

                  <Button
                    className="w-full"
                    onClick={handleVerifyOtp}
                    disabled={otp.length !== OTP_LENGTH}
                  >
                    Verify OTP
                  </Button>

                  <div className="flex items-center justify-between mt-2">
                    <span className="text-sm text-muted-foreground">
                      {!canResend
                        ? `Resend OTP in 00:${timeLeft.toString().padStart(2, "0")}`
                        : "Didn't receive the code?"}
                    </span>
                    <Button
                      variant="link"
                      size="sm"
                      onClick={handleResendOtp}
                      disabled={!canResend}
                      className="p-0 h-auto font-normal"
                    >
                      Resend OTP
                    </Button>
                  </div>

                  <Button
                    variant="ghost"
                    className="w-full text-sm mt-2"
                    onClick={() => {
                      setStep("email");
                      setOtp("");
                    }}
                  >
                    Change email
                  </Button>
                </motion.div>
              )}

              {step === "new_password" && (
                <motion.div
                  key="new_password"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                >
                  <form onSubmit={handlePasswordSubmit} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="password">New Password</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="password"
                          type={showPassword ? "text" : "password"}
                          placeholder="Create a new password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className="pl-10 pr-10"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>

                      {newPassword && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          className="space-y-1 mt-2"
                        >
                          {passwordRequirements.map((req, i) => (
                            <div
                              key={i}
                              className="flex items-center gap-2 text-xs"
                            >
                              {req.test(newPassword) ? (
                                <Check className="h-3 w-3 text-chart-3" />
                              ) : (
                                <X className="h-3 w-3 text-muted-foreground" />
                              )}
                              <span
                                className={
                                  req.test(newPassword)
                                    ? "text-chart-3"
                                    : "text-muted-foreground"
                                }
                              >
                                {req.label}
                              </span>
                            </div>
                          ))}
                        </motion.div>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword">Confirm Password</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="confirmPassword"
                          type={showConfirmPassword ? "text" : "password"}
                          placeholder="Re-enter your password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className="pl-10 pr-10"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setShowConfirmPassword(!showConfirmPassword)
                          }
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                        >
                          {showConfirmPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>

                      {confirmPassword && confirmPassword === newPassword && (
                        <motion.p
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="text-sm text-chart-3 flex items-center gap-1 mt-1"
                        >
                          <Check className="h-3 w-3" /> Passwords match
                        </motion.p>
                      )}
                    </div>

                    <Button
                      type="submit"
                      className="w-full mt-6"
                      disabled={!newPassword || !confirmPassword || isUpdating}
                    >
                      {isUpdating ? (
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{
                            duration: 1,
                            repeat: Infinity,
                            ease: "linear",
                          }}
                          className="w-5 h-5 border-2 border-primary-foreground border-t-transparent rounded-full"
                        />
                      ) : (
                        "Update Password"
                      )}
                    </Button>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

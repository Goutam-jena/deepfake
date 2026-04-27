import { Button } from "@/components/ui/button";
import { ThemeToggle } from "./ThemeToggle";
import { Shield, Menu, X, User, LogOutIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { logoutUser } from "@/features/Auth/AuthService";
import { useProfileImage } from "@/hooks/useProfileImage";

export function LandingHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  /* ---------------- TYPES ---------------- */
  interface LoggedInUser {
    id: string;
    name: string;
    email: string;
  }

  /* ---------------- USER ---------------- */
  const userString = localStorage.getItem("LoggedInUser");
  const user: LoggedInUser | null = userString ? JSON.parse(userString) : null;
  const isLoggedIn = !!user;

  const { imageUrl } = useProfileImage(user?.id);

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md"
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-6">
        <a href="#hero" className="flex items-center gap-2">
          <motion.div
            whileHover={{ rotate: 360 }}
            transition={{ duration: 0.5 }}
          >
            <img
              src="/app_logo.svg"
              alt="DeepFake Logo"
              width={32}
              height={32}
            />
          </motion.div>
          <span className="font-bold text-xl">DeepFake</span>
        </a>

        <nav className="hidden md:flex  items-center gap-8">
          <a
            href="#features"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            data-testid="link-features"
          >
            Features
          </a>
          <a
            href="#how-it-works"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            data-testid="link-how-it-works"
          >
            How It Works
          </a>
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <ThemeToggle />
          {!isLoggedIn ? (
            <>
              <Link to="/login">
                <Button variant="ghost" data-testid="button-login">
                  Log In
                </Button>
              </Link>
              <Link to="/register">
                <Button data-testid="button-get-started-header">
                  Get Started
                </Button>
              </Link>
            </>
          ) : (
            <>
              {/* Dashboard */}
              <Link to="/dashboard">
                <Button variant="ghost">Dashboard</Button>
              </Link>

              {/* Profile */}
              <Link to="/profile">
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-full overflow-hidden"
                >
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt="Profile"
                      className="h-8 w-8 rounded-full object-cover"
                    />
                  ) : (
                    <User className="h-5 w-5" />
                  )}
                </Button>
              </Link>
              <Link to="/">
                <Button
                  variant="ghost"
                  className="hover:bg-red-500 hover:text-white"
                  onClick={() => {
                    logoutUser(), window.location.reload();
                  }}
                >
                  <LogOutIcon className="h-5 w-5" />
                </Button>
              </Link>
            </>
          )}
        </div>

        <div className="flex md:hidden items-center gap-2">
          <ThemeToggle />
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            data-testid="button-mobile-menu"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </Button>
        </div>
      </div>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t bg-background"
          >
            <div className="flex flex-col p-4 gap-4">
              <a
                href="#features"
                className="text-sm py-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                Features
              </a>
              <a
                href="#how-it-works"
                className="text-sm py-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                How It Works
              </a>
              {!isLoggedIn ? (
                <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                  <Button className="w-full">Get Started</Button>
                </Link>
              ) : (
                <>
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Button variant="outline" className="w-full">
                      Dashboard
                    </Button>
                  </Link>
                  <Link to="/profile" onClick={() => setMobileMenuOpen(false)}>
                    <Button className="w-full">Profile</Button>
                  </Link>
                  <Link to="/">
                    <Button
                      variant="ghost"
                      className=" hover:bg-red-500 hover:text-white"
                      onClick={() => logoutUser()}
                    >
                      <LogOutIcon className="h-5 w-5" />
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}

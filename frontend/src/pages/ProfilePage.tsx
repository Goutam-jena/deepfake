import { useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { HexBackground } from "@/components/HexBackground";
import { ThemeToggle } from "@/components/ThemeToggle";
import { motion, AnimatePresence } from "framer-motion";
import {
  User,
  Mail,
  Hash,
  ArrowLeft,
  Camera,
  LogOut,
  Check,
  X,
  Loader2,
  Trash2,
} from "lucide-react";

import { useProfileImage } from "@/hooks/useProfileImage";
// Make sure this path matches where you saved the uploadProfilePic function
import { DeleteAcc, logoutUser } from "@/features/Auth/AuthService";
import { updateUser, uploadProfilePic } from "@/features/user/ProfileService";

interface LoggedInUser {
  id: string;
  name: string;
  email: string;
}

export default function ProfilePage() {
  const navigate = useNavigate();
  const userString = localStorage.getItem("LoggedInUser");
  const user: LoggedInUser | null = userString ? JSON.parse(userString) : null;
  const { imageUrl } = useProfileImage(user?.id);

  // --- IMAGE UPDATE STATE ---
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false); // New loading state
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- TEXT UPDATE STATE ---
  const [isEditingText, setIsEditingText] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
  });

  // --- MODAL STATES ---
  const [showLogoutAlert, setShowLogoutAlert] = useState(false);
  const [showDeleteAlert, setShowDeleteAlert] = useState(false);

  if (!user) return null;

  // --- IMAGE HANDLERS ---
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSavePhoto = async () => {
    if (!selectedFile || !user) return;

    setIsUploadingPhoto(true);
    try {
      // Pass the user ID (converted to a number) and the file blob to your backend
      await uploadProfilePic(Number(user.id), selectedFile);

      // Clear the selected file state so the save buttons disappear,
      // but leave the previewUrl intact so the UI shows the new image immediately!
      setSelectedFile(null);
    } catch (error) {
      console.error("Photo upload aborted due to error");
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleCancelPhoto = () => {
    setSelectedFile(null);
    setPreviewUrl(null); // Reverts back to the original imageUrl
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // --- TEXT HANDLERS ---
  const handleSaveText = async () => {
    console.log("--- Updating Profile Details ---");
    console.log("Updated Text Data:", formData);
    // TODO: Send text data to backend here
    await updateUser(formData.email, formData.name);
    setIsEditingText(false);
    window.location.reload();
  };

  const handleCancelText = () => {
    setIsEditingText(false);
    setFormData({ name: user.name, email: user.email });
  };

  // --- ACCOUNT ACTION HANDLERS ---
  const handleConfirmLogout = async () => {
    await logoutUser();
    navigate("/");
  };

  const handleDeleteAccount = async () => {
    const res = await DeleteAcc(Number(user.id));
    setShowDeleteAlert(false);
    navigate("/");
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background relative overflow-hidden">
      <HexBackground />

      {/* Back Button */}
      <div className="absolute top-4 left-4 z-20">
        <Link to="/dashboard">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" /> Dashboard
          </Button>
        </Link>
      </div>

      {/* Theme Toggle */}
      <div className="absolute top-4 right-4 z-20">
        <ThemeToggle />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md z-10"
      >
        <Card className="relative backdrop-blur-sm shadow-2xl border-0 pt-24 mt-16">
          {/* --- AVATAR SECTION --- */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="absolute -top-16 left-1/2 -translate-x-1/2 flex flex-col items-center"
          >
            <div className="relative">
              {/* The Avatar Circle */}
              <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-background shadow-xl bg-gradient-to-br from-primary to-chart-2 flex items-center justify-center">
                {previewUrl || imageUrl ? (
                  <img
                    src={previewUrl || imageUrl}
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="h-12 w-12 text-primary-foreground" />
                )}
              </div>

              {/* Camera Badge Button (Hidden when saving a new photo) */}
              {!selectedFile && (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-1 right-1 p-2.5 bg-primary text-primary-foreground rounded-full shadow-lg hover:bg-primary/90 hover:scale-105 transition-all border-2 border-background"
                  title="Change Photo"
                >
                  <Camera className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Hidden File Input */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />

            {/* Photo Save/Cancel Controls (Only shows when a file is picked) */}
            <AnimatePresence>
              {selectedFile && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.9 }}
                  className="flex gap-2 mt-4 bg-background/80 backdrop-blur-md p-1.5 rounded-full shadow-lg border"
                >
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-8 w-8 p-0 rounded-full text-destructive hover:text-destructive hover:bg-destructive/10"
                    onClick={handleCancelPhoto}
                    disabled={isUploadingPhoto}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    className="h-8 px-4 rounded-full bg-green-600 hover:bg-green-700 text-white"
                    onClick={handleSavePhoto}
                    disabled={isUploadingPhoto}
                  >
                    {isUploadingPhoto ? (
                      <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                    ) : (
                      <Check className="h-4 w-4 mr-1" />
                    )}
                    {isUploadingPhoto ? "Saving..." : "Save Photo"}
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          <CardHeader className="text-center pb-6">
            <CardTitle className="text-2xl font-bold">Profile</CardTitle>
            <CardDescription>Manage your personal information</CardDescription>
          </CardHeader>

          {/* --- DETAILS SECTION --- */}
          <CardContent className="space-y-4">
            {/* User ID (Always Read-Only) */}
            <div className="flex items-center gap-3 rounded-lg border p-3 bg-muted/30">
              <Hash className="h-4 w-4 text-muted-foreground" />
              <div className="text-sm">
                <p className="text-muted-foreground text-xs">User ID</p>
                <p className="font-medium">{user.id}</p>
              </div>
            </div>

            {isEditingText ? (
              // --- EDIT TEXT MODE ---
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-4 pt-2 border-t"
              >
                <div className="space-y-2">
                  <Label>Username</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="email"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <Button
                    variant="outline"
                    className="w-1/2"
                    onClick={handleCancelText}
                  >
                    Cancel
                  </Button>
                  <Button className="w-1/2" onClick={handleSaveText}>
                    Save Details
                  </Button>
                </div>
              </motion.div>
            ) : (
              // --- VIEW TEXT MODE ---
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-4"
              >
                <div className="flex items-center gap-3 rounded-lg border p-3">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <div className="text-sm">
                    <p className="text-muted-foreground text-xs">Username</p>
                    <p className="font-medium">{user.name}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-lg border p-3">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <div className="text-sm">
                    <p className="text-muted-foreground text-xs">Email</p>
                    <p className="font-medium">{user.email}</p>
                  </div>
                </div>

                <Button
                  variant="outline"
                  className="w-full mt-4"
                  onClick={() => setIsEditingText(true)}
                >
                  Edit Details
                </Button>
              </motion.div>
            )}
          </CardContent>

          <CardFooter className="flex-col gap-2 pb-6">
            {/* Global Logout Button */}
            <Button
              variant="outline"
              className="w-full flex items-center justify-center gap-2"
              onClick={() => setShowLogoutAlert(true)}
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </Button>

            {/* Delete Account Button */}
            <Button
              variant="ghost"
              className="w-full text-destructive hover:bg-destructive/10 hover:text-destructive flex items-center justify-center gap-2"
              onClick={() => setShowDeleteAlert(true)}
            >
              <Trash2 className="h-4 w-4" />
              Delete Account
            </Button>
          </CardFooter>
        </Card>
      </motion.div>

      {/* --- LOGOUT CONFIRMATION MODAL --- */}
      <AnimatePresence>
        {showLogoutAlert && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowLogoutAlert(false)}
              className="absolute inset-0 bg-background/80 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative w-full max-w-sm z-50"
            >
              <Card className="border shadow-2xl">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <LogOut className="h-5 w-5" />
                    Confirm Logout
                  </CardTitle>
                  <CardDescription>
                    Are you sure you want to securely log out of your session?
                    You will need to sign in again to access your dashboard.
                  </CardDescription>
                </CardHeader>
                <CardFooter className="flex justify-end gap-3 pt-4">
                  <Button
                    variant="ghost"
                    onClick={() => setShowLogoutAlert(false)}
                  >
                    Cancel
                  </Button>
                  <Button onClick={handleConfirmLogout}>Log out</Button>
                </CardFooter>
              </Card>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- DELETE ACCOUNT CONFIRMATION MODAL --- */}
      <AnimatePresence>
        {showDeleteAlert && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowDeleteAlert(false)}
              className="absolute inset-0 bg-background/80 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative w-full max-w-sm z-50"
            >
              <Card className="border shadow-2xl border-destructive/20">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-destructive">
                    <Trash2 className="h-5 w-5" />
                    Delete Account
                  </CardTitle>
                  <CardDescription>
                    Are you sure you want to permanently delete your account?
                    This action cannot be undone and all your data will be lost.
                  </CardDescription>
                </CardHeader>
                <CardFooter className="flex justify-end gap-3 pt-4">
                  <Button
                    variant="ghost"
                    onClick={() => setShowDeleteAlert(false)}
                  >
                    Cancel
                  </Button>
                  <Button variant="destructive" onClick={handleDeleteAccount}>
                    Delete Account
                  </Button>
                </CardFooter>
              </Card>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

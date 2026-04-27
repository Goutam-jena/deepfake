import { useState, useEffect } from "react";
import { Link, Navigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Users,
  UserCircle,
  MoreVertical,
  ArrowLeft,
  Loader2,
  Trash2,
  Edit,
  Mail,
  User as UserIcon,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";

// --- Imported Services ---
import { getAllUsers, DeleteAcc, User } from "@/features/Auth/AuthService";
// NOTE: Make sure to import your updated service function here
import { adminUpdateUser } from "@/features/Auth/AuthService";

export default function AdminPage() {
  const { toast } = useToast();

  // Extract User and Role from LocalStorage
  const userString = localStorage.getItem("LoggedInUser");
  const currentUser = userString ? JSON.parse(userString) : null;
  const role = currentUser?.role;
  const isAdmin = role === "ADMIN";

  // --- States ---
  const [systemUsers, setSystemUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  // NEW: Map to store email -> id
  const [userMap, setUserMap] = useState<Map<string, number>>(new Map());

  // Modal States
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [userToEdit, setUserToEdit] = useState<User | null>(null);
  const [editForm, setEditForm] = useState({ name: "", email: "" });
  const [isProcessing, setIsProcessing] = useState(false);

  // --- Fetch Users & Populate Map ---
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const users = await getAllUsers(currentUser.role);
        setSystemUsers(users);

        // Populate the map: Email as Key, ID as Value
        const newMap = new Map<string, number>();
        users.forEach((u: User) => {
          newMap.set(u.email, u.id);
        });
        setUserMap(newMap);
      } catch (error) {
        console.error("Failed to load users:", error);
      } finally {
        setLoading(false);
      }
    };

    if (isAdmin) {
      fetchUsers();
    }
  }, [isAdmin, currentUser?.role]);

  // Security Check: If not admin, redirect immediately to dashboard
  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  // --- Action Handlers ---
  const openEditModal = (targetUser: User) => {
    setUserToEdit(targetUser);
    setEditForm({ name: targetUser.name, email: targetUser.email });
  };

  const handleUpdateSubmit = async () => {
    if (!userToEdit) return;
    setIsProcessing(true);

    try {
      // 1. Get the ID from the map using the original email
      const targetId = userMap.get(userToEdit.email);

      if (!targetId) {
        throw new Error("Could not find user ID in map");
      }

      // 2. Pass the retrieved ID and new form data to the service
      await adminUpdateUser(targetId, editForm.email, editForm.name);

      // 3. Update local UI state and the Map with new email if it changed
      setSystemUsers((prev) =>
        prev.map((u) =>
          u.id === targetId
            ? { ...u, name: editForm.name, email: editForm.email }
            : u,
        ),
      );

      if (editForm.email !== userToEdit.email) {
        setUserMap((prevMap) => {
          const updatedMap = new Map(prevMap);
          updatedMap.delete(userToEdit.email);
          updatedMap.set(editForm.email, targetId);
          return updatedMap;
        });
      }

      toast({
        title: "User Updated",
        description: "The user details have been saved.",
      });
      setUserToEdit(null);
    } catch (error) {
      console.error("Failed to update user", error);
      toast({
        title: "Update Failed",
        description: "Could not update user.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!userToDelete) return;
    setIsProcessing(true);

    try {
      await DeleteAcc(userToDelete.id);

      // Remove user from the list visually and from the map
      setSystemUsers((prev) => prev.filter((u) => u.id !== userToDelete.id));
      setUserMap((prevMap) => {
        const updatedMap = new Map(prevMap);
        updatedMap.delete(userToDelete.email);
        return updatedMap;
      });

      toast({
        title: "User Deleted",
        description: "The account has been permanently removed.",
      });
      setUserToDelete(null);
    } catch (error) {
      console.error("Failed to delete user", error);
      toast({
        title: "Error",
        description: "Failed to delete user.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-background relative">
      <Navbar />

      <main className="container mx-auto px-4 py-8">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Link to="/dashboard">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 rounded-full"
                >
                  <ArrowLeft className="h-4 w-4" />
                </Button>
              </Link>
              <h1 className="text-3xl font-bold">Admin Dashboard</h1>
            </div>
            <p className="text-muted-foreground ml-10">
              Manage system users and access levels.
            </p>
          </div>
        </div>

        {/* Users Management Section */}
        <Card className="border-primary/20">
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                System Users
              </CardTitle>
              <div className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-medium">
                Total: {systemUsers.length}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-12">
                <Loader2 className="h-8 w-8 mx-auto animate-spin text-primary mb-4" />
                <p className="text-muted-foreground">Loading users...</p>
              </div>
            ) : systemUsers.length === 0 ? (
              <div className="text-center py-12">
                <Users className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                <p className="text-muted-foreground">No users found.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {systemUsers.map((sysUser, i) => (
                  <motion.div
                    key={sysUser.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex flex-col md:flex-row md:items-center justify-between p-4 rounded-lg border bg-card hover:bg-accent/50 gap-4"
                  >
                    <div className="flex items-center gap-4 w-full md:w-auto min-w-0">
                      <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center flex-shrink-0">
                        <UserCircle className="h-5 w-5 text-secondary-foreground" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-medium truncate">{sysUser.name}</p>
                        <p className="text-sm text-muted-foreground truncate">
                          {sysUser.email}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 justify-end">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          sysUser.role === "ADMIN"
                            ? "bg-primary/10 text-primary"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {sysUser.role}
                      </span>

                      {/* Action Dropdown */}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => openEditModal(sysUser)}
                          >
                            <Edit className="h-4 w-4 mr-2" />
                            Edit User
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-destructive cursor-pointer"
                            onClick={() => setUserToDelete(sysUser)}
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>

      {/* --- EDIT USER MODAL --- */}
      <AnimatePresence>
        {userToEdit && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !isProcessing && setUserToEdit(null)}
              className="absolute inset-0 bg-background/80 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative w-full max-w-md z-50"
            >
              <Card className="border shadow-2xl">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Edit className="h-5 w-5" />
                    Edit User Profile
                  </CardTitle>
                  <CardDescription>
                    Update the details for ID: {userMap.get(userToEdit.email)}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Name</Label>
                    <div className="relative">
                      <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        value={editForm.name}
                        onChange={(e) =>
                          setEditForm({ ...editForm, name: e.target.value })
                        }
                        className="pl-10"
                        disabled={isProcessing}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        type="email"
                        value={editForm.email}
                        onChange={(e) =>
                          setEditForm({ ...editForm, email: e.target.value })
                        }
                        className="pl-10"
                        disabled={isProcessing}
                      />
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="flex justify-end gap-3 pt-4">
                  <Button
                    variant="ghost"
                    onClick={() => setUserToEdit(null)}
                    disabled={isProcessing}
                  >
                    Cancel
                  </Button>
                  <Button onClick={handleUpdateSubmit} disabled={isProcessing}>
                    {isProcessing ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : null}
                    Save Details
                  </Button>
                </CardFooter>
              </Card>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- DELETE CONFIRMATION MODAL --- */}
      <AnimatePresence>
        {userToDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !isProcessing && setUserToDelete(null)}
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
                    Delete System User
                  </CardTitle>
                  <CardDescription>
                    Are you sure you want to permanently delete "
                    {userToDelete.name}"? This action cannot be undone.
                  </CardDescription>
                </CardHeader>
                <CardFooter className="flex justify-end gap-3 pt-4">
                  <Button
                    variant="ghost"
                    onClick={() => setUserToDelete(null)}
                    disabled={isProcessing}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={handleDeleteConfirm}
                    disabled={isProcessing}
                  >
                    {isProcessing ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : null}
                    Delete User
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

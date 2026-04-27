import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Upload,
  FileText,
  Image as ImageIcon,
  Search,
  MoreVertical,
  Eye,
  Trash2,
  Download,
  Calendar,
  Loader2,
  Users, // <-- Imported Users icon
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  getAllDocumentsByUserId,
  deleteDocument,
} from "@/features/user/DocumentService";
import { useToast } from "@/hooks/use-toast";

// --- Helper Functions ---
const formatDate = (dateString: string) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

const cleanFilename = (filename: string) => {
  const match = filename.match(/^(.*)_[^_]+_\d+(\.[^.]+)$/);
  if (match) {
    return `${match[1]}${match[2]}`;
  }
  return filename;
};

// --- Interfaces ---
interface Document {
  id: string;
  name: string;
  originalName: string;
  type: string;
  uploadDate: string;
  images: number;
}

interface ApiDocument {
  id: number;
  filename: string;
  filetype: string;
  uploadedAt: string;
  userId: number;
}

export default function Dashboard() {
  const { toast } = useToast();

  const userString = localStorage.getItem("LoggedInUser");
  const user = userString ? JSON.parse(userString) : null;
  const name = user ? user.name : "User";
  const userId = user ? user.id : null;
  const role = user ? user.role : "USER"; // <-- Added role extraction
  const isAdmin = role === "ADMIN"; // <-- Added admin check

  const [searchQuery, setSearchQuery] = useState("");
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);

  // --- New states for handling deletion ---
  const [documentToDelete, setDocumentToDelete] = useState<Document | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const fetchDocuments = async () => {
      if (!userId) {
        setLoading(false);
        return;
      }

      try {
        const docsData = await getAllDocumentsByUserId(userId);

        if (docsData && Array.isArray(docsData)) {
          const mappedDocs: Document[] = docsData.map((doc: ApiDocument) => {
            return {
              id: doc.id.toString(),
              name: cleanFilename(doc.filename),
              originalName: doc.filename,
              type: doc.filetype.includes("pdf") ? "pdf" : "docx",
              uploadDate: formatDate(doc.uploadedAt),
              images: 0,
            };
          });

          setDocuments(mappedDocs.reverse());
        }
      } catch (error) {
        console.error("Failed to fetch documents:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDocuments();
  }, [userId]);

  // --- Delete confirmation handler ---
  const handleDeleteConfirm = async () => {
    if (!documentToDelete) return;

    setIsDeleting(true);
    try {
      await deleteDocument(documentToDelete.id);

      // Force a full page reload upon successful deletion as requested
      window.location.reload();
    } catch (error) {
      console.error("Failed to delete document:", error);
      setIsDeleting(false);
      setDocumentToDelete(null);
    }
  };

  const filteredDocuments = documents.filter((doc) =>
    doc.name.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const stats = {
    total: documents.length,
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="container mx-auto px-4 py-8">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold">Welcome {name} !</h1>
            <p className="text-muted-foreground">
              Manage and review your analyzed documents
            </p>
          </div>

          {/* UPDATED: Action Buttons */}
          <div className="flex flex-col md:flex-row gap-3 w-full md:w-auto">
            {isAdmin && (
              <Link to="/admin" className="w-full md:w-auto">
                <Button
                  variant="outline"
                  className="w-full md:w-auto border-primary text-primary hover:bg-primary/10"
                >
                  <Users className="h-4 w-4 mr-2" />
                  Manage Users
                </Button>
              </Link>
            )}
            <Link to="/upload" className="w-full md:w-auto">
              <Button className="w-full md:w-auto">
                <Upload className="h-4 w-4 mr-2" />
                Upload New
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats Tile */}
        <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-3 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Total Documents
                    </p>
                    <p className="text-2xl font-bold text-primary">
                      {stats.total}
                    </p>
                  </div>
                  <FileText className="h-8 w-8 text-primary opacity-50" />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Document List */}
        <Card>
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <CardTitle>Recent Documents</CardTitle>

              {/* Search Bar */}
              <div className="w-full md:w-auto">
                <div className="relative w-full md:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search documents..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 w-full"
                  />
                </div>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            <div className="space-y-4">
              {loading ? (
                <div className="text-center py-12">
                  <Loader2 className="h-8 w-8 mx-auto animate-spin text-primary mb-4" />
                  <p className="text-muted-foreground">Loading documents...</p>
                </div>
              ) : (
                <AnimatePresence>
                  {filteredDocuments.map((doc, i) => (
                    <motion.div
                      key={doc.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ delay: i * 0.05 }}
                      className="flex flex-col md:flex-row md:items-center justify-between p-4 rounded-lg border bg-card hover:bg-accent/50 gap-4"
                    >
                      {/* Document Info */}
                      <div className="flex items-center gap-4 w-full md:w-auto min-w-0">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <FileText className="h-5 w-5 text-primary" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="font-medium truncate">{doc.name}</p>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Calendar className="h-3 w-3 flex-shrink-0" />
                            <span className="truncate">{doc.uploadDate}</span>
                            {doc.images > 0 && (
                              <>
                                <span>•</span>
                                <ImageIcon className="h-3 w-3 flex-shrink-0" />
                                {doc.images}
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-4 justify-end w-full md:w-auto">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>

                          <DropdownMenuContent align="end">
                            <Link to={`/analysis/${doc.originalName}`}>
                              <DropdownMenuItem>
                                <Eye className="h-4 w-4 mr-2" />
                                View Report
                              </DropdownMenuItem>
                            </Link>

                            <DropdownMenuItem
                              className="text-destructive cursor-pointer"
                              onClick={() => setDocumentToDelete(doc)}
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}

              {!loading && filteredDocuments.length === 0 && (
                <div className="text-center py-12">
                  <FileText className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                  <p className="text-muted-foreground">No documents found</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </main>

      {/* --- Alert Dialog for Delete Confirmation --- */}
      <AlertDialog
        open={!!documentToDelete}
        onOpenChange={(open) =>
          !open && !isDeleting && setDocumentToDelete(null)
        }
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              document "{documentToDelete?.name}" and remove its data from our
              servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <Button
              variant="destructive"
              onClick={handleDeleteConfirm}
              disabled={isDeleting}
            >
              {isDeleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </>
              )}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

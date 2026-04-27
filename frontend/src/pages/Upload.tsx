import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Upload as UploadIcon,
  FileText,
  X,
  AlertCircle,
  CheckCircle,
  Loader2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import {
  analyzeDocument,
  uploadDocument,
} from "@/features/user/DocumentService";

interface UploadedFile {
  id: string;
  file: File;
  progress: number;
  status: "uploading" | "complete" | "error";
  error?: string;
  backendFilename?: string; // Storing the filename returned by the backend
}

const ALLOWED_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];
const MAX_SIZE = 50 * 1024 * 1024; // 50MB

export default function Upload() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isDragging, setIsDragging] = useState(false);
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false); // Track the analyze API call

  // NEW: Added this state to support your snippet's status updates
  const [analyzeStatus, setAnalyzeStatus] = useState<
    "idle" | "waiting" | "pinging"
  >("idle");

  const validateFile = (file: File): string | null => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      return "Only PDF and DOCX files are supported";
    }
    if (file.size > MAX_SIZE) {
      return "File size must be less than 50MB";
    }
    return null;
  };

  const processFiles = useCallback(
    (newFiles: FileList | File[]) => {
      const fileArray = Array.from(newFiles);

      // Get current user for the upload API
      const userString = localStorage.getItem("LoggedInUser");
      if (!userString) {
        toast({
          title: "Error",
          description: "You must be logged in to upload.",
          variant: "destructive",
        });
        return;
      }
      const user = JSON.parse(userString);

      fileArray.forEach((file) => {
        const error = validateFile(file);
        const fileId = Math.random().toString(36).substring(2, 9);

        const uploadedFile: UploadedFile = {
          id: fileId,
          file,
          progress: 0,
          status: error ? "error" : "uploading",
          error: error || undefined,
        };

        setFiles((prev) => [...prev, uploadedFile]);

        if (!error) {
          handleRealUpload(fileId, file, user.id, user.name);
        }
      });
    },
    [toast],
  );

  // Replaces simulateUpload with the actual API call
  const handleRealUpload = async (
    fileId: string,
    file: File,
    userId: number,
    username: string,
  ) => {
    try {
      const response = await uploadDocument(
        userId,
        username,
        file,
        (progress) => {
          // Update progress bar dynamically
          setFiles((prev) =>
            prev.map((f) => (f.id === fileId ? { ...f, progress } : f)),
          );
        },
      );

      // Extract the filename returned from the Express/Prisma backend
      const backendFilename = response.data.filename;

      setFiles((prev) =>
        prev.map((f) =>
          f.id === fileId
            ? { ...f, status: "complete", progress: 100, backendFilename }
            : f,
        ),
      );
    } catch (error: any) {
      setFiles((prev) =>
        prev.map((f) =>
          f.id === fileId
            ? { ...f, status: "error", error: error.message || "Upload failed" }
            : f,
        ),
      );
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    processFiles(e.dataTransfer.files);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      processFiles(e.target.files);
    }
  };

  const removeFile = (fileId: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== fileId));
  };

  // --- UPDATED: The Sequential Analyze Function with your snippet ---
  const handleAnalyze = async () => {
    // Only target files that have successfully uploaded and received a backendFilename
    const readyFiles = files.filter(
      (f) => f.status === "complete" && f.backendFilename,
    );

    if (readyFiles.length === 0) {
      toast({
        title: "No files ready",
        description: "Please wait for files to finish uploading.",
        variant: "destructive",
      });
      return;
    }

    // Grab the user ID from localStorage
    const userString = localStorage.getItem("LoggedInUser");
    const userId = userString ? JSON.parse(userString).id : null;

    if (!userId) {
      toast({
        title: "Error",
        description: "User session not found.",
        variant: "destructive",
      });
      return;
    }

    setIsAnalyzing(true);

    try {
      // 1. Set to waiting and trigger timeout
      setAnalyzeStatus("waiting");
      await new Promise((resolve) => setTimeout(resolve, 10000));

      // 2. Set to pinging
      setAnalyzeStatus("pinging");

      // 3. Execute the AI Analysis call with userId as the first argument
      await Promise.all(
        readyFiles.map((f) => analyzeDocument(userId, f.backendFilename!)),
      );

      // Once all AI calls succeed, redirect to the analyzing/results view
      navigate("/analyzing", {
        state: { files: readyFiles.map((f) => f.backendFilename) },
      });
    } catch (error) {
      toast({
        title: "Analysis Failed",
        description: "Failed to communicate with the AI server.",
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
      setAnalyzeStatus("idle"); // Reset status on finish/error
    }
  };

  const completedCount = files.filter((f) => f.status === "complete").length;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="container mx-auto px-4 py-8 max-w-3xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Upload Documents</h1>
          <p className="text-muted-foreground">
            Upload PDF or DOCX files to analyze for AI-generated content
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Select Files</CardTitle>
            <CardDescription>
              Drag and drop or click to browse. Max 50MB per file.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <motion.div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              animate={{
                scale: isDragging ? 1.02 : 1,
                borderColor: isDragging
                  ? "hsl(var(--primary))"
                  : "hsl(var(--border))",
              }}
              className={`relative border-2 border-dashed rounded-xl p-12 text-center transition-colors ${
                isDragging ? "bg-primary/5" : "hover:bg-muted/50"
              }`}
            >
              <input
                type="file"
                accept=".pdf,.docx"
                multiple
                onChange={handleFileSelect}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                data-testid="input-file"
              />
              <motion.div
                animate={{ y: isDragging ? -5 : 0 }}
                className="flex flex-col items-center gap-4"
              >
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
                  <UploadIcon className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-lg">
                    {isDragging
                      ? "Drop files here"
                      : "Drop files here or click to browse"}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Supports PDF and DOCX files up to 50MB
                  </p>
                </div>
              </motion.div>
            </motion.div>

            <AnimatePresence>
              {files.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-6 space-y-3"
                >
                  {files.map((uploadedFile) => (
                    <motion.div
                      key={uploadedFile.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      className="flex items-center gap-4 p-4 rounded-lg border bg-card"
                    >
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                        <FileText className="h-5 w-5 text-primary" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">
                          {uploadedFile.file.name}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {(uploadedFile.file.size / (1024 * 1024)).toFixed(2)}{" "}
                          MB
                        </p>

                        {uploadedFile.status === "uploading" && (
                          <Progress
                            value={uploadedFile.progress}
                            className="h-1 mt-2"
                          />
                        )}

                        {uploadedFile.status === "error" && (
                          <p className="text-sm text-destructive flex items-center gap-1 mt-1">
                            <AlertCircle className="h-3 w-3" />
                            {uploadedFile.error}
                          </p>
                        )}
                      </div>

                      <div className="shrink-0">
                        {uploadedFile.status === "complete" && (
                          <CheckCircle className="h-5 w-5 text-chart-3" />
                        )}
                        {uploadedFile.status === "uploading" && (
                          <span className="text-sm text-muted-foreground">
                            {Math.round(uploadedFile.progress)}%
                          </span>
                        )}
                      </div>

                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeFile(uploadedFile.id)}
                        disabled={uploadedFile.status === "uploading"}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            {files.length > 0 && (
              <div className="mt-6 flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  {completedCount} of {files.length} files ready
                </p>
                <Button
                  onClick={handleAnalyze}
                  disabled={completedCount === 0 || isAnalyzing}
                >
                  {/* UPDATED: Dynamic text based on your new states */}
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {analyzeStatus === "waiting"
                        ? "Waiting..."
                        : "Pinging AI Server..."}
                    </>
                  ) : (
                    `Analyze ${completedCount > 0 ? `(${completedCount})` : ""}`
                  )}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}





// import { useState, useCallback } from "react";
// import { useNavigate } from "react-router-dom";
// import { Navbar } from "@/components/Navbar";
// import { Button } from "@/components/ui/button";
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
// import { Progress } from "@/components/ui/progress";
// import { Upload as UploadIcon, FileText, X, AlertCircle, CheckCircle, Loader2 } from "lucide-react";
// import { motion, AnimatePresence } from "framer-motion";
// import { useToast } from "@/hooks/use-toast";
// import { analyzeDocument, uploadDocument } from "@/features/user/DocumentService";

// interface UploadedFile {
//   id: string;
//   file: File;
//   progress: number;
//   status: "uploading" | "complete" | "error";
//   error?: string;
//   backendFilename?: string;
// }

// const ALLOWED_TYPES = [
//   "application/pdf",
//   "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
// ];
// const MAX_SIZE = 50 * 1024 * 1024;

// export default function Upload() {
//   const navigate = useNavigate();
//   const { toast } = useToast();
//   const [isDragging, setIsDragging] = useState(false);
//   const [files, setFiles] = useState<UploadedFile[]>([]);
//   const [isAnalyzing, setIsAnalyzing] = useState(false);
//   const [analyzeStatus, setAnalyzeStatus] = useState<"idle" | "waiting" | "pinging">("idle");

//   const validateFile = (file: File): string | null => {
//     if (!ALLOWED_TYPES.includes(file.type)) return "Only PDF and DOCX files are supported";
//     if (file.size > MAX_SIZE) return "File size must be less than 50MB";
//     return null;
//   };

//   const processFiles = useCallback((newFiles: FileList | File[]) => {
//     const fileArray = Array.from(newFiles);
//     const userString = localStorage.getItem("LoggedInUser");

//     if (!userString) {
//       toast({ title: "Error", description: "You must be logged in to upload.", variant: "destructive" });
//       return;
//     }

//     const user = JSON.parse(userString);

//     fileArray.forEach((file) => {
//       const error = validateFile(file);
//       const fileId = Math.random().toString(36).substring(2, 9);

//       const uploadedFile: UploadedFile = {
//         id: fileId,
//         file,
//         progress: 0,
//         status: error ? "error" : "uploading",
//         error: error || undefined,
//       };

//       setFiles((prev) => [...prev, uploadedFile]);

//       if (!error) handleRealUpload(fileId, file, user.id, user.name);
//     });
//   }, [toast]);

//   const handleRealUpload = async (fileId: string, file: File, userId: number, username: string) => {
//     try {
//       const response = await uploadDocument(userId, username, file, (progress) => {
//         setFiles((prev) => prev.map((f) => (f.id === fileId ? { ...f, progress } : f)));
//       });

//       const backendFilename = response.data.filename;

//       setFiles((prev) => prev.map((f) => (
//         f.id === fileId ? { ...f, status: "complete", progress: 100, backendFilename } : f
//       )));
//     } catch (error: any) {
//       setFiles((prev) => prev.map((f) => (
//         f.id === fileId ? { ...f, status: "error", error: error.message || "Upload failed" } : f
//       )));
//     }
//   };

//   const handleAnalyze = async () => {
//     const readyFiles = files.filter((f) => f.status === "complete" && f.backendFilename);

//     if (readyFiles.length === 0) {
//       toast({
//         title: "No files ready",
//         description: "Please wait for files to finish uploading.",
//         variant: "destructive",
//       });
//       return;
//     }

//     const userString = localStorage.getItem("LoggedInUser");
//     const userId = userString ? JSON.parse(userString).id : null;

//     if (!userId) {
//       toast({
//         title: "Error",
//         description: "User session not found.",
//         variant: "destructive",
//       });
//       return;
//     }

//     setIsAnalyzing(true);

//     try {
//       setAnalyzeStatus("waiting");
//       await new Promise((resolve) => setTimeout(resolve, 2000));

//       setAnalyzeStatus("pinging");

//       const results = await Promise.all(
//         readyFiles.map((f) => analyzeDocument(userId, f.backendFilename!))
//       );

//       const firstDocId = results[0]?.data?.id || results[0]?.id;

//       toast({
//         title: "Analysis Complete",
//         description: "Redirecting to your results...",
//       });

//       if (firstDocId) {
//         navigate(`/analysis/${firstDocId}`);
//       } else {
//         navigate("/dashboard");
//       }
//     } catch (error: any) {
//       toast({
//         title: "Analysis Failed",
//         description: error?.response?.data?.message || "Failed to communicate with the AI server.",
//         variant: "destructive",
//       });
//     } finally {
//       setIsAnalyzing(false);
//       setAnalyzeStatus("idle");
//     }
//   };

//   const completedCount = files.filter((f) => f.status === "complete").length;

//   return (
//     <div className="min-h-screen bg-background">
//       <Navbar />
//       <main className="container mx-auto px-4 py-8 max-w-3xl">
//         <div className="mb-8">
//           <h1 className="text-3xl font-bold">Upload Documents</h1>
//           <p className="text-muted-foreground">Upload PDF or DOCX files to analyze for AI-generated content</p>
//         </div>
//         <Card>
//           <CardHeader>
//             <CardTitle>Select Files</CardTitle>
//             <CardDescription>Drag and drop or click to browse. Max 50MB per file.</CardDescription>
//           </CardHeader>
//           <CardContent>
//             <div className="mt-6 flex items-center justify-between">
//               <p className="text-sm text-muted-foreground">{completedCount} of {files.length} files ready</p>
//               <Button onClick={handleAnalyze} disabled={completedCount === 0 || isAnalyzing}>
//                 {isAnalyzing ? (
//                   <>
//                     <Loader2 className="mr-2 h-4 w-4 animate-spin" />
//                     {analyzeStatus === "waiting" ? "Waiting..." : "Pinging AI Server..."}
//                   </>
//                 ) : (
//                   `Analyze ${completedCount > 0 ? `(${completedCount})` : ""}`
//                 )}
//               </Button>
//             </div>
//           </CardContent>
//         </Card>
//       </main>
//     </div>
//   );
// }


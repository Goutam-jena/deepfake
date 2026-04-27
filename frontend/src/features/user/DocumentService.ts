import { toast } from "@/hooks/use-toast";
import axiosInstance from "@/lib/axiosClient";

export const getAllDocumentsByUserId = async (userId) => {
  try {
    const res = await axiosInstance.get(`/document/${userId}`);
    return res.data.data;
  } catch (error) {
    toast({
      title: "Error",
      description: error.response.data.message,
      variant: "destructive",
    });
  }
};
// 1. Upload Service
export const uploadDocument = async (
  userId: string | number,
  username: string,
  file: File,
  onProgress?: (progress: number) => void,
) => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await axiosInstance.post("/document/upload", formData, {
    params: {
      userId: userId,
      username: username,
    },
    headers: {
      "Content-Type": "multipart/form-data",
    },
    onUploadProgress: (progressEvent) => {
      if (progressEvent.total && onProgress) {
        const percentCompleted = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total,
        );
        onProgress(percentCompleted);
      }
    },
  });

  return response.data;
};

export const analyzeDocument = async (
  userId: string | number,
  filename: string,
) => {
  // 1. Remove the file extension (e.g., "report.pdf" -> "report")
  const cleanFilename = filename.replace(/\.[^/.]+$/, "");

  console.log(
    `Waiting 10 seconds before analyzing: ${cleanFilename} for User: ${userId}`,
  );

  // 2. 10-second delay to ensure the file is fully written/synced on the backend
  await new Promise((resolve) => setTimeout(resolve, 10000));

  // 3. Call your Express backend route
  // This resolves to: http://localhost:4000/api/v1/analysis/{userId}/{cleanFilename}
  const response = await axiosInstance.get(
    `/analysis/${userId}/${cleanFilename}`,
  );

  return response.data;
};

export const deleteDocument = async (docId: string | number) => {
  try {
    const res = await axiosInstance.delete(`/document/doc/${docId}`);
    return res.data;
  } catch (error: any) {
    toast({
      title: "Error",
      description:
        error.response?.data?.message || "Failed to delete document.",
      variant: "destructive",
    });
    // Rethrow the error so your UI component knows the deletion failed
    // and doesn't incorrectly remove the file from the screen.
    throw error;
  }
};

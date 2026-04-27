import { toast } from "@/hooks/use-toast";
import axiosInstance from "@/lib/axiosClient";

export const getReportByFilename = async (userId, filename) => {
  try {
    const res = await axiosInstance.get(
      `/analysis/report/${userId}/${filename}`
    );
    return res.data.data;
  } catch (error) {
    toast({
      title: "Error",
      description: error.response.data.message,
      variant: "destructive",
    });
  }
};

export const getAllReportsByUserId = async (userId) => {
  try {
    const res = await axiosInstance.get(`/analysis/report/${userId}`);
    return res.data.data;
  } catch (error) {
    toast({
      title: "Error",
      description: error.response.data.message,
      variant: "destructive",
    });
  }
};

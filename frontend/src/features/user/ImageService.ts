import { toast } from "@/hooks/use-toast";
import axios from "axios";

export const AI_URL = import.meta.env.VITE_AI_URL;
export const ImageUrlsByFilename = async (filename) => {
  try {
    const res = await axios.get(`${AI_URL}/images/?filename=${filename}`);
    return res.data.data;
  } catch (error) {
    toast({
      title: "Error",
      description: error.response.data.message,
      variant: "destructive",
    });
  }
};

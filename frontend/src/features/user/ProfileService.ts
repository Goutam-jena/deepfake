import { toast } from "@/hooks/use-toast";
import axiosInstance from "@/lib/axiosClient";
import { AxiosError } from "axios";

export const getProfileImg = async (userId: string): Promise<Blob | null> => {
  try {
    const res = await axiosInstance.get<Blob>(`/user/profile/${userId}`, {
      responseType: "blob",
    });

    return res.data;
  } catch (err) {
    const error = err as AxiosError<{ message: string }>;

    // toast({
    //   title: "Error",
    //   description:
    //     error.response?.data?.message || "Failed to load profile image",
    //   variant: "destructive",
    // });

    return null;
  }
};

export const uploadProfilePic = async (
  userid: number,
  imgdata: Blob,
): Promise<any> => {
  try {
    // 1. Create a FormData object to hold the image
    const formData = new FormData();

    // 2. Append the blob.
    // IMPORTANT: The key "file" must match exactly what your Express backend expects
    // in its upload middleware (e.g., upload.single('file')). Change it to "image" or "avatar" if needed.
    formData.append("file", imgdata, "profile_pic.jpg");

    // 3. Make the API call dynamically injecting the userid
    // (Assuming your axiosInstance baseURL is already set to 'http://localhost:4000/api/v1')
    const response = await axiosInstance.post(
      `/user/${userid}/profile`,
      formData,
      {
        headers: {
          // Axios usually sets this automatically when passing FormData,
          // but it's good practice to be explicit.
          "Content-Type": "multipart/form-data",
        },
      },
    );

    toast({
      title: "Profile Picture Updated",
      description: "Your new avatar has been saved successfully.",
    });

    return response.data;
  } catch (error: unknown) {
    let errorMessage = "Failed to upload profile picture";

    if (error instanceof AxiosError) {
      errorMessage =
        error.response?.data?.message || error.message || errorMessage;
    }

    toast({
      title: "Upload Error",
      description: errorMessage,
      variant: "destructive",
    });

    throw error;
  }
};

export const updateUser = async (email: string, name: string): Promise<any> => {
  try {
    // 1. Retrieve the current user's ID from localStorage
    const userString = localStorage.getItem("LoggedInUser");

    if (!userString) {
      throw new Error("No active session found. Please log in again.");
    }

    const currentUser = JSON.parse(userString);
    const userId = currentUser.id;

    // 2. Make the API request
    // Note: I am using .put(), but if your backend explicitly requires .post() or .patch(), change it here!
    const response = await axiosInstance.put(`/users/update/${userId}`, {
      email: email,
      name: name,
    });

    // 3. Keep the frontend in sync by updating localStorage with the new email
    const updatedUser = { name: name, email: email, id: currentUser.id };
    localStorage.setItem("LoggedInUser", JSON.stringify(updatedUser));

    toast({
      title: "Profile Updated",
      description: "Your details have been successfully updated.",
    });

    return response.data;
  } catch (error: unknown) {
    let errorMessage = "Failed to update profile details";

    if (error instanceof AxiosError) {
      errorMessage =
        error.response?.data?.message || error.message || errorMessage;
    }

    toast({
      title: "Update Error",
      description: errorMessage,
      variant: "destructive",
    });

    throw error;
  }
};

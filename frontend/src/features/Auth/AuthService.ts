import { toast } from "@/hooks/use-toast";
import { UserData } from "@/pages/Register";
import { AxiosError } from "axios";
import axiosInstance from "../../lib/axiosClient";

// --- INTERFACES ---

export interface User {
  id: number;
  email: string;
  name: string;
  role: string;
}

export interface AuthData {
  token: string;
  user: User;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data: T;
}

// --- SERVICES ---

export const LoginDfUser = async (
  email: string,
  password: string,
): Promise<ApiResponse<AuthData> | void> => {
  try {
    const response = await axiosInstance.post<ApiResponse<AuthData>>(
      "/auth/login",
      {
        email,
        password,
      },
    );

    const token = response.data.data.token;
    const user = response.data.data.user;

    // saving user and token
    localStorage.setItem("token", token);
    localStorage.setItem("LoggedInUser", JSON.stringify(user));

    toast({
      title: "User Logged In",
      description: "You have been logged in successfully",
    });

    return response.data;
  } catch (error: unknown) {
    let errorMessage = "Failed to login";

    if (error instanceof AxiosError) {
      errorMessage =
        error.response?.data?.message || error.message || errorMessage;
    }

    toast({
      title: "Error",
      description: errorMessage,
      variant: "destructive",
    });

    throw error;
  }
};

export const logoutUser = async (): Promise<void> => {
  try {
    await axiosInstance.post("/auth/logout");
    localStorage.removeItem("token");
    localStorage.removeItem("LoggedInUser");
    delete axiosInstance.defaults.headers.common["Authorization"];

    toast({
      title: "Logged out",
      description: "You have been logged out successfully",
    });
  } catch (error: unknown) {
    let errorMessage = "Failed to logout user";

    if (error instanceof AxiosError) {
      errorMessage =
        error.response?.data?.message || error.message || errorMessage;
    }

    toast({
      title: "Error",
      description: errorMessage,
      variant: "destructive",
    });

    throw error;
  }
};

export const checkEmailExists = async (email: string): Promise<boolean> => {
  try {
    const response = await axiosInstance.post<ApiResponse<boolean>>(
      "/auth/checkemail",
      { email },
    );

    // Extracting the boolean value typed perfectly from our generic interface
    return response.data.data;
  } catch (error: unknown) {
    let errorMessage = "Failed to verify email";

    if (error instanceof AxiosError) {
      errorMessage =
        error.response?.data?.message || error.message || errorMessage;
    }

    toast({
      title: "Error",
      description: errorMessage,
      variant: "destructive",
    });

    throw error;
  }
};

export const registerUser = async (
  userdata: UserData,
): Promise<ApiResponse<AuthData> | void> => {
  try {
    // Added 'await' here so it actually waits for the backend
    const res = await axiosInstance.post<ApiResponse<AuthData>>(
      "/auth/signup",
      userdata,
    );

    const token = res.data.data.token;
    const user = res.data.data.user;

    // saving user and token
    localStorage.setItem("token", token);
    localStorage.setItem("LoggedInUser", JSON.stringify(user));

    toast({
      title: "Account Created",
      description: "You have been registered and logged in successfully",
    });

    // Fixed typo: returned 'res.data' instead of 'response.data'
    return res.data;
  } catch (error: unknown) {
    let errorMessage = "Failed to register account";

    if (error instanceof AxiosError) {
      errorMessage =
        error.response?.data?.message || error.message || errorMessage;
    }

    toast({
      title: "Registration Error",
      description: errorMessage,
      variant: "destructive",
    });

    throw error;
  }
};
export const DeleteAcc = async (userId: number) => {
  try {
    if (!userId) {
      throw new Error();
    }
    const res = await axiosInstance.delete(`/auth/delete/${userId}`);
    localStorage.removeItem("token");
    localStorage.removeItem("LoggedInUser");
    return res;
  } catch (error) {
    return error;
  }
};
export const checkEmail = async (email: string) => {
  // Access the base URL from Vite's environment variables
  const baseUrl = import.meta.env.VITE_BASE_URL;

  try {
    const response = await fetch(`${baseUrl}/auth/checkemail`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email: email }),
    });

    // Parse the JSON response
    const data = await response.json();

    // Check if the HTTP status code is not ok (e.g., 404, 500)
    if (!response.ok) {
      // You can throw an error or handle it based on your app's flow
      throw new Error(
        data.message || "Something went wrong while checking the email",
      );
    }

    // Return the successful response payload
    return data;
  } catch (error) {
    console.error("API Error (checkEmail):", error);
    throw error;
  }
};
export const updatePassword = async (userId: number, password: string) => {
  const baseUrl = import.meta.env.VITE_BASE_URL;

  try {
    const response = await fetch(`${baseUrl}/users/pass/${userId}`, {
      method: "PUT", // Using PUT as defined in your backend router
      headers: {
        "Content-Type": "application/json",
      },
      // Passing the string inside an object { password: "..." }
      body: JSON.stringify({ password: password }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Something went wrong while updating the password",
      );
    }

    return data;
  } catch (error) {
    console.error("API Error (updatePassword):", error);
    throw error;
  }
};

export const getAllUsers = async (role: string): Promise<User[]> => {
  try {
    if (!role) {
      throw new Error("Role is required");
    }

    const res = await axiosInstance.get<ApiResponse<User[]>>("/auth/users");

    return res.data.data;
  } catch (error: unknown) {
    let errorMessage = "Failed to fetch users";

    if (error instanceof AxiosError) {
      errorMessage =
        error.response?.data?.message || error.message || errorMessage;
    }

    toast({
      title: "Error",
      description: errorMessage,
      variant: "destructive",
    });

    throw error;
  }
};
export const adminUpdateUser = async (
  targetUserId: number,
  email: string,
  name: string,
) => {
  try {
    // 1. Explicitly grab the token of the currently logged-in user (the Admin)
    const token = localStorage.getItem("token");

    if (!token) {
      throw new Error("No authorization token found");
    }

    // 2. Make the API call, passing the Target ID in the URL,
    // the new data in the body, and forcing the Admin's token in the Headers
    const res = await axiosInstance.put(
      `/admin/users/${targetUserId}`, // <-- Make sure this matches your backend route!
      { email, name },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    return res.data;
  } catch (error: unknown) {
    let errorMessage = "Failed to update user profile";

    if (error instanceof AxiosError) {
      errorMessage =
        error.response?.data?.message || error.message || errorMessage;
    }

    toast({
      title: "Error",
      description: errorMessage,
      variant: "destructive",
    });

    throw error;
  }
};

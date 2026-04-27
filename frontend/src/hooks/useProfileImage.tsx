import { getProfileImg } from "@/features/user/ProfileService";
import { useEffect, useState } from "react";

export function useProfileImage(userId?: string) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (userId == undefined) return;

    let objectUrl: string | null = null;

    const loadImage = async () => {
      setLoading(true);

      const blob = await getProfileImg(userId);
      if (!blob) {
        setLoading(false);
        return;
      }

      objectUrl = URL.createObjectURL(blob);
      setImageUrl(objectUrl);
      setLoading(false);
    };

    loadImage();

    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [userId]);

  return { imageUrl, loading };
}

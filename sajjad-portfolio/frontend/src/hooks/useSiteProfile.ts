import { useEffect, useState } from "react";

import { getProfile } from "../services/profile.service";
import type { Profile } from "../types/profile";

export function useSiteProfile() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadProfile() {
      try {
        const data = await getProfile();

        if (isMounted) {
          setProfile(data);
        }
      } catch (error) {
        console.error("Failed to load site profile:", error);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    void loadProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  return { profile, loading };
}
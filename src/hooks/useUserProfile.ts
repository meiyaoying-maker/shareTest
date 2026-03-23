import { useApi } from "./useApi";
import { getCurrentUser, updateCurrentUser, clearHistory } from "../lib/mock-db";
import { UserData } from "../types/user";
import { useEffect } from "react";

export function useUserProfile() {
  const { 
    data: user, 
    isPending: isLoading, 
    error, 
    execute: fetchUser 
  } = useApi<UserData, []>(getCurrentUser);

  const { 
    execute: updateProfile, 
    isPending: isUpdating 
  } = useApi<UserData, [Partial<UserData>]>(updateCurrentUser);

  const { 
    execute: clearUserHistory, 
    isPending: isClearing 
  } = useApi<UserData, []>(clearHistory);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  return {
    user,
    isLoading,
    isUpdating,
    isClearing,
    error,
    updateProfile,
    clearUserHistory,
    refresh: fetchUser
  };
}

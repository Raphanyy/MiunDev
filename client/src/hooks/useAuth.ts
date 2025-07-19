import { useQuery } from "@tanstack/react-query";

export function useAuth() {
  const { data: user, isLoading } = useQuery({
    queryKey: ["/api/auth/me"],
    retry: false,
    enabled: !!localStorage.getItem('token'),
  });

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
  };
}
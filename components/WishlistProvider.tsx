"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import type { AuthUser } from "@/lib/auth";
import type { Game } from "@/lib/data";
import type { WishlistGame, WishlistStatus } from "@/lib/wishlist";

interface WishlistContextValue {
  user: AuthUser | null;
  authenticated: boolean;
  isLoadingAuth: boolean;
  items: WishlistGame[];
  pendingIds: number[];
  isInWishlist: (gameId: number) => boolean;
  refreshWishlist: () => Promise<void>;
  toggleWishlist: (game: Game) => Promise<void>;
  updateStatus: (gameId: number, status: WishlistStatus) => Promise<boolean>;
  removeFromWishlist: (gameId: number) => Promise<boolean>;
  clearAuthState: () => void;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const router = useRouter();

  const [user, setUser] = useState<AuthUser | null>(null);
  const [items, setItems] = useState<WishlistGame[]>([]);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [pendingIds, setPendingIds] = useState<number[]>([]);

  const refreshWishlist = useCallback(async () => {
    try {
      const response = await fetch("/api/wishlist", {
        method: "GET",
        credentials: "same-origin",
        cache: "no-store",
      });

      if (!response.ok) {
        return;
      }

      const data = (await response.json()) as {
        authenticated: boolean;
        user: AuthUser | null;
        items: WishlistGame[];
      };

      setUser(data.authenticated ? data.user : null);
      setItems(Array.isArray(data.items) ? data.items : []);
    } catch {
      // Falha silenciosa em leitura inicial; ações explícitas tratam erros.
    } finally {
      setIsLoadingAuth(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadSessionAndWishlist() {
      try {
        const response = await fetch("/api/wishlist", {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
          signal: controller.signal,
        });

        if (!response.ok) {
          return;
        }

        const data = (await response.json()) as {
          authenticated: boolean;
          user: AuthUser | null;
          items: WishlistGame[];
        };

        if (!controller.signal.aborted) {
          setUser(data.authenticated ? data.user : null);
          setItems(Array.isArray(data.items) ? data.items : []);
        }
      } catch {
        // Falha silenciosa em leitura inicial ou abort; ações explícitas tratam erros.
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingAuth(false);
        }
      }
    }

    void loadSessionAndWishlist();

    return () => controller.abort();
  }, []);

  const clearAuthState = useCallback(() => {
    setUser(null);
    setItems([]);
  }, []);

  const isInWishlist = useCallback(
    (gameId: number) => items.some((item) => item.gameId === gameId),
    [items]
  );

  const redirectToLogin = useCallback(() => {
    const nextTarget =
      typeof window !== "undefined"
        ? `${window.location.pathname}${window.location.search}`
        : "/";
    router.push(`/login?next=${encodeURIComponent(nextTarget)}`);
  }, [router]);

  const toggleWishlist = useCallback(
    async (game: Game) => {
      if (!user) {
        redirectToLogin();
        return;
      }

      if (pendingIds.includes(game.id)) {
        return;
      }

      setPendingIds((prev) => [...prev, game.id]);
      const alreadySaved = items.some((item) => item.gameId === game.id);

      try {
        const response = await fetch(
          alreadySaved
            ? `/api/wishlist?gameId=${encodeURIComponent(String(game.id))}`
            : "/api/wishlist",
          {
            method: alreadySaved ? "DELETE" : "POST",
            credentials: "same-origin",
            headers: alreadySaved
              ? undefined
              : { "Content-Type": "application/json" },
            body: alreadySaved ? undefined : JSON.stringify(game),
          }
        );

        if (response.status === 401) {
          clearAuthState();
          redirectToLogin();
          return;
        }

        if (response.ok) {
          const data = (await response.json()) as { items?: WishlistGame[] };
          if (Array.isArray(data.items)) {
            setItems(data.items);
          }
        }
      } finally {
        setPendingIds((prev) => prev.filter((id) => id !== game.id));
      }
    },
    [user, pendingIds, items, clearAuthState, redirectToLogin]
  );

  const updateStatus = useCallback(
    async (gameId: number, status: WishlistStatus): Promise<boolean> => {
      if (!user) {
        redirectToLogin();
        return false;
      }

      setPendingIds((prev) => [...prev, gameId]);
      try {
        const response = await fetch("/api/wishlist", {
          method: "PATCH",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ gameId, status }),
        });

        if (response.status === 401) {
          clearAuthState();
          redirectToLogin();
          return false;
        }

        if (!response.ok) {
          return false;
        }

        const data = (await response.json()) as { items?: WishlistGame[] };
        if (Array.isArray(data.items)) {
          setItems(data.items);
        }
        return true;
      } catch {
        return false;
      } finally {
        setPendingIds((prev) => prev.filter((id) => id !== gameId));
      }
    },
    [user, clearAuthState, redirectToLogin]
  );

  const removeFromWishlist = useCallback(
    async (gameId: number): Promise<boolean> => {
      if (!user) {
        redirectToLogin();
        return false;
      }

      setPendingIds((prev) => [...prev, gameId]);
      try {
        const response = await fetch(
          `/api/wishlist?gameId=${encodeURIComponent(String(gameId))}`,
          {
            method: "DELETE",
            credentials: "same-origin",
          }
        );

        if (response.status === 401) {
          clearAuthState();
          redirectToLogin();
          return false;
        }

        if (!response.ok) {
          return false;
        }

        const data = (await response.json()) as { items?: WishlistGame[] };
        if (Array.isArray(data.items)) {
          setItems(data.items);
        }
        return true;
      } catch {
        return false;
      } finally {
        setPendingIds((prev) => prev.filter((id) => id !== gameId));
      }
    },
    [user, clearAuthState, redirectToLogin]
  );

  return (
    <WishlistContext.Provider
      value={{
        user,
        authenticated: Boolean(user),
        isLoadingAuth,
        items,
        pendingIds,
        isInWishlist,
        refreshWishlist,
        toggleWishlist,
        updateStatus,
        removeFromWishlist,
        clearAuthState,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist(): WishlistContextValue {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error("useWishlist deve ser usado dentro de WishlistProvider.");
  }
  return ctx;
}

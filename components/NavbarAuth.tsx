"use client";

import Link from "next/link";
import { UserMenu } from "./UserMenu";
import { useWishlist } from "./WishlistProvider";

export function NavbarAuth() {
  const { user, isLoadingAuth } = useWishlist();

  if (isLoadingAuth) {
    return <div className="nav-auth-skeleton" aria-hidden="true" />;
  }

  if (!user) {
    return (
      <div className="nav-auth-group">
        <Link href="/login" className="btn btn-outline active:scale-[0.98]">
          Entrar
        </Link>
        <Link href="/cadastro" className="btn btn-primary active:scale-[0.98]">
          Criar conta
        </Link>
      </div>
    );
  }

  return <UserMenu user={user} />;
}

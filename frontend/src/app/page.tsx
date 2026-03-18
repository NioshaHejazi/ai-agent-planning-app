"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "../lib/auth-context";

export default function HomePage() {
  const router = useRouter();
  const { accessToken } = useAuth();

  if (accessToken) {
    router.push("/dashboard");
  } else {
    router.push("/auth/login");
  }

  return null;
}


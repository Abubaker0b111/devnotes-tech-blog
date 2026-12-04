import { handlers } from "@/lib/auth";

// Auth.js handles /api/auth/* (sign in, sign out, session, CSRF token, OAuth callbacks).
export const { GET, POST } = handlers;

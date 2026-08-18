import { create } from "zustand";
import { authApi } from "../api/authApi";
import { setAuthTokenGetter } from "../api/apiClient";
import type {
  AuthStatus,
  LoginRequest,
  RegisterRequest,
  RegisterRescueRequest,
  RescueLoginRequest,
  User,
} from "../types";

interface AuthStore {
  user: User | null;
  token: string | null;
  status: AuthStatus;
  error: string | null;

  login: (payload: LoginRequest) => Promise<boolean>;
  loginCitizen: (payload: LoginRequest) => Promise<boolean>;
  loginRescue: (payload: RescueLoginRequest) => Promise<boolean>;
  register: (payload: RegisterRequest) => Promise<boolean>;
  registerRescue: (payload: RegisterRescueRequest) => Promise<boolean>;
  logout: () => Promise<void>;
  restoreSession: () => Promise<void>;
}

const TOKEN_STORAGE_KEY = "resqnet.token";

function storeSuccess(
  set: (partial: Partial<AuthStore>) => void,
  data: { user: User; token: string },
) {
  localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
  set({
    user: data.user,
    token: data.token,
    status: "authenticated",
    error: null,
  });
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  token: null,
  status: "idle",
  error: null,

  async login(payload) {
    set({ status: "checking", error: null });
    const response = await authApi.login(payload);
    if (response.success && response.data) {
      storeSuccess(set, response.data);
      return true;
    }
    set({
      status: "unauthenticated",
      error: response.error?.message ?? "Login failed. Please try again.",
    });
    return false;
  },

  async loginCitizen(payload) {
    set({ status: "checking", error: null });
    const response = await authApi.loginCitizen(payload);
    if (response.success && response.data) {
      storeSuccess(set, response.data);
      return true;
    }
    set({
      status: "unauthenticated",
      error: response.error?.message ?? "Citizen login failed. Please try again.",
    });
    return false;
  },

  async loginRescue(payload) {
    set({ status: "checking", error: null });
    const response = await authApi.loginRescue(payload);
    if (response.success && response.data) {
      storeSuccess(set, response.data);
      return true;
    }
    set({
      status: "unauthenticated",
      error: response.error?.message ?? "Rescue Team login failed. Please try again.",
    });
    return false;
  },

  async register(payload) {
    set({ status: "checking", error: null });
    const response = await authApi.register(payload);
    if (response.success && response.data) {
      storeSuccess(set, response.data);
      return true;
    }
    set({
      status: "unauthenticated",
      error: response.error?.message ?? "Registration failed. Please try again.",
    });
    return false;
  },

  async registerRescue(payload) {
    set({ status: "checking", error: null });
    const response = await authApi.registerRescue(payload);
    if (response.success && response.data) {
      storeSuccess(set, response.data);
      return true;
    }
    set({
      status: "unauthenticated",
      error: response.error?.message ?? "Registration failed. Please try again.",
    });
    return false;
  },

  async logout() {
    try {
      await authApi.logout();
    } finally {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      set({ user: null, token: null, status: "unauthenticated", error: null });
    }
  },

  async restoreSession() {
    const storedToken = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!storedToken) {
      set({ status: "unauthenticated" });
      return;
    }

    set({ status: "checking", token: storedToken });
    const response = await authApi.restoreSession();
    if (response.success && response.data) {
      set({ user: response.data, token: storedToken, status: "authenticated", error: null });
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      set({ user: null, token: null, status: "unauthenticated", error: null });
    }
  },
}));

setAuthTokenGetter(() => useAuthStore.getState().token);

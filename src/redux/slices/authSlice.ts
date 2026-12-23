import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { authApiService, userApiService } from "../../services/api.services";
import { IUser } from "../../types";

interface AuthState {
  user: IUser | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
  pendingVerificationEmail: string | null;
  devCodeHint: string | null;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: !!localStorage.getItem("bookEmpire_accessToken"),
  loading: false,
  error: null,
  pendingVerificationEmail: null,
  devCodeHint: null,
};

export const registerThunk = createAsyncThunk(
  "auth/register",
  async (
    dto: {
      name: string;
      email: string;
      password: string;
      city: string;
      age?: number;
      phone?: string;
    },
    { rejectWithValue }
  ) => {
    try {
      return await authApiService.register(dto);
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || "Помилка реєстрації");
    }
  }
);

export const verifyEmailThunk = createAsyncThunk(
  "auth/verifyEmail",
  async (dto: { email: string; code: string }, { rejectWithValue }) => {
    try {
      const res = await authApiService.verifyEmail(dto);
      localStorage.setItem("bookEmpire_accessToken", res.tokens.accessToken);
      localStorage.setItem("bookEmpire_refreshToken", res.tokens.refreshToken);
      return res.user;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || "Невірний 4-значний код");
    }
  }
);

export const loginThunk = createAsyncThunk(
  "auth/login",
  async (dto: { email: string; password: string }, { rejectWithValue }) => {
    try {
      const res = await authApiService.login(dto);
      localStorage.setItem("bookEmpire_accessToken", res.tokens.accessToken);
      localStorage.setItem("bookEmpire_refreshToken", res.tokens.refreshToken);
      return res.user;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || "Невірний логін або пароль");
    }
  }
);

export const fetchMeThunk = createAsyncThunk(
  "auth/fetchMe",
  async (_, { rejectWithValue }) => {
    try {
      return await userApiService.getMe();
    } catch (err: any) {
      localStorage.removeItem("bookEmpire_accessToken");
      localStorage.removeItem("bookEmpire_refreshToken");
      return rejectWithValue(err.response?.data?.message || "Сесія завершена");
    }
  }
);

export const toggleFavoriteThunk = createAsyncThunk(
  "auth/toggleFavorite",
  async (bookId: string, { rejectWithValue }) => {
    try {
      return await userApiService.toggleFavorite(bookId);
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || "Помилка оновлення обраного");
    }
  }
);

export const logoutThunk = createAsyncThunk("auth/logout", async () => {
  try {
    await authApiService.logout();
  } catch (e) {
    // ignore
  } finally {
    localStorage.removeItem("bookEmpire_accessToken");
    localStorage.removeItem("bookEmpire_refreshToken");
  }
});

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
    setPendingEmail(state, action: PayloadAction<string | null>) {
      state.pendingVerificationEmail = action.payload;
    },
    updateUserState(state, action: PayloadAction<IUser>) {
      state.user = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(registerThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.pendingVerificationEmail = action.payload.email;
        state.devCodeHint = action.payload.devVerificationCode || null;
      })
      .addCase(registerThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(verifyEmailThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(verifyEmailThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
        state.pendingVerificationEmail = null;
        state.devCodeHint = null;
      })
      .addCase(verifyEmailThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(loginThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(loginThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchMeThunk.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(fetchMeThunk.rejected, (state) => {
        state.user = null;
        state.isAuthenticated = false;
      })
      .addCase(toggleFavoriteThunk.fulfilled, (state, action) => {
        state.user = action.payload;
      })
      .addCase(logoutThunk.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
      });
  },
});

export const { clearAuthError, setPendingEmail, updateUserState } = authSlice.actions;
export const authReducer = authSlice.reducer;

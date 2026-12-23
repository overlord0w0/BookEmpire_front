import {
  BookStatus,
  IAdminStats,
  IBook,
  IBookFilterParams,
  IChat,
  IExternalBookSuggestion,
  IMessage,
  IPaginatedBooksResponse,
  IReview,
  ITokenPair,
  IUser,
} from "../types";
import { axiosInstance } from "./axios.instance";

export const authApiService = {
  register: async (dto: {
    name: string;
    email: string;
    password: string;
    city: string;
    age?: number;
    phone?: string;
  }) => {
    const { data } = await axiosInstance.post<{
      message: string;
      email: string;
    }>("/auth/register", dto);
    return data;
  },

  verifyEmail: async (dto: { email: string; code: string }) => {
    const { data } = await axiosInstance.post<{ user: IUser; tokens: ITokenPair }>(
      "/auth/verify-email",
      dto
    );
    return data;
  },

  resendCode: async (email: string) => {
    const { data } = await axiosInstance.post<{
      message: string;
    }>("/auth/resend-code", { email });
    return data;
  },

  login: async (dto: { email: string; password: string }) => {
    const { data } = await axiosInstance.post<{ user: IUser; tokens: ITokenPair }>(
      "/auth/login",
      dto
    );
    return data;
  },

  logout: async () => {
    await axiosInstance.post("/auth/logout");
  },
};

export const userApiService = {
  getMe: async () => {
    const { data } = await axiosInstance.get<IUser>("/users/me");
    return data;
  },

  getPublicProfile: async (userId: string) => {
    const { data } = await axiosInstance.get<{
      user: IUser;
      books: IBook[];
      reviews: IReview[];
    }>(`/users/${userId}/profile`);
    return data;
  },

  updateProfile: async (dto: Partial<IUser>) => {
    const { data } = await axiosInstance.patch<IUser>("/users/me", dto);
    return data;
  },

  toggleFavorite: async (bookId: string) => {
    const { data } = await axiosInstance.post<IUser>(`/users/favorites/${bookId}`);
    return data;
  },
};

export const bookApiService = {
  getConstants: async () => {
    const { data } = await axiosInstance.get<{
      genres: string[];
      conditions: string[];
      listingTypes: string[];
    }>("/books/constants");
    return data;
  },

  getAll: async (params: IBookFilterParams) => {
    const cleanParams: Record<string, any> = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== "" && value !== undefined && value !== null) {
        cleanParams[key] = value;
      }
    });
    const { data } = await axiosInstance.get<IPaginatedBooksResponse>("/books", {
      params: cleanParams,
    });
    return data;
  },

  getById: async (id: string) => {
    const { data } = await axiosInstance.get<IBook>(`/books/${id}`);
    return data;
  },

  // Живий пошук 5 книг ("Можливо ви шукаєте це...")
  getSuggestions: async (query: string) => {
    const { data } = await axiosInstance.get<{
      localBooks: IBook[];
      externalBooks: IExternalBookSuggestion[];
    }>("/books/suggestions", { params: { q: query } });
    return data;
  },

  // Пошук 5 книг у зовнішніх каталогах (Apple Books + Open Library) за назвою або автором
  searchExternalBooks: async (
    query: string,
    mode: "all" | "title" | "author" = "all"
  ) => {
    const { data } = await axiosInstance.get<IExternalBookSuggestion[]>(
      "/books/external-search",
      { params: { q: query, mode } }
    );
    return data;
  },

  create: async (dto: Partial<IBook>) => {
    const { data } = await axiosInstance.post<IBook>("/books", dto);
    return data;
  },

  update: async (id: string, dto: Partial<IBook>) => {
    const { data } = await axiosInstance.patch<IBook>(`/books/${id}`, dto);
    return data;
  },

  delete: async (id: string) => {
    await axiosInstance.delete(`/books/${id}`);
  },
};

export const reviewApiService = {
  getByUser: async (userId: string) => {
    const { data } = await axiosInstance.get<IReview[]>(`/reviews/user/${userId}`);
    return data;
  },

  create: async (dto: {
    targetUserId: string;
    rating: number;
    comment: string;
    bookId?: string;
  }) => {
    const { data } = await axiosInstance.post<IReview>("/reviews", dto);
    return data;
  },
};

export const chatApiService = {
  getMyChats: async () => {
    const { data } = await axiosInstance.get<IChat[]>("/chats");
    return data;
  },

  startOrGetChat: async (recipientId: string, bookId?: string) => {
    const { data } = await axiosInstance.post<IChat>("/chats", {
      recipientId,
      bookId,
    });
    return data;
  },

  getMessages: async (chatId: string) => {
    const { data } = await axiosInstance.get<IMessage[]>(`/chats/${chatId}/messages`);
    return data;
  },

  sendMessage: async (chatId: string, text: string, offeredBook?: string) => {
    const { data } = await axiosInstance.post<IMessage>(`/chats/${chatId}/messages`, {
      text,
      offeredBook,
    });
    return data;
  },
};

export const adminApiService = {
  getStats: async () => {
    const { data } = await axiosInstance.get<IAdminStats>("/admin/stats");
    return data;
  },

  getUsers: async (search?: string) => {
    const { data } = await axiosInstance.get<IUser[]>("/admin/users", {
      params: search ? { search } : undefined,
    });
    return data;
  },

  updateUser: async (
    id: string,
    dto: { role?: "user" | "admin"; isVerified?: boolean }
  ) => {
    const { data } = await axiosInstance.patch<IUser>(`/admin/users/${id}`, dto);
    return data;
  },

  deleteUser: async (id: string) => {
    await axiosInstance.delete(`/admin/users/${id}`);
  },

  getBooks: async (search?: string) => {
    const { data } = await axiosInstance.get<IBook[]>("/admin/books", {
      params: search ? { search } : undefined,
    });
    return data;
  },

  updateBookStatus: async (id: string, status: BookStatus) => {
    const { data } = await axiosInstance.patch<IBook>(
      `/admin/books/${id}/status`,
      { status }
    );
    return data;
  },

  deleteBook: async (id: string) => {
    await axiosInstance.delete(`/admin/books/${id}`);
  },

  getReviews: async () => {
    const { data } = await axiosInstance.get<IReview[]>("/admin/reviews");
    return data;
  },

  deleteReview: async (id: string) => {
    await axiosInstance.delete(`/admin/reviews/${id}`);
  },
};

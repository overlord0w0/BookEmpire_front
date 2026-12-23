export interface IUser {
  _id: string;
  name: string;
  email: string;
  city: string;
  age?: number;
  phone?: string;
  avatar?: string;
  bio?: string;
  role: "user" | "admin";
  isVerified: boolean;
  rating: number;
  reviewsCount: number;
  favoriteBooks: (string | IBook)[];
  createdAt?: string;
}

export interface ITokenPair {
  accessToken: string;
  refreshToken: string;
}

export type ListingType = "sale" | "exchange" | "both";
export type BookStatus = "active" | "reserved" | "completed";

export interface IBook {
  _id: string;
  title: string;
  author: string;
  description: string;
  genre: string;
  condition: string;
  listingType: ListingType;
  price: number;
  exchangePreferences?: string;
  city: string;
  coverImage: string;
  isbn?: string;
  pageCount?: number;
  publishedYear?: string;
  language: string;
  format?: string;
  status: BookStatus;
  viewsCount: number;
  owner: IUser;
  createdAt?: string;
}

export interface IExternalBookSuggestion {
  googleBookId: string;
  title: string;
  author: string;
  description: string;
  coverImage: string;
  publishedYear: string;
  pageCount?: number;
  isbn?: string;
  categories?: string[];
  suggestedGenre?: string;
}

export interface IBookFilterParams {
  search?: string;
  genre?: string;
  city?: string;
  author?: string;
  condition?: string;
  listingType?: string;
  language?: string;
  format?: string;
  minPrice?: number | string;
  maxPrice?: number | string;
  sortBy?: "newest" | "price_asc" | "price_desc" | "popular";
  page?: number;
  limit?: number;
}

export interface IPaginatedBooksResponse {
  data: IBook[];
  total: number;
  page: number;
  totalPages: number;
}

export interface IReview {
  _id: string;
  author: IUser;
  targetUser: string | IUser;
  book?: { _id: string; title: string; coverImage: string };
  rating: number;
  comment: string;
  createdAt: string;
}

export interface IChat {
  _id: string;
  participants: IUser[];
  book?: {
    _id: string;
    title: string;
    author: string;
    coverImage: string;
    price: number;
    listingType: ListingType;
  };
  lastMessage?: string;
  lastMessageAt?: string;
}

export interface IMessage {
  _id: string;
  chatId: string;
  sender: {
    _id: string;
    name: string;
    avatar?: string;
  };
  text: string;
  offeredBook?: {
    _id: string;
    title: string;
    author: string;
    coverImage: string;
    price: number;
    condition: string;
  };
  isRead: boolean;
  createdAt: string;
}

export interface IAdminStats {
  totalUsers: number;
  verifiedUsers: number;
  totalBooks: number;
  activeBooks: number;
  totalReviews: number;
  totalChats: number;
  booksByCity: Array<{ _id: string; count: number }>;
  booksByGenre: Array<{ _id: string; count: number }>;
}

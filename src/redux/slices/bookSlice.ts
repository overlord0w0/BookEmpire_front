import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { bookApiService } from "../../services/api.services";
import { IBook, IBookFilterParams } from "../../types";

interface BookState {
  books: IBook[];
  selectedBook: IBook | null;
  total: number;
  page: number;
  totalPages: number;
  loading: boolean;
  error: string | null;
  filters: IBookFilterParams;
  genres: string[];
  conditions: string[];
}

const initialState: BookState = {
  books: [],
  selectedBook: null,
  total: 0,
  page: 1,
  totalPages: 1,
  loading: false,
  error: null,
  filters: {
    search: "",
    genre: "",
    city: "",
    author: "",
    condition: "",
    listingType: "",
    language: "",
    format: "",
    minPrice: "",
    maxPrice: "",
    sortBy: "newest",
    page: 1,
    limit: 12,
  },
  genres: [
    "Художня література",
    "Фентезі та фантастика",
    "Детектив та трилер",
    "Романтика",
    "Психологія та саморозвиток",
    "Бізнес та економіка",
    "Наука та IT",
    "Історія та біографії",
    "Дитяча література",
    "Комікси та манга",
    "Інше",
  ],
  conditions: ["Нова", "Як нова", "Хороший стан", "Задовільний (є потертості)"],
};

export const fetchBooksThunk = createAsyncThunk(
  "books/fetchAll",
  async (params: IBookFilterParams, { rejectWithValue }) => {
    try {
      return await bookApiService.getAll(params);
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || "Помилка завантаження книг");
    }
  }
);

export const fetchBookByIdThunk = createAsyncThunk(
  "books/fetchById",
  async (id: string, { rejectWithValue }) => {
    try {
      return await bookApiService.getById(id);
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || "Книгу не знайдено");
    }
  }
);

export const createBookThunk = createAsyncThunk(
  "books/create",
  async (dto: Partial<IBook>, { rejectWithValue }) => {
    try {
      return await bookApiService.create(dto);
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || "Не вдалося створити оголошення");
    }
  }
);

export const deleteBookThunk = createAsyncThunk(
  "books/delete",
  async (id: string, { rejectWithValue }) => {
    try {
      await bookApiService.delete(id);
      return id;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || "Помилка видалення");
    }
  }
);

const bookSlice = createSlice({
  name: "books",
  initialState,
  reducers: {
    setBookFilters(state, action: PayloadAction<Partial<IBookFilterParams>>) {
      state.filters = { ...state.filters, ...action.payload };
    },
    resetBookFilters(state) {
      state.filters = initialState.filters;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBooksThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBooksThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.books = action.payload.data;
        state.total = action.payload.total;
        state.page = action.payload.page;
        state.totalPages = action.payload.totalPages;
      })
      .addCase(fetchBooksThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchBookByIdThunk.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchBookByIdThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedBook = action.payload;
      })
      .addCase(createBookThunk.fulfilled, (state, action) => {
        state.books.unshift(action.payload);
        state.total += 1;
      })
      .addCase(deleteBookThunk.fulfilled, (state, action) => {
        state.books = state.books.filter((b) => b._id !== action.payload);
        state.total = Math.max(0, state.total - 1);
      });
  },
});

export const { setBookFilters, resetBookFilters } = bookSlice.actions;
export const bookReducer = bookSlice.reducer;

import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { chatApiService } from "../../services/api.services";
import { IChat, IMessage } from "../../types";

interface ChatState {
  chats: IChat[];
  activeChat: IChat | null;
  messages: IMessage[];
  loading: boolean;
}

const initialState: ChatState = {
  chats: [],
  activeChat: null,
  messages: [],
  loading: false,
};

export const fetchMyChatsThunk = createAsyncThunk("chats/fetchAll", async () => {
  return await chatApiService.getMyChats();
});

export const startOrGetChatThunk = createAsyncThunk(
  "chats/startOrGet",
  async ({ recipientId, bookId }: { recipientId: string; bookId?: string }) => {
    return await chatApiService.startOrGetChat(recipientId, bookId);
  }
);

export const fetchChatMessagesThunk = createAsyncThunk(
  "chats/fetchMessages",
  async (chatId: string) => {
    return await chatApiService.getMessages(chatId);
  }
);

export const sendMessageHttpThunk = createAsyncThunk(
  "chats/sendMessageHttp",
  async ({
    chatId,
    text,
    offeredBook,
  }: {
    chatId: string;
    text: string;
    offeredBook?: string;
  }) => {
    return await chatApiService.sendMessage(chatId, text, offeredBook);
  }
);

const chatSlice = createSlice({
  name: "chats",
  initialState,
  reducers: {
    setActiveChat(state, action: PayloadAction<IChat | null>) {
      state.activeChat = action.payload;
    },
    appendRealtimeMessage(state, action: PayloadAction<IMessage>) {
      const exists = state.messages.some((m) => m._id === action.payload._id);
      if (!exists) {
        state.messages.push(action.payload);
      }
      const chatIndex = state.chats.findIndex((c) => c._id === action.payload.chatId);
      if (chatIndex !== -1) {
        state.chats[chatIndex].lastMessage = action.payload.text;
        state.chats[chatIndex].lastMessageAt = action.payload.createdAt;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyChatsThunk.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchMyChatsThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.chats = action.payload;
      })
      .addCase(startOrGetChatThunk.fulfilled, (state, action) => {
        state.activeChat = action.payload;
        const exists = state.chats.some((c) => c._id === action.payload._id);
        if (!exists) {
          state.chats.unshift(action.payload);
        }
      })
      .addCase(fetchChatMessagesThunk.fulfilled, (state, action) => {
        state.messages = action.payload;
      })
      .addCase(sendMessageHttpThunk.fulfilled, (state, action) => {
        const exists = state.messages.some((m) => m._id === action.payload._id);
        if (!exists) {
          state.messages.push(action.payload);
        }
      });
  },
});

export const { setActiveChat, appendRealtimeMessage } = chatSlice.actions;
export const chatReducer = chatSlice.reducer;

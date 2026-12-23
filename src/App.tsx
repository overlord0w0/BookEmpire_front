import React, { useEffect } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Footer } from "./components/Footer";
import { Navbar } from "./components/Navbar";
import { ThemeProvider } from "./context/ThemeContext";
import { LanguageProvider } from "./i18n/LanguageContext";
import { AdminPage } from "./pages/AdminPage";
import { AuthPage } from "./pages/AuthPage";
import { BookDetailsPage } from "./pages/BookDetailsPage";
import { CatalogPage } from "./pages/CatalogPage";
import { ChatPage } from "./pages/ChatPage";
import { HomePage } from "./pages/HomePage";
import { ProfilePage } from "./pages/ProfilePage";
import { PublishBookPage } from "./pages/PublishBookPage";
import { fetchMeThunk } from "./redux/slices/authSlice";
import { useAppDispatch, useAppSelector } from "./redux/store";

export const App: React.FC = () => {
  const dispatch = useAppDispatch();
  const { isAuthenticated } = useAppSelector((state) => state.auth);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchMeThunk());
    }
  }, [dispatch, isAuthenticated]);

  return (
    <ThemeProvider>
      <LanguageProvider>
        <BrowserRouter>
          <div className="app-wrapper">
            <Navbar />

            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/catalog" element={<CatalogPage />} />
              <Route path="/books/:id" element={<BookDetailsPage />} />
              <Route path="/publish" element={<PublishBookPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/users/:id" element={<ProfilePage />} />
              <Route path="/chat" element={<ChatPage />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/admin" element={<AdminPage />} />
            </Routes>

            <Footer />
          </div>
        </BrowserRouter>
      </LanguageProvider>
    </ThemeProvider>
  );
};

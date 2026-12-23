import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Edit,
  Heart,
  Lightbulb,
  Search,
  Settings,
  Smartphone,
} from "lucide-react";
import { BookCard } from "../components/BookCard";
import { useTranslation } from "../i18n/LanguageContext";
import { fetchBooksThunk, setBookFilters } from "../redux/slices/bookSlice";
import { useAppDispatch, useAppSelector } from "../redux/store";
import { bookApiService } from "../services/api.services";
import { IBook, IExternalBookSuggestion } from "../types";

export const HomePage: React.FC = () => {
  const { t, translateGenre, translateCity } = useTranslation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { books, genres } = useAppSelector((state) => state.books);

  const [categoriesOpen, setCategoriesOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState<{
    localBooks: IBook[];
    externalBooks: IExternalBookSuggestion[];
  } | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    dispatch(fetchBooksThunk({ limit: 6, sortBy: "newest" }));
  }, [dispatch]);

  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSuggestions(null);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await bookApiService.getSuggestions(searchQuery);
        setSuggestions(res);
        setShowDropdown(true);
      } catch (e) {
        // ignore
      }
    }, 320);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowDropdown(false);
    dispatch(setBookFilters({ search: searchQuery, page: 1 }));
    navigate("/catalog");
  };

  const handleCategorySelect = (genre: string) => {
    dispatch(setBookFilters({ genre, page: 1 }));
    navigate("/catalog");
  };

  return (
    <div>
      <section className="hero-banner">
        <h1 className="hero-title">{t.home.heroTitle}</h1>

        <div className="hero-search-wrapper">
          <form className="hero-search-box" onSubmit={handleSearchSubmit}>
            <input
              type="text"
              placeholder={t.home.searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => suggestions && setShowDropdown(true)}
              onBlur={() => setTimeout(() => setShowDropdown(false), 220)}
            />
            <button
              type="submit"
              style={{ background: "none", border: "none", display: "flex" }}
            >
              <Search size={18} color="#4a453e" />
            </button>
          </form>

          {showDropdown &&
            suggestions &&
            (suggestions.localBooks.length > 0 ||
              suggestions.externalBooks.length > 0) && (
              <div className="search-suggestions-dropdown">
                {suggestions.localBooks.length > 0 && (
                  <>
                    <div className="suggestion-section-title">
                      📚 {t.home.suggestionsLocal}
                    </div>
                    {suggestions.localBooks.map((b) => (
                      <div
                        key={b._id}
                        className="suggestion-item"
                        onMouseDown={() => {
                          setShowDropdown(false);
                          navigate(`/books/${b._id}`);
                        }}
                      >
                        <img
                          src={
                            b.coverImage ||
                            "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=200"
                          }
                          alt={b.title}
                          className="suggestion-thumb"
                        />
                        <div className="suggestion-meta">
                          <h5>{b.title}</h5>
                          <p>
                            {b.author} • {translateCity(b.city)} •{" "}
                            {b.listingType === "exchange"
                              ? t.common.exchange
                              : `${b.price} ${t.common.currency}`}
                          </p>
                        </div>
                      </div>
                    ))}
                  </>
                )}

                {suggestions.externalBooks.length > 0 && (
                  <>
                    <div className="suggestion-section-title">
                      🌐 {t.home.suggestionsExternal}
                    </div>
                    {suggestions.externalBooks.map((ext) => (
                      <div
                        key={ext.googleBookId}
                        className="suggestion-item"
                        onMouseDown={() => {
                          setShowDropdown(false);
                          dispatch(setBookFilters({ search: ext.title, page: 1 }));
                          navigate("/catalog");
                        }}
                      >
                        <img
                          src={
                            ext.coverImage ||
                            "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=200"
                          }
                          alt={ext.title}
                          className="suggestion-thumb"
                        />
                        <div className="suggestion-meta">
                          <h5>{ext.title}</h5>
                          <p>{ext.author}</p>
                        </div>
                      </div>
                    ))}
                  </>
                )}
              </div>
            )}
        </div>
      </section>

      <div className="main-container">
        <div className="two-col-layout">
          <aside className="left-sidebar">
            <div className="categories-card">
              <div
                className="categories-card-header"
                onClick={() => setCategoriesOpen(!categoriesOpen)}
              >
                <span>{t.home.categories}</span>
                {categoriesOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
              </div>

              {categoriesOpen && (
                <div className="categories-grid-2col">
                  <button
                    className="category-link-btn"
                    onClick={() => handleCategorySelect("")}
                  >
                    {t.home.allBooks}
                  </button>
                  {genres.map((g) => (
                    <button
                      key={g}
                      className="category-link-btn"
                      onClick={() => handleCategorySelect(g)}
                    >
                      {translateGenre(g)}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="sidebar-cta-box">
              <button className="btn-gold" onClick={() => navigate("/publish")}>
                {t.home.publishBook}
              </button>
              <button className="btn-gold" onClick={() => navigate("/catalog")}>
                {t.home.submitRequest}
              </button>
              <p>{t.home.cantFindText}</p>
            </div>
          </aside>

          <div>
            <section className="home-idea-section">
              <h2>{t.home.ideaTitle}</h2>
              <p>
                <strong>BookEmpire</strong> {t.home.ideaP1}
              </p>
              <p>{t.home.ideaP2}</p>
            </section>

            <section className="how-it-works-grid">
              <div className="how-step-card">
                <Settings size={54} strokeWidth={1.4} />
                <h4>{t.home.step1Title}</h4>
                <p>{t.home.step1Text}</p>
              </div>

              <div className="how-step-card">
                <Lightbulb size={54} strokeWidth={1.4} />
                <h4>{t.home.step2Title}</h4>
                <ul>
                  <li>
                    <strong>{t.home.step2Li1Bold}</strong> — {t.home.step2Li1Text}
                  </li>
                  <li>
                    <strong>{t.home.step2Li2Bold}</strong> — {t.home.step2Li2Text}
                  </li>
                  <li>
                    <strong>{t.home.step2Li3Bold}</strong> — {t.home.step2Li3Text}
                  </li>
                </ul>
              </div>

              <div className="how-step-card">
                <BookOpen size={54} strokeWidth={1.4} />
                <h4>{t.home.step3Title}</h4>
                <p>{t.home.step3Text}</p>
              </div>
            </section>

            <section style={{ margin: "36px 0" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 16,
                }}
              >
                <h3 style={{ fontSize: 19, fontWeight: 700 }}>{t.home.latestBooks}</h3>
                <button className="btn-outline" onClick={() => navigate("/catalog")}>
                  {t.home.viewAllBooks}
                </button>
              </div>
              <div className="books-grid-3col">
                {books.slice(0, 3).map((book) => (
                  <BookCard key={book._id} book={book} />
                ))}
              </div>
            </section>

            <section className="faq-section">
              <h3>{t.home.faqTitle}</h3>
              <div className="faq-grid">
                <div className="faq-item">
                  <div className="faq-item-icon">
                    <Heart size={20} />
                  </div>
                  <h4>{t.home.faq1Q}</h4>
                  <p>{t.home.faq1A}</p>
                </div>

                <div className="faq-item">
                  <div className="faq-item-icon">
                    <Edit size={20} />
                  </div>
                  <h4>{t.home.faq2Q}</h4>
                  <p>{t.home.faq2A}</p>
                </div>

                <div className="faq-item">
                  <div className="faq-item-icon">
                    <Search size={20} />
                  </div>
                  <h4>{t.home.faq3Q}</h4>
                  <p>{t.home.faq3A}</p>
                </div>

                <div className="faq-item">
                  <div className="faq-item-icon">
                    <Smartphone size={20} />
                  </div>
                  <h4>{t.home.faq4Q}</h4>
                  <p>{t.home.faq4A}</p>
                </div>
              </div>

              <div className="still-questions-banner">
                <div>
                  <h4 style={{ fontSize: 14.5, fontWeight: 700 }}>
                    {t.home.stillQuestionsTitle}
                  </h4>
                  <p style={{ fontSize: 12.5, color: "#6e6a64" }}>
                    {t.home.stillQuestionsText}
                  </p>
                </div>
                <button
                  className="btn-gold"
                  style={{ padding: "9px 18px", fontSize: 13 }}
                  onClick={() => navigate("/chat")}
                >
                  {t.home.getInTouch}
                </button>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

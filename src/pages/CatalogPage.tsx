import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ChevronDown, ChevronUp, Search } from "lucide-react";
import { BookCard } from "../components/BookCard";
import { UKRAINE_CITIES } from "../constants/cities";
import { useTranslation } from "../i18n/LanguageContext";
import {
  fetchBooksThunk,
  resetBookFilters,
  setBookFilters,
} from "../redux/slices/bookSlice";
import { useAppDispatch, useAppSelector } from "../redux/store";
import { bookApiService } from "../services/api.services";
import { IBook, IExternalBookSuggestion } from "../types";

const POPULAR_CITIES = ["Київ", "Львів", "Одеса", "Харків", "Дніпро", "Вінниця"];
const LANGUAGES = ["Українська", "English", "Польська", "Німецька"];

export const CatalogPage: React.FC = () => {
  const {
    t,
    translateGenre,
    translateCondition,
    translateLanguage,
    translateFormat,
    translateCity,
  } = useTranslation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { books, total, loading, filters, genres, conditions } = useAppSelector(
    (state) => state.books
  );

  const [categoriesOpen, setCategoriesOpen] = useState(true);
  const [liveSuggestions, setLiveSuggestions] = useState<{
    localBooks: IBook[];
    externalBooks: IExternalBookSuggestion[];
  } | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    dispatch(fetchBooksThunk(filters));
  }, [dispatch, filters]);

  useEffect(() => {
    const q = filters.search || "";
    if (q.trim().length < 2) {
      setLiveSuggestions(null);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await bookApiService.getSuggestions(q);
        setLiveSuggestions(res);
      } catch (e) {
        // ignore
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [filters.search]);

  const updateFilter = (key: string, value: any) => {
    dispatch(setBookFilters({ [key]: value, page: 1 }));
  };

  return (
    <div className="main-container">
      <button
        className="back-circle-btn"
        title={t.common.back}
        onClick={() => navigate(-1)}
      >
        <ArrowLeft size={18} />
      </button>

      <div className="breadcrumbs">
        <Link to="/">{t.common.home}</Link> /{" "}
        <span className="current">
          {filters.genre
            ? `${t.catalog.breadcrumbCat}: ${translateGenre(filters.genre)}`
            : t.catalog.breadcrumbAll}
        </span>
      </div>

      <div
        className="hero-search-wrapper"
        style={{ maxWidth: "100%", marginBottom: 24 }}
      >
        <div className="hero-search-box">
          <input
            type="text"
            placeholder={t.catalog.searchPlaceholder}
            value={filters.search || ""}
            onChange={(e) => {
              updateFilter("search", e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 220)}
          />
          <Search size={18} color="#5a544c" />
        </div>

        {showSuggestions &&
          liveSuggestions &&
          (liveSuggestions.localBooks.length > 0 ||
            liveSuggestions.externalBooks.length > 0) && (
            <div className="search-suggestions-dropdown">
              {liveSuggestions.localBooks.length > 0 && (
                <>
                  <div className="suggestion-section-title">
                    📚 {t.catalog.suggestionsLocal}
                  </div>
                  {liveSuggestions.localBooks.map((b) => (
                    <div
                      key={b._id}
                      className="suggestion-item"
                      onMouseDown={() => navigate(`/books/${b._id}`)}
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

              {liveSuggestions.externalBooks.length > 0 && (
                <>
                  <div className="suggestion-section-title">
                    🌐 {t.catalog.suggestionsExternal}
                  </div>
                  {liveSuggestions.externalBooks.map((ext) => (
                    <div
                      key={ext.googleBookId}
                      className="suggestion-item"
                      onMouseDown={() => {
                        updateFilter("search", ext.title);
                        setShowSuggestions(false);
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

      <div className="two-col-layout">
        <aside className="left-sidebar">
          <div className="categories-card">
            <div
              className="categories-card-header"
              onClick={() => setCategoriesOpen(!categoriesOpen)}
            >
              <span>{t.catalog.categories}</span>
              {categoriesOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
            </div>

            {categoriesOpen && (
              <div className="categories-grid-2col">
                <button
                  className={`category-link-btn ${!filters.genre ? "active" : ""}`}
                  onClick={() => updateFilter("genre", "")}
                >
                  {t.catalog.allBooks}
                </button>
                {genres.map((g) => (
                  <button
                    key={g}
                    className={`category-link-btn ${
                      filters.genre === g ? "active" : ""
                    }`}
                    onClick={() => updateFilter("genre", g)}
                  >
                    {translateGenre(g)}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="sidebar-cta-box">
            <button className="btn-gold" onClick={() => navigate("/publish")}>
              {t.catalog.publishBook}
            </button>
            <button
              className="btn-outline"
              onClick={() => dispatch(resetBookFilters())}
            >
              {t.catalog.resetFilters}
            </button>
          </div>

          <div className="filters-heading">{t.catalog.filtersHeading}</div>

          <div className="filter-box">
            <div className="filter-box-title">
              <span>{t.catalog.author}</span>
              <ChevronDown size={15} />
            </div>
            <input
              type="text"
              className="filter-input-field"
              placeholder={t.catalog.authorPlaceholder}
              value={filters.author || ""}
              onChange={(e) => updateFilter("author", e.target.value)}
            />
          </div>

          <div className="filter-box">
            <div className="filter-box-title">
              <span>{t.catalog.location}</span>
              <ChevronDown size={15} />
            </div>
            <select
              className="filter-input-field city-select-control"
              value={filters.city || ""}
              onChange={(e) => updateFilter("city", e.target.value)}
              style={{ marginBottom: 8 }}
            >
              <option value="">{t.auth.citySelectPlaceholder}</option>
              {UKRAINE_CITIES.map((city) => (
                <option key={city} value={city}>
                  {translateCity(city)}
                </option>
              ))}
            </select>
            <div className="filter-checkbox-list">
              {POPULAR_CITIES.map((city) => (
                <div key={city} className="filter-checkbox-row">
                  <label>
                    <input
                      type="checkbox"
                      checked={filters.city === city}
                      onChange={() =>
                        updateFilter("city", filters.city === city ? "" : city)
                      }
                    />
                    {translateCity(city)}
                  </label>
                </div>
              ))}
            </div>
          </div>

          <div className="filter-box">
            <div className="filter-box-title">
              <span>{t.catalog.exchangeAndPrice}</span>
              <ChevronDown size={15} />
            </div>
            <div className="filter-checkbox-list" style={{ marginBottom: 10 }}>
              <div className="filter-checkbox-row">
                <label>
                  <input
                    type="checkbox"
                    checked={filters.listingType === "exchange"}
                    onChange={() =>
                      updateFilter(
                        "listingType",
                        filters.listingType === "exchange" ? "" : "exchange"
                      )
                    }
                  />
                  {t.catalog.onlyExchange}
                </label>
              </div>
              <div className="filter-checkbox-row">
                <label>
                  <input
                    type="checkbox"
                    checked={filters.listingType === "sale"}
                    onChange={() =>
                      updateFilter(
                        "listingType",
                        filters.listingType === "sale" ? "" : "sale"
                      )
                    }
                  />
                  {t.catalog.onlySale}
                </label>
              </div>
              <div className="filter-checkbox-row">
                <label>
                  <input
                    type="checkbox"
                    checked={filters.listingType === "both"}
                    onChange={() =>
                      updateFilter(
                        "listingType",
                        filters.listingType === "both" ? "" : "both"
                      )
                    }
                  />
                  {t.catalog.bothTypes}
                </label>
              </div>
            </div>

            <div className="price-range-inputs">
              <input
                type="number"
                className="filter-input-field"
                placeholder={t.catalog.priceFrom}
                value={filters.minPrice ?? ""}
                onChange={(e) => updateFilter("minPrice", e.target.value)}
              />
              <input
                type="number"
                className="filter-input-field"
                placeholder={t.catalog.priceTo}
                value={filters.maxPrice ?? ""}
                onChange={(e) => updateFilter("maxPrice", e.target.value)}
              />
            </div>
          </div>

          <div className="filter-box">
            <div className="filter-box-title">
              <span>{t.catalog.condition}</span>
              <ChevronDown size={15} />
            </div>
            <div className="filter-checkbox-list">
              {conditions.map((cond) => (
                <div key={cond} className="filter-checkbox-row">
                  <label>
                    <input
                      type="checkbox"
                      checked={filters.condition === cond}
                      onChange={() =>
                        updateFilter(
                          "condition",
                          filters.condition === cond ? "" : cond
                        )
                      }
                    />
                    {translateCondition(cond)}
                  </label>
                </div>
              ))}
            </div>
          </div>

          <div className="filter-box">
            <div className="filter-box-title">
              <span>{t.catalog.language}</span>
              <ChevronDown size={15} />
            </div>
            <div className="filter-checkbox-list">
              {LANGUAGES.map((l) => (
                <div key={l} className="filter-checkbox-row">
                  <label>
                    <input
                      type="checkbox"
                      checked={filters.language === l}
                      onChange={() =>
                        updateFilter("language", filters.language === l ? "" : l)
                      }
                    />
                    {translateLanguage(l)}
                  </label>
                </div>
              ))}
            </div>
          </div>

          <div className="filter-box">
            <div className="filter-box-title">
              <span>{t.catalog.format}</span>
              <ChevronDown size={15} />
            </div>
            <div className="filter-checkbox-list">
              {["Paper", "E-book"].map((fmt) => (
                <div key={fmt} className="filter-checkbox-row">
                  <label>
                    <input
                      type="checkbox"
                      checked={filters.format === fmt}
                      onChange={() =>
                        updateFilter("format", filters.format === fmt ? "" : fmt)
                      }
                    />
                    {translateFormat(fmt)}
                  </label>
                </div>
              ))}
            </div>
          </div>
        </aside>

        <div>
          <div className="catalog-top-bar">
            <h1 className="catalog-title">
              {filters.genre ? translateGenre(filters.genre) : t.catalog.allBooks}{" "}
              <span style={{ fontSize: 15, color: "#6e6a64" }}>({total})</span>
            </h1>

            <select
              className="sort-select"
              value={filters.sortBy || "newest"}
              onChange={(e) => updateFilter("sortBy", e.target.value)}
            >
              <option value="newest">{t.catalog.sortNewest}</option>
              <option value="popular">{t.catalog.sortPopular}</option>
              <option value="price_asc">{t.catalog.sortPriceAsc}</option>
              <option value="price_desc">{t.catalog.sortPriceDesc}</option>
            </select>
          </div>

          {loading ? (
            <p style={{ padding: 40, textAlign: "center" }}>
              {t.catalog.loadingBooks}
            </p>
          ) : books.length === 0 ? (
            <div className="empty-state-box">
              <h3 style={{ marginBottom: 10 }}>{t.catalog.noBooksTitle}</h3>
              <p style={{ color: "#6e6a64", marginBottom: 18 }}>
                {t.catalog.noBooksText}
              </p>
              <button
                className="btn-gold"
                onClick={() => dispatch(resetBookFilters())}
              >
                {t.catalog.showAllBooks}
              </button>
            </div>
          ) : (
            <div className="books-grid-3col">
              {books.map((book) => (
                <BookCard key={book._id} book={book} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Camera, CheckCircle2, Sparkles } from "lucide-react";
import { UKRAINE_CITIES } from "../constants/cities";
import { useTranslation } from "../i18n/LanguageContext";
import { createBookThunk } from "../redux/slices/bookSlice";
import { useAppDispatch, useAppSelector } from "../redux/store";
import { bookApiService } from "../services/api.services";
import { IBook, IExternalBookSuggestion, ListingType } from "../types";

interface PublishBookFormValues {
  author: string;
  title: string;
  genre: string;
  condition: string;
  format: string;
  listingType: ListingType;
  price: number;
  city: string;
  language: string;
  coverImage: string;
  exchangePreferences: string;
  description: string;
}

export const PublishBookPage: React.FC = () => {
  const { t, translateGenre, translateCondition, translateFormat, translateCity } =
    useTranslation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);
  const { genres, conditions } = useAppSelector((state) => state.books);

  const [publishedBook, setPublishedBook] = useState<IBook | null>(null);

  // Автодоповнення по Назві книги
  const [titleSuggestions, setTitleSuggestions] = useState<
    IExternalBookSuggestion[]
  >([]);
  const [showTitleDropdown, setShowTitleDropdown] = useState(false);
  const [loadingTitleSuggestions, setLoadingTitleSuggestions] = useState(false);

  // Автодоповнення книг по Автору
  const [authorSuggestions, setAuthorSuggestions] = useState<
    IExternalBookSuggestion[]
  >([]);
  const [showAuthorDropdown, setShowAuthorDropdown] = useState(false);
  const [loadingAuthorSuggestions, setLoadingAuthorSuggestions] = useState(false);

  const [autoFilledSuccess, setAutoFilledSuccess] = useState(false);
  const suppressTitleFetchRef = useRef(false);
  const suppressAuthorFetchRef = useRef(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<PublishBookFormValues>({
    defaultValues: {
      author: "",
      title: "",
      genre: genres[0] || "Художня література",
      condition: "Нова",
      format: "Paper",
      listingType: "both",
      price: 250,
      city: user?.city || "Київ",
      language: "Українська",
      coverImage: "",
      exchangePreferences: "",
      description: "",
    },
  });

  const watchedTitle = watch("title");
  const watchedAuthor = watch("author");
  const watchedCover = watch("coverImage");
  const watchedGenre = watch("genre");
  const watchedCondition = watch("condition");
  const watchedFormat = watch("format");
  const watchedListingType = watch("listingType");

  // 1. Пошук 5 книг за НАЗВОЮ (підтягує автора, короткий опис, жанр та обкладинку)
  useEffect(() => {
    if (suppressTitleFetchRef.current) {
      suppressTitleFetchRef.current = false;
      return;
    }

    if (!watchedTitle || watchedTitle.trim().length < 2) {
      setTitleSuggestions([]);
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        setLoadingTitleSuggestions(true);
        const results = await bookApiService.searchExternalBooks(
          watchedTitle,
          "title"
        );
        if (!cancelled) {
          setTitleSuggestions(results);
          if (results.length > 0) setShowTitleDropdown(true);
        }
      } catch {
        // ignore
      } finally {
        if (!cancelled) setLoadingTitleSuggestions(false);
      }
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [watchedTitle]);

  // 2. Пошук 5 книг за АВТОРОМ (вводиш автора -> обираєш будь-яку його книгу -> заповнюється все!)
  useEffect(() => {
    if (suppressAuthorFetchRef.current) {
      suppressAuthorFetchRef.current = false;
      return;
    }

    if (!watchedAuthor || watchedAuthor.trim().length < 2) {
      setAuthorSuggestions([]);
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        setLoadingAuthorSuggestions(true);
        const results = await bookApiService.searchExternalBooks(
          watchedAuthor,
          "author"
        );
        if (!cancelled) {
          setAuthorSuggestions(results);
          if (results.length > 0) setShowAuthorDropdown(true);
        }
      } catch {
        // ignore
      } finally {
        if (!cancelled) setLoadingAuthorSuggestions(false);
      }
    }, 380);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [watchedAuthor]);

  const applyExternalBook = (suggestion: IExternalBookSuggestion) => {
    suppressTitleFetchRef.current = true;
    suppressAuthorFetchRef.current = true;

    setValue("title", suggestion.title, { shouldValidate: true });
    setValue("author", suggestion.author, { shouldValidate: true });
    setValue("description", suggestion.description, { shouldValidate: true });

    if (suggestion.coverImage) {
      setValue("coverImage", suggestion.coverImage);
    }
    if (suggestion.suggestedGenre && genres.includes(suggestion.suggestedGenre)) {
      setValue("genre", suggestion.suggestedGenre);
    }

    setShowTitleDropdown(false);
    setShowAuthorDropdown(false);
    setAutoFilledSuccess(true);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        setValue("coverImage", reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const onSubmit = async (values: PublishBookFormValues) => {
    if (!isAuthenticated) {
      navigate("/auth");
      return;
    }

    const resultAction = await dispatch(
      createBookThunk({
        ...values,
        price: values.listingType === "exchange" ? 0 : Number(values.price || 0),
      })
    );

    if (createBookThunk.fulfilled.match(resultAction)) {
      setPublishedBook(resultAction.payload);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  if (publishedBook) {
    return (
      <div className="main-container">
        <button
          className="back-circle-btn"
          title={t.common.back}
          onClick={() => setPublishedBook(null)}
        >
          <ArrowLeft size={18} />
        </button>

        <div className="breadcrumbs">
          <Link to="/">{t.common.home}</Link> /{" "}
          <Link to="/publish">{t.publish.breadcrumb}</Link> /{" "}
          <span className="current">{t.publish.breadcrumbSuccess}</span>
        </div>

        <div className="success-publish-wrap">
          <img
            src={
              publishedBook.coverImage ||
              "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=600&q=80"
            }
            alt={publishedBook.title}
            className="success-book-photo"
          />

          <h2>{t.publish.successHeading}</h2>

          <div className="success-actions-row">
            <button
              className="btn-outline"
              style={{ minWidth: 220 }}
              onClick={() => navigate("/")}
            >
              {t.publish.returnHomeBtn}
            </button>
            <button
              className="btn-gold"
              style={{ minWidth: 220 }}
              onClick={() => navigate("/profile")}
            >
              {t.publish.myAccountBtn}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const renderSuggestionsList = (
    items: IExternalBookSuggestion[],
    headerText: string
  ) => (
    <div className="search-suggestions-dropdown">
      <div className="suggestion-section-title">
        <Sparkles size={13} style={{ display: "inline" }} /> {headerText}
      </div>
      {items.map((item) => (
        <div
          key={item.googleBookId}
          className="suggestion-item"
          onMouseDown={(e) => {
            e.preventDefault();
            applyExternalBook(item);
          }}
        >
          <img
            src={
              item.coverImage ||
              "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=200"
            }
            alt={item.title}
            className="suggestion-thumb"
          />
          <div className="suggestion-meta">
            <h5>{item.title}</h5>
            <p>
              <strong>{item.author}</strong>{" "}
              {item.publishedYear ? `(${item.publishedYear})` : ""}
            </p>
            <p
              style={{
                fontSize: 11,
                color: "#724108",
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
              }}
            >
              {item.description}
            </p>
          </div>
        </div>
      ))}
    </div>
  );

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
        <span className="current">{t.publish.breadcrumb}</span>
      </div>

      {!isAuthenticated && (
        <div className="dev-code-banner" style={{ marginBottom: 22 }}>
          {t.publish.authWarningPrefix}{" "}
          <Link
            to="/auth"
            style={{ fontWeight: 700, textDecoration: "underline" }}
          >
            {t.publish.authWarningLink}
          </Link>
          .
        </div>
      )}

      {autoFilledSuccess && (
        <div
          className="verified-pill"
          style={{
            display: "flex",
            padding: "10px 16px",
            marginBottom: 18,
            borderRadius: 10,
            fontSize: 13.5,
          }}
        >
          <CheckCircle2 size={16} />
          <span>{t.publish.autoFilledNotice}</span>
        </div>
      )}

      <form className="publish-grid" onSubmit={handleSubmit(onSubmit)}>
        <div>
          <label className="photo-upload-box" style={{ cursor: "pointer" }}>
            {watchedCover ? (
              <img src={watchedCover} alt="Book cover preview" />
            ) : (
              <div style={{ textAlign: "center", color: "#5e5952", padding: 16 }}>
                <Camera size={96} strokeWidth={1} />
                <p style={{ fontSize: 13, marginTop: 10 }}>
                  {t.publish.uploadHint}
                </p>
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={handleFileUpload}
            />
          </label>

          <div className="form-group" style={{ marginBottom: 16 }}>
            <input
              type="text"
              className="form-control"
              placeholder={t.publish.coverUrlPlaceholder}
              {...register("coverImage")}
            />
          </div>

          <div style={{ textAlign: "center" }}>
            <button
              type="submit"
              className="btn-gold"
              disabled={isSubmitting}
              style={{ minWidth: 230 }}
            >
              {isSubmitting ? t.publish.publishing : t.publish.publishBtn}
            </button>
          </div>
        </div>

        <div className="publish-fields-col">
          {/* 1. НАЗВА КНИГИ — автопідтягує автора, опис, жанр і обкладинку */}
          <div className="form-group">
            <label>{t.publish.titleLabel}</label>
            <input
              type="text"
              autoComplete="off"
              className="form-control"
              placeholder={t.publish.titlePlaceholder}
              {...register("title", { required: t.publish.titleRequired })}
              onFocus={() => {
                setAutoFilledSuccess(false);
                if (titleSuggestions.length > 0) setShowTitleDropdown(true);
              }}
              onBlur={() => setTimeout(() => setShowTitleDropdown(false), 220)}
            />
            {errors.title && (
              <span className="form-error-text">{errors.title.message}</span>
            )}

            {showTitleDropdown &&
              titleSuggestions.length > 0 &&
              renderSuggestionsList(
                titleSuggestions,
                t.publish.googleSuggestHeader
              )}
            {loadingTitleSuggestions && (
              <span className="optional-hint">{t.publish.searchingGoogle}</span>
            )}
          </div>

          {/* 2. АВТОР — пошук 5 книг саме цього автора з автозаповненням усієї форми! */}
          <div className="form-group">
            <label>{t.publish.authorLabel}</label>
            <input
              type="text"
              autoComplete="off"
              className="form-control"
              placeholder={t.publish.authorPlaceholder}
              {...register("author", { required: t.publish.authorRequired })}
              onFocus={() => {
                setAutoFilledSuccess(false);
                if (authorSuggestions.length > 0) setShowAuthorDropdown(true);
              }}
              onBlur={() => setTimeout(() => setShowAuthorDropdown(false), 220)}
            />
            {errors.author && (
              <span className="form-error-text">{errors.author.message}</span>
            )}

            {showAuthorDropdown &&
              authorSuggestions.length > 0 &&
              renderSuggestionsList(
                authorSuggestions,
                t.publish.authorSuggestHeader
              )}
            {loadingAuthorSuggestions && (
              <span className="optional-hint">{t.publish.searchingGoogle}</span>
            )}
          </div>

          <div className="form-group">
            <label>{t.publish.genreLabel}</label>
            <div className="checkbox-grid-box">
              {genres.map((g) => (
                <label key={g} className="radio-label">
                  <input
                    type="checkbox"
                    checked={watchedGenre === g}
                    onChange={() => setValue("genre", g)}
                  />
                  {translateGenre(g)}
                </label>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>{t.publish.conditionLabel}</label>
            <div className="inline-options-row">
              {conditions.map((cond) => (
                <label key={cond} className="radio-label">
                  <input
                    type="checkbox"
                    checked={watchedCondition === cond}
                    onChange={() => setValue("condition", cond)}
                  />
                  {translateCondition(cond)}
                </label>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>{t.publish.formatLabel}</label>
            <div className="inline-options-row">
              {["Paper", "E-book"].map((fmt) => (
                <label key={fmt} className="radio-label">
                  <input
                    type="checkbox"
                    checked={watchedFormat === fmt}
                    onChange={() => setValue("format", fmt)}
                  />
                  {translateFormat(fmt)}
                </label>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>{t.publish.listingTypeLabel}</label>
            <div className="inline-options-row">
              <label className="radio-label">
                <input
                  type="radio"
                  value="exchange"
                  checked={watchedListingType === "exchange"}
                  onChange={() => setValue("listingType", "exchange")}
                />
                {t.publish.onlyExchange}
              </label>
              <label className="radio-label">
                <input
                  type="radio"
                  value="sale"
                  checked={watchedListingType === "sale"}
                  onChange={() => setValue("listingType", "sale")}
                />
                {t.publish.sale}
              </label>
              <label className="radio-label">
                <input
                  type="radio"
                  value="both"
                  checked={watchedListingType === "both"}
                  onChange={() => setValue("listingType", "both")}
                />
                {t.publish.both}
              </label>
            </div>
          </div>

          {watchedListingType !== "exchange" && (
            <div className="form-group">
              <label>{t.publish.priceLabel}</label>
              <input
                type="number"
                className="form-control"
                placeholder="250"
                {...register("price", { min: 0 })}
              />
            </div>
          )}

          <div className="form-group">
            <label>{t.publish.locationLabel}</label>
            <select
              className="form-control city-select-control"
              {...register("city", { required: t.publish.locationRequired })}
            >
              <option value="">{t.auth.citySelectPlaceholder}</option>
              {UKRAINE_CITIES.map((city) => (
                <option key={city} value={city}>
                  {translateCity(city)}
                </option>
              ))}
            </select>
            {errors.city && (
              <span className="form-error-text">{errors.city.message}</span>
            )}
          </div>

          <div className="form-group">
            <label>{t.publish.languageLabel}</label>
            <input
              type="text"
              className="form-control"
              placeholder={t.publish.languagePlaceholder}
              {...register("language")}
            />
          </div>
        </div>

        <div className="publish-bottom-full">
          <div className="form-group">
            <label>{t.publish.exchangePrefLabel}</label>
            <textarea
              className="textarea-control"
              placeholder={t.publish.exchangePrefPlaceholder}
              {...register("exchangePreferences")}
            />
            <span className="optional-hint">{t.common.optionalField}</span>
          </div>

          <div className="form-group">
            <label>{t.publish.annotationLabel}</label>
            <textarea
              className="textarea-control"
              placeholder={t.publish.annotationPlaceholder}
              {...register("description", {
                required: t.publish.annotationRequired,
                minLength: {
                  value: 5,
                  message: t.publish.annotationMin,
                },
              })}
            />
            {errors.description ? (
              <span className="form-error-text">
                {errors.description.message}
              </span>
            ) : (
              <span className="optional-hint">{t.publish.annotationHint}</span>
            )}
          </div>
        </div>
      </form>
    </div>
  );
};

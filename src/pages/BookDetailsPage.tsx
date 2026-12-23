import React, { useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Heart, Star } from "lucide-react";
import { useTranslation } from "../i18n/LanguageContext";
import { toggleFavoriteThunk } from "../redux/slices/authSlice";
import { fetchBookByIdThunk } from "../redux/slices/bookSlice";
import { startOrGetChatThunk } from "../redux/slices/chatSlice";
import { useAppDispatch, useAppSelector } from "../redux/store";

const DEFAULT_BOOK_COVER =
  "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=600&q=80";

export const BookDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const {
    lang,
    t,
    translateGenre,
    translateCondition,
    translateLanguage,
    translateFormat,
    translateCity,
    translateStatus,
  } = useTranslation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const { selectedBook: book, loading } = useAppSelector((state) => state.books);
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);

  useEffect(() => {
    if (id) {
      dispatch(fetchBookByIdThunk(id));
    }
  }, [dispatch, id]);

  if (loading || !book) {
    return (
      <div className="main-container" style={{ textAlign: "center", padding: 60 }}>
        {t.bookDetails.loading}
      </div>
    );
  }

  const isFavorite = user?.favoriteBooks?.some(
    (fav: any) => (typeof fav === "string" ? fav : fav._id) === book._id
  );

  const ownerRating = Math.round(book.owner?.rating || 5);
  const pubDate = book.createdAt
    ? new Date(book.createdAt).toLocaleDateString(lang === "UA" ? "uk-UA" : "en-US")
    : "03.11.2026";

  const handleContactOwner = async () => {
    if (!isAuthenticated) {
      navigate("/auth");
      return;
    }
    if (user?._id === book.owner?._id) {
      navigate("/profile");
      return;
    }
    await dispatch(
      startOrGetChatThunk({
        recipientId: book.owner._id,
        bookId: book._id,
      })
    );
    navigate("/chat");
  };

  const handleToggleFav = () => {
    if (!isAuthenticated) {
      navigate("/auth");
      return;
    }
    dispatch(toggleFavoriteThunk(book._id));
  };

  return (
    <div className="main-container">
      <div className="sub-nav-bar">
        <button
          className="back-circle-btn"
          title={t.common.back}
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={18} />
        </button>

        <button
          className="fav-circle-btn"
          onClick={handleToggleFav}
          title={t.bookDetails.addToFavorites}
        >
          <Heart
            size={22}
            fill={isFavorite ? "#c58a04" : "none"}
            stroke="#c58a04"
          />
        </button>
      </div>

      <div className="breadcrumbs">
        <Link to="/">{t.common.home}</Link> /{" "}
        <Link to="/catalog">
          {t.bookDetails.categoryPrefix}: {translateGenre(book.genre)}
        </Link>{" "}
        /{" "}
        <span className="current">
          {book.author} — {book.title}
        </span>
      </div>

      <div className="book-details-top">
        <img
          src={book.coverImage || DEFAULT_BOOK_COVER}
          alt={book.title}
          className="book-details-photo"
          onError={(e) => {
            (e.target as HTMLImageElement).src = DEFAULT_BOOK_COVER;
          }}
        />

        <div className="book-details-info">
          <h1>{book.author}</h1>
          <h2>{book.title}</h2>

          <div className="book-specs-list">
            <div className="book-spec-item">
              {t.bookDetails.datePublication} <strong>{pubDate}</strong>
            </div>

            <div className="book-spec-item">
              {t.bookDetails.status}{" "}
              <strong>{translateStatus(book.status)}</strong>{" "}
              <CheckCircle2 size={16} color="#22a06b" />
            </div>

            <div className="book-spec-item">
              {t.bookDetails.user}{" "}
              <Link to={`/users/${book.owner?._id}`}>
                {book.owner?.name || "BookLover"}
              </Link>
              <span className="stars-row" style={{ marginLeft: 4 }}>
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star
                    key={idx}
                    size={15}
                    fill={idx < ownerRating ? "#ffcf10" : "none"}
                    stroke={idx < ownerRating ? "#ffcf10" : "#c5c0b8"}
                  />
                ))}
              </span>
              <span style={{ fontSize: 13 }}>({book.owner?.rating || 5.0})</span>
            </div>

            <div className="book-spec-item">
              {t.bookDetails.genre}{" "}
              <strong style={{ textDecoration: "underline" }}>
                {translateGenre(book.genre)}
              </strong>
            </div>

            <div className="book-spec-item">
              {t.bookDetails.condition}{" "}
              <strong>{translateCondition(book.condition)}</strong>
            </div>

            <div className="book-spec-item">
              {t.bookDetails.location}{" "}
              <strong>
                {translateCity(book.city)} ({t.bookDetails.nearYou})
              </strong>
            </div>

            <div className="book-spec-item">
              {t.bookDetails.language}{" "}
              <strong>{translateLanguage(book.language || "Українська")}</strong>
            </div>

            <div className="book-spec-item">
              {t.bookDetails.listingTypePrice}{" "}
              <strong>
                {book.listingType === "exchange"
                  ? t.bookDetails.onlyExchange
                  : book.listingType === "sale"
                  ? `${t.bookDetails.salePrice} ${book.price} ${t.common.currency}`
                  : `${t.bookDetails.bothPrice} (${book.price} ${t.common.currency})`}
              </strong>
            </div>

            {book.exchangePreferences && (
              <div className="book-spec-item">
                {t.bookDetails.exchangePref}{" "}
                <strong>{book.exchangePreferences}</strong>
              </div>
            )}

            <div className="book-spec-item">
              {t.bookDetails.format}{" "}
              <strong>{translateFormat(book.format || "Paper")}</strong>
            </div>
          </div>

          <button
            className="btn-gold"
            style={{ minWidth: 240, fontSize: 16 }}
            onClick={handleContactOwner}
          >
            {user?._id === book.owner?._id
              ? t.bookDetails.yourListingBtn
              : t.bookDetails.contactUserBtn}
          </button>
        </div>
      </div>

      <div className="annotation-block">
        <h3>{t.bookDetails.annotation}</h3>
        <p>{book.description}</p>
      </div>

      <button
        className="btn-outline-gold"
        onClick={() => navigate(`/users/${book.owner?._id}`)}
      >
        {t.bookDetails.viewUserProfile}
      </button>
    </div>
  );
};

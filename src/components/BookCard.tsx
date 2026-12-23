import React from "react";
import { useNavigate } from "react-router-dom";
import { Edit3, Star, Trash2 } from "lucide-react";
import { useTranslation } from "../i18n/LanguageContext";
import { IBook } from "../types";

interface BookCardProps {
  book: IBook;
  showManageActions?: boolean;
  onDelete?: (id: string) => void;
  onEdit?: (book: IBook) => void;
}

const DEFAULT_BOOK_COVER =
  "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=400&q=80";

export const BookCard: React.FC<BookCardProps> = ({
  book,
  showManageActions = false,
  onDelete,
  onEdit,
}) => {
  const navigate = useNavigate();
  const { t, translateGenre, translateCondition, translateCity } = useTranslation();
  const ownerRating = Math.round(book.owner?.rating || 5);

  const listingLabel =
    book.listingType === "exchange"
      ? t.card.exchangeOnly
      : book.listingType === "sale"
      ? `${book.price} ${t.common.currency}`
      : `${t.card.exchangeAndPrice} ${book.price} ${t.common.currency}`;

  return (
    <div
      className="book-card"
      onClick={() => navigate(`/books/${book._id}`)}
      style={{ cursor: "pointer" }}
    >
      <div className="book-card-img-wrap">
        <img
          src={book.coverImage || DEFAULT_BOOK_COVER}
          alt={book.title}
          onError={(e) => {
            (e.target as HTMLImageElement).src = DEFAULT_BOOK_COVER;
          }}
        />
      </div>

      <div className="book-card-author-title">
        <div>{book.author}</div>
        <strong>{book.title}</strong>
      </div>

      <div className="book-card-meta">
        {t.card.genre} <strong>{translateGenre(book.genre)}</strong>
      </div>
      <div className="book-card-meta">
        {t.card.condition} <strong>{translateCondition(book.condition)}</strong>
      </div>
      <div className="book-card-meta">
        {t.card.city} <strong>{translateCity(book.city)}</strong> •{" "}
        <span className="price-pill">{listingLabel}</span>
      </div>

      <div className="book-card-bottom">
        <div className="book-card-meta" style={{ marginBottom: 0 }}>
          {t.card.userRate}{" "}
          <span className="stars-row">
            {Array.from({ length: 5 }).map((_, idx) => (
              <Star
                key={idx}
                size={13}
                fill={idx < ownerRating ? "#ffcf10" : "none"}
                stroke={idx < ownerRating ? "#ffcf10" : "#c5c0b8"}
              />
            ))}
          </span>
        </div>

        {showManageActions && (
          <div className="card-action-icons" onClick={(e) => e.stopPropagation()}>
            {onEdit && (
              <button
                className="icon-mini-btn"
                title={t.common.edit}
                onClick={() => onEdit(book)}
              >
                <Edit3 size={16} />
              </button>
            )}
            {onDelete && (
              <button
                className="icon-mini-btn"
                title={t.common.delete}
                onClick={() => onDelete(book._id)}
              >
                <Trash2 size={16} />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

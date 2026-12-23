import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  Camera,
  CheckCircle2,
  Mail,
  MapPin,
  Phone,
  Shield,
  Star,
  X,
} from "lucide-react";
import { BookCard } from "../components/BookCard";
import { UKRAINE_CITIES } from "../constants/cities";
import { useTranslation } from "../i18n/LanguageContext";
import { updateUserState } from "../redux/slices/authSlice";
import { deleteBookThunk } from "../redux/slices/bookSlice";
import { startOrGetChatThunk } from "../redux/slices/chatSlice";
import { useAppDispatch, useAppSelector } from "../redux/store";
import {
  bookApiService,
  reviewApiService,
  userApiService,
} from "../services/api.services";
import { BookStatus, IBook, IReview, IUser, ListingType } from "../types";

const DEFAULT_AVATAR =
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=500&q=80";

interface ProfileEditValues {
  name: string;
  city: string;
  age: string;
  phone: string;
  bio: string;
  avatar: string;
}

interface BookEditValues {
  title: string;
  author: string;
  condition: string;
  listingType: ListingType;
  price: number;
  city: string;
  status: BookStatus;
  description: string;
}

export const ProfilePage: React.FC = () => {
  const { id: paramUserId } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const {
    lang,
    t,
    translateCity,
    translateCondition,
    translateStatus,
  } = useTranslation();

  const { user: currentUser, isAuthenticated } = useAppSelector(
    (state) => state.auth
  );
  const { conditions } = useAppSelector((state) => state.books);

  const isOwnProfile = !paramUserId || paramUserId === currentUser?._id;
  const targetUserId = isOwnProfile ? currentUser?._id : paramUserId;

  const [profileUser, setProfileUser] = useState<IUser | null>(null);
  const [userBooks, setUserBooks] = useState<IBook[]>([]);
  const [reviews, setReviews] = useState<IReview[]>([]);
  const [activeTab, setActiveTab] = useState<"listings" | "favorites">(
    searchParams.get("tab") === "favorites" ? "favorites" : "listings"
  );
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editingBook, setEditingBook] = useState<IBook | null>(null);

  const {
    register: regProfile,
    handleSubmit: handleProfileSubmit,
    reset: resetProfileForm,
    setValue: setProfileValue,
  } = useForm<ProfileEditValues>();

  const {
    register: regBook,
    handleSubmit: handleBookEditSubmit,
    reset: resetBookForm,
    watch: watchBookEdit,
  } = useForm<BookEditValues>();

  const {
    register: regReview,
    handleSubmit: handleReviewSubmit,
    reset: resetReviewForm,
  } = useForm<{ rating: number; comment: string }>({
    defaultValues: { rating: 5, comment: "" },
  });

  useEffect(() => {
    if (isOwnProfile && !isAuthenticated) {
      navigate("/auth");
      return;
    }
    if (!targetUserId) return;

    userApiService.getPublicProfile(targetUserId).then((data) => {
      setProfileUser(data.user);
      setUserBooks(data.books);
      setReviews(data.reviews);
      resetProfileForm({
        name: data.user.name,
        city: data.user.city,
        age: data.user.age ? String(data.user.age) : "",
        phone: data.user.phone || "",
        bio: data.user.bio || "",
        avatar: data.user.avatar || "",
      });
    });
  }, [targetUserId, isOwnProfile, isAuthenticated, navigate, resetProfileForm]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = async () => {
      if (typeof reader.result === "string") {
        setProfileValue("avatar", reader.result);
        const updated = await userApiService.updateProfile({
          avatar: reader.result,
        });
        setProfileUser(updated);
        dispatch(updateUserState(updated));
      }
    };
    reader.readAsDataURL(file);
  };

  const onSaveProfile = async (values: ProfileEditValues) => {
    const updated = await userApiService.updateProfile({
      name: values.name,
      city: values.city,
      age: values.age ? Number(values.age) : undefined,
      phone: values.phone,
      bio: values.bio,
      avatar: values.avatar,
    });
    setProfileUser(updated);
    dispatch(updateUserState(updated));
    setIsEditingProfile(false);
  };

  const openEditBookModal = (book: IBook) => {
    setEditingBook(book);
    resetBookForm({
      title: book.title,
      author: book.author,
      condition: book.condition,
      listingType: book.listingType,
      price: book.price,
      city: book.city,
      status: book.status,
      description: book.description,
    });
  };

  const onSaveBookEdit = async (values: BookEditValues) => {
    if (!editingBook) return;
    const updated = await bookApiService.update(editingBook._id, {
      ...values,
      price: values.listingType === "exchange" ? 0 : Number(values.price || 0),
    });
    setUserBooks((prev) =>
      prev.map((b) => (b._id === updated._id ? updated : b))
    );
    setEditingBook(null);
  };

  const handleDeleteBook = async (bookId: string) => {
    if (!window.confirm(t.profile.deleteBookConfirm)) return;
    await dispatch(deleteBookThunk(bookId));
    setUserBooks((prev) => prev.filter((b) => b._id !== bookId));
  };

  const onAddReview = async (values: { rating: number; comment: string }) => {
    if (!targetUserId) return;
    try {
      const created = await reviewApiService.create({
        targetUserId,
        rating: Number(values.rating),
        comment: values.comment,
      });
      setReviews((prev) => [created, ...prev]);
      resetReviewForm();
      const refreshed = await userApiService.getPublicProfile(targetUserId);
      setProfileUser(refreshed.user);
    } catch (e: any) {
      alert(e.response?.data?.message || t.profile.reviewError);
    }
  };

  if (!profileUser) {
    return (
      <div className="main-container" style={{ padding: 60, textAlign: "center" }}>
        {t.profile.loading}
      </div>
    );
  }

  const starCount = Math.round(profileUser.rating || 5);
  const favoriteBooksList = (currentUser?.favoriteBooks || []).filter(
    (b): b is IBook => typeof b === "object" && b !== null
  );
  const memberDate = profileUser.createdAt
    ? new Date(profileUser.createdAt).toLocaleDateString(
        lang === "UA" ? "uk-UA" : "en-US",
        { year: "numeric", month: "short" }
      )
    : "";

  const watchedEditListingType = watchBookEdit("listingType");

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
          {isOwnProfile ? t.profile.myAccount : profileUser.name}
        </span>
      </div>

      {/* ВЕРХНЯ СІТКА ПРОФІЛЮ (Скріншот 1, оновлений і доопрацьований) */}
      <div className="profile-top-grid">
        <aside className="profile-sidebar-card">
          <div className="profile-avatar-wrapper">
            <img
              src={profileUser.avatar || DEFAULT_AVATAR}
              alt={profileUser.name}
              className="profile-avatar-img"
              onError={(e) => {
                (e.target as HTMLImageElement).src = DEFAULT_AVATAR;
              }}
            />
            {isOwnProfile && (
              <label className="avatar-upload-overlay">
                <Camera size={14} />
                <span>{t.profile.uploadAvatarBtn}</span>
                <input
                  type="file"
                  accept="image/*"
                  style={{ display: "none" }}
                  onChange={handleAvatarUpload}
                />
              </label>
            )}
          </div>

          <div className="profile-name-row">
            <h1 className="profile-name">{profileUser.name}</h1>
          </div>

          {profileUser.isVerified && (
            <div className="verified-pill">
              <CheckCircle2 size={13} />
              <span>{t.profile.verifiedBadge}</span>
            </div>
          )}

          <div className="profile-detail-line">
            <MapPin size={15} color="#724108" />
            <strong>
              {translateCity(profileUser.city)}, {t.common.ukraine}
            </strong>
          </div>

          {profileUser.age && (
            <div className="profile-detail-line">
              <Calendar size={15} color="#724108" />
              <span>{t.profile.age}</span>
              <strong>{profileUser.age}</strong>
            </div>
          )}

          {profileUser.phone && (
            <div className="profile-detail-line">
              <Phone size={15} color="#724108" />
              <span>{t.profile.phone}</span>
              <strong>{profileUser.phone}</strong>
            </div>
          )}

          {isOwnProfile && (
            <div className="profile-detail-line">
              <Mail size={15} color="#724108" />
              <strong style={{ fontSize: 13, wordBreak: "break-all" }}>
                {profileUser.email}
              </strong>
            </div>
          )}

          <div className="profile-detail-line" style={{ marginTop: 6 }}>
            <span>{t.profile.rate}</span>
            <span className="stars-row">
              {Array.from({ length: 5 }).map((_, idx) => (
                <Star
                  key={idx}
                  size={15}
                  fill={idx < starCount ? "#ffcf10" : "none"}
                  stroke={idx < starCount ? "#ffcf10" : "#c5c0b8"}
                />
              ))}
            </span>
            <strong>({profileUser.rating || 5.0})</strong>
          </div>

          {memberDate && (
            <div className="profile-detail-line" style={{ fontSize: 12 }}>
              {t.profile.memberSince} {memberDate}
            </div>
          )}

          {profileUser.bio && (
            <div className="profile-bio-box">{profileUser.bio}</div>
          )}

          {/* Міні-статистика профілю */}
          <div className="profile-stats-bar">
            <div className="profile-stat-item">
              <strong>{userBooks.length}</strong>
              <span>{t.profile.statsBooks}</span>
            </div>
            <div className="profile-stat-item">
              <strong>{reviews.length}</strong>
              <span>{t.profile.statsReviews}</span>
            </div>
            <div className="profile-stat-item">
              <strong>
                {isOwnProfile ? favoriteBooksList.length : profileUser.rating || 5.0}
              </strong>
              <span>
                {isOwnProfile ? t.profile.statsFavorites : t.profile.rate.replace(":", "")}
              </span>
            </div>
          </div>

          {isOwnProfile ? (
            <div className="profile-buttons-stack">
              {profileUser.role === "admin" && (
                <button
                  className="btn-gold"
                  style={{ backgroundColor: "var(--color-header-brown)" }}
                  onClick={() => navigate("/admin")}
                >
                  <Shield size={16} /> {t.nav.adminPanel}
                </button>
              )}
              <button
                className="btn-outline"
                onClick={() => setIsEditingProfile(true)}
              >
                {t.profile.editProfileBtn}
              </button>
              <button className="btn-gold" onClick={() => navigate("/publish")}>
                {t.profile.publishNewBtn}
              </button>
            </div>
          ) : (
            <div className="profile-buttons-stack">
              <button
                className="btn-gold"
                onClick={async () => {
                  if (!isAuthenticated) {
                    navigate("/auth");
                    return;
                  }
                  await dispatch(
                    startOrGetChatThunk({ recipientId: profileUser._id })
                  );
                  navigate("/chat");
                }}
              >
                {t.profile.sendMessageBtn}
              </button>
            </div>
          )}
        </aside>

        {/* Права колонка: Вкладки та кремовий контейнер з книгами */}
        <div>
          <div className="profile-tabs-row">
            <button
              className={`profile-tab-btn ${
                activeTab === "listings" ? "active" : ""
              }`}
              onClick={() => setActiveTab("listings")}
            >
              {isOwnProfile ? t.profile.tabListings : t.profile.tabUserListings} (
              {userBooks.length})
            </button>
            {isOwnProfile && (
              <button
                className={`profile-tab-btn ${
                  activeTab === "favorites" ? "active" : ""
                }`}
                onClick={() => setActiveTab("favorites")}
              >
                {t.profile.tabFavorites} ({favoriteBooksList.length})
              </button>
            )}
          </div>

          <div className="profile-listings-cream-box">
            {activeTab === "listings" ? (
              userBooks.length === 0 ? (
                <div style={{ textAlign: "center", padding: 56 }}>
                  <p style={{ marginBottom: 18, color: "#5c564e" }}>
                    {t.profile.noBooksYet}
                  </p>
                  {isOwnProfile && (
                    <button
                      className="btn-gold"
                      onClick={() => navigate("/publish")}
                    >
                      {t.profile.publishNewBtn}
                    </button>
                  )}
                </div>
              ) : (
                <div className="books-grid-3col">
                  {userBooks.map((book) => (
                    <BookCard
                      key={book._id}
                      book={book}
                      showManageActions={isOwnProfile}
                      onEdit={openEditBookModal}
                      onDelete={handleDeleteBook}
                    />
                  ))}
                </div>
              )
            ) : favoriteBooksList.length === 0 ? (
              <div style={{ textAlign: "center", padding: 56, color: "#5c564e" }}>
                <p>{t.profile.noFavoritesYet}</p>
              </div>
            ) : (
              <div className="books-grid-3col">
                {favoriteBooksList.map((book) => (
                  <BookCard key={book._id} book={book} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* СЕКЦІЯ MY REVIEWS */}
      <section className="reviews-section">
        <h3>
          {isOwnProfile ? t.profile.reviewsTitle : t.profile.userReviewsTitle} (
          {reviews.length})
        </h3>

        {!isOwnProfile && isAuthenticated && (
          <form
            onSubmit={handleReviewSubmit(onAddReview)}
            className="review-card review-card-form"
          >
            <h4>
              {t.profile.leaveReviewTitle} {profileUser.name}
            </h4>
            <div
              style={{
                display: "flex",
                gap: 14,
                alignItems: "center",
                margin: "12px 0",
              }}
            >
              <label style={{ fontSize: 14, fontWeight: 600 }}>
                {t.profile.ratingLabel}
              </label>
              <select
                className="form-control"
                style={{ maxWidth: 210 }}
                {...regReview("rating")}
              >
                <option value={5}>{t.profile.rating5}</option>
                <option value={4}>{t.profile.rating4}</option>
                <option value={3}>{t.profile.rating3}</option>
                <option value={2}>{t.profile.rating2}</option>
                <option value={1}>{t.profile.rating1}</option>
              </select>
            </div>
            <textarea
              className="textarea-control"
              style={{ minHeight: 80, marginBottom: 12 }}
              placeholder={t.profile.reviewPlaceholder}
              {...regReview("comment", { required: true })}
            />
            <button type="submit" className="btn-gold">
              {t.profile.submitReviewBtn}
            </button>
          </form>
        )}

        {reviews.length === 0 ? (
          <div className="review-card">
            <p style={{ color: "#6e6a64", marginBottom: 0 }}>
              {t.profile.noReviewsYet}
            </p>
          </div>
        ) : (
          reviews.map((rev) => {
            const authorName = (rev.author as any)?.name || "Reader";
            const reviewDate = rev.createdAt
              ? new Date(rev.createdAt).toLocaleDateString(
                  lang === "UA" ? "uk-UA" : "en-US"
                )
              : "";
            return (
              <div key={rev._id} className="review-card">
                <div className="review-card-header">
                  <div className="review-author-wrap">
                    <div className="review-author-avatar">
                      {authorName[0]?.toUpperCase() || "R"}
                    </div>
                    <div>
                      <h4>{authorName}</h4>
                      {reviewDate && (
                        <span className="review-date">{reviewDate}</span>
                      )}
                    </div>
                  </div>
                  <div className="stars-row">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        size={16}
                        fill="#ffcf10"
                        stroke="#ffcf10"
                      />
                    ))}
                  </div>
                </div>
                <p style={{ marginBottom: 0 }}>“{rev.comment}”</p>
              </div>
            );
          })
        )}
      </section>

      {/* МОДАЛКА РЕДАГУВАННЯ ПРОФІЛЮ */}
      {isEditingProfile && (
        <div
          className="modal-backdrop"
          onClick={() => setIsEditingProfile(false)}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{t.profile.editProfileTitle}</h3>
              <button
                className="modal-close-btn"
                onClick={() => setIsEditingProfile(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleProfileSubmit(onSaveProfile)}
              style={{ display: "flex", flexDirection: "column", gap: 14 }}
            >
              <div className="form-group">
                <label>{t.profile.namePlaceholder}</label>
                <input
                  className="form-control"
                  {...regProfile("name", { required: true })}
                />
              </div>

              <div className="auth-row-2col">
                <div className="form-group">
                  <label>{t.profile.cityPlaceholder}</label>
                  <select
                    className="form-control city-select-control"
                    {...regProfile("city", { required: true })}
                  >
                    {UKRAINE_CITIES.map((city) => (
                      <option key={city} value={city}>
                        {translateCity(city)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>{t.auth.ageLabel}</label>
                  <input
                    type="number"
                    min={10}
                    max={120}
                    className="form-control"
                    placeholder={t.profile.agePlaceholder}
                    {...regProfile("age")}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>{t.profile.phonePlaceholder}</label>
                <input className="form-control" {...regProfile("phone")} />
              </div>

              <div className="form-group">
                <label>{t.profile.avatarPlaceholder}</label>
                <input className="form-control" {...regProfile("avatar")} />
              </div>

              <div className="form-group">
                <label>{t.profile.bioPlaceholder}</label>
                <textarea
                  className="textarea-control"
                  style={{ minHeight: 85 }}
                  {...regProfile("bio")}
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => setIsEditingProfile(false)}
                >
                  {t.profile.cancelBtn}
                </button>
                <button type="submit" className="btn-gold">
                  {t.common.saveChanges}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* МОДАЛКА РЕДАГУВАННЯ ОГОЛОШЕННЯ КНИГИ */}
      {editingBook && (
        <div className="modal-backdrop" onClick={() => setEditingBook(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{t.profile.editBookTitle}</h3>
              <button
                className="modal-close-btn"
                onClick={() => setEditingBook(null)}
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleBookEditSubmit(onSaveBookEdit)}
              style={{ display: "flex", flexDirection: "column", gap: 14 }}
            >
              <div className="form-group">
                <label>{t.publish.titleLabel.split("(")[0]}</label>
                <input
                  className="form-control"
                  {...regBook("title", { required: true })}
                />
              </div>

              <div className="form-group">
                <label>{t.publish.authorLabel}</label>
                <input
                  className="form-control"
                  {...regBook("author", { required: true })}
                />
              </div>

              <div className="auth-row-2col">
                <div className="form-group">
                  <label>{t.publish.locationLabel.split("(")[0]}</label>
                  <select
                    className="form-control city-select-control"
                    {...regBook("city", { required: true })}
                  >
                    {UKRAINE_CITIES.map((city) => (
                      <option key={city} value={city}>
                        {translateCity(city)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>{t.profile.bookStatusLabel}</label>
                  <select
                    className="form-control city-select-control"
                    {...regBook("status")}
                  >
                    <option value="active">{translateStatus("active")}</option>
                    <option value="reserved">{translateStatus("reserved")}</option>
                    <option value="completed">{translateStatus("completed")}</option>
                  </select>
                </div>
              </div>

              <div className="auth-row-2col">
                <div className="form-group">
                  <label>{t.publish.conditionLabel}</label>
                  <select
                    className="form-control city-select-control"
                    {...regBook("condition")}
                  >
                    {conditions.map((c) => (
                      <option key={c} value={c}>
                        {translateCondition(c)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>{t.publish.listingTypeLabel.split("(")[0]}</label>
                  <select
                    className="form-control city-select-control"
                    {...regBook("listingType")}
                  >
                    <option value="exchange">{t.publish.onlyExchange}</option>
                    <option value="sale">{t.publish.sale}</option>
                    <option value="both">{t.publish.both}</option>
                  </select>
                </div>
              </div>

              {watchedEditListingType !== "exchange" && (
                <div className="form-group">
                  <label>{t.publish.priceLabel}</label>
                  <input
                    type="number"
                    min={0}
                    className="form-control"
                    {...regBook("price")}
                  />
                </div>
              )}

              <div className="form-group">
                <label>{t.bookDetails.annotation}</label>
                <textarea
                  className="textarea-control"
                  style={{ minHeight: 85 }}
                  {...regBook("description", { required: true })}
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => setEditingBook(null)}
                >
                  {t.profile.cancelBtn}
                </button>
                <button type="submit" className="btn-gold">
                  {t.common.saveChanges}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

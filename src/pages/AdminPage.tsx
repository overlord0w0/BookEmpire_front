import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  MessageSquare,
  Search,
  Shield,
  Star,
  Trash2,
  Users,
} from "lucide-react";
import { useTranslation } from "../i18n/LanguageContext";
import { useAppSelector } from "../redux/store";
import { adminApiService } from "../services/api.services";
import { BookStatus, IAdminStats, IBook, IReview, IUser } from "../types";

export const AdminPage: React.FC = () => {
  const { t, translateCity, translateGenre, translateStatus } = useTranslation();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);

  const [activeTab, setActiveTab] = useState<"users" | "books" | "reviews">("users");
  const [stats, setStats] = useState<IAdminStats | null>(null);
  const [users, setUsers] = useState<IUser[]>([]);
  const [books, setBooks] = useState<IBook[]>([]);
  const [reviews, setReviews] = useState<IReview[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  const isAdmin = isAuthenticated && user?.role === "admin";

  const loadStats = async () => {
    const data = await adminApiService.getStats();
    setStats(data);
  };

  useEffect(() => {
    if (!isAdmin) {
      setLoading(false);
      return;
    }

    setLoading(true);
    Promise.all([
      adminApiService.getStats(),
      adminApiService.getUsers(),
      adminApiService.getBooks(),
      adminApiService.getReviews(),
    ])
      .then(([statsData, usersData, booksData, reviewsData]) => {
        setStats(statsData);
        setUsers(usersData);
        setBooks(booksData);
        setReviews(reviewsData);
      })
      .finally(() => setLoading(false));
  }, [isAdmin]);

  useEffect(() => {
    if (!isAdmin) return;
    const timer = setTimeout(async () => {
      if (activeTab === "users") {
        const res = await adminApiService.getUsers(searchQuery);
        setUsers(res);
      } else if (activeTab === "books") {
        const res = await adminApiService.getBooks(searchQuery);
        setBooks(res);
      }
    }, 280);
    return () => clearTimeout(timer);
  }, [searchQuery, activeTab, isAdmin]);

  const handleToggleRole = async (targetUser: IUser) => {
    const nextRole = targetUser.role === "admin" ? "user" : "admin";
    try {
      const updated = await adminApiService.updateUser(targetUser._id, {
        role: nextRole,
      });
      setUsers((prev) => prev.map((u) => (u._id === updated._id ? updated : u)));
    } catch (err: any) {
      alert(err.response?.data?.message || "Error");
    }
  };

  const handleVerifyUser = async (targetUser: IUser) => {
    const updated = await adminApiService.updateUser(targetUser._id, {
      isVerified: true,
    });
    setUsers((prev) => prev.map((u) => (u._id === updated._id ? updated : u)));
    loadStats();
  };

  const handleDeleteUser = async (targetUser: IUser) => {
    if (!window.confirm(t.admin.confirmDeleteUser)) return;
    try {
      await adminApiService.deleteUser(targetUser._id);
      setUsers((prev) => prev.filter((u) => u._id !== targetUser._id));
      setBooks((prev) => prev.filter((b) => b.owner?._id !== targetUser._id));
      loadStats();
    } catch (err: any) {
      alert(err.response?.data?.message || "Error");
    }
  };

  const handleBookStatusChange = async (bookId: string, status: BookStatus) => {
    const updated = await adminApiService.updateBookStatus(bookId, status);
    setBooks((prev) => prev.map((b) => (b._id === updated._id ? updated : b)));
    loadStats();
  };

  const handleDeleteBook = async (bookId: string) => {
    if (!window.confirm(t.admin.confirmDeleteBook)) return;
    await adminApiService.deleteBook(bookId);
    setBooks((prev) => prev.filter((b) => b._id !== bookId));
    loadStats();
  };

  const handleDeleteReview = async (reviewId: string) => {
    if (!window.confirm(t.admin.confirmDeleteReview)) return;
    await adminApiService.deleteReview(reviewId);
    setReviews((prev) => prev.filter((r) => r._id !== reviewId));
    loadStats();
  };

  if (!isAdmin) {
    return (
      <div className="main-container">
        <div className="empty-state-box" style={{ maxWidth: 520, margin: "48px auto" }}>
          <Shield size={48} color="var(--color-danger)" style={{ marginBottom: 14 }} />
          <h2 style={{ marginBottom: 10 }}>{t.admin.accessDeniedTitle}</h2>
          <p style={{ color: "var(--color-text-muted)", marginBottom: 20 }}>
            {t.admin.accessDeniedText}
          </p>
          <button className="btn-gold" onClick={() => navigate("/")}>
            {t.admin.goHome}
          </button>
        </div>
      </div>
    );
  }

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
        <span className="current">{t.admin.breadcrumb}</span>
      </div>

      <div className="admin-header">
        <div className="admin-header-title">
          <Shield size={28} color="var(--color-gold-btn)" />
          <div>
            <h1>{t.admin.title}</h1>
            <p>{t.admin.subtitle}</p>
          </div>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: 60 }}>{t.common.loading}</div>
      ) : (
        <>
          {/* 4 КАРТКИ СТАТИСТИКИ */}
          {stats && (
            <>
              <div className="admin-stats-grid">
                <div className="admin-stat-card">
                  <div className="admin-stat-icon">
                    <Users size={22} />
                  </div>
                  <div>
                    <div className="admin-stat-value">{stats.totalUsers}</div>
                    <div className="admin-stat-label">{t.admin.statUsers}</div>
                    <div className="admin-stat-sub">
                      {stats.verifiedUsers} {t.admin.statVerifiedSub}
                    </div>
                  </div>
                </div>

                <div className="admin-stat-card">
                  <div className="admin-stat-icon">
                    <BookOpen size={22} />
                  </div>
                  <div>
                    <div className="admin-stat-value">{stats.totalBooks}</div>
                    <div className="admin-stat-label">{t.admin.statBooks}</div>
                    <div className="admin-stat-sub">
                      {stats.activeBooks} {t.admin.statActiveSub}
                    </div>
                  </div>
                </div>

                <div className="admin-stat-card">
                  <div className="admin-stat-icon">
                    <Star size={22} />
                  </div>
                  <div>
                    <div className="admin-stat-value">{stats.totalReviews}</div>
                    <div className="admin-stat-label">{t.admin.statReviews}</div>
                  </div>
                </div>

                <div className="admin-stat-card">
                  <div className="admin-stat-icon">
                    <MessageSquare size={22} />
                  </div>
                  <div>
                    <div className="admin-stat-value">{stats.totalChats}</div>
                    <div className="admin-stat-label">{t.admin.statChats}</div>
                  </div>
                </div>
              </div>

              {/* Аналітика по містах і жанрах */}
              <div className="admin-breakdown-grid">
                <div className="admin-breakdown-card">
                  <h4>{t.admin.topCities}</h4>
                  <div className="admin-pills-wrap">
                    {stats.booksByCity.map((c) => (
                      <span key={c._id} className="price-pill">
                        {translateCity(c._id)}: {c.count}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="admin-breakdown-card">
                  <h4>{t.admin.topGenres}</h4>
                  <div className="admin-pills-wrap">
                    {stats.booksByGenre.map((g) => (
                      <span key={g._id} className="price-pill">
                        {translateGenre(g._id)}: {g.count}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ВКЛАДКИ + ПОШУК */}
          <div className="admin-toolbar">
            <div className="profile-tabs-row" style={{ marginBottom: 0 }}>
              <button
                className={`profile-tab-btn ${activeTab === "users" ? "active" : ""}`}
                onClick={() => {
                  setActiveTab("users");
                  setSearchQuery("");
                }}
              >
                {t.admin.tabUsers} ({users.length})
              </button>
              <button
                className={`profile-tab-btn ${activeTab === "books" ? "active" : ""}`}
                onClick={() => {
                  setActiveTab("books");
                  setSearchQuery("");
                }}
              >
                {t.admin.tabBooks} ({books.length})
              </button>
              <button
                className={`profile-tab-btn ${activeTab === "reviews" ? "active" : ""}`}
                onClick={() => {
                  setActiveTab("reviews");
                  setSearchQuery("");
                }}
              >
                {t.admin.tabReviews} ({reviews.length})
              </button>
            </div>

            {activeTab !== "reviews" && (
              <div className="admin-search-box">
                <Search size={16} color="var(--color-text-muted)" />
                <input
                  type="text"
                  placeholder={
                    activeTab === "users"
                      ? t.admin.searchUsersPlaceholder
                      : t.admin.searchBooksPlaceholder
                  }
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            )}
          </div>

          {/* ТАБЛИЦІ МОДЕРАЦІЇ */}
          <div className="admin-table-card">
            {activeTab === "users" && (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>{t.admin.colUser}</th>
                    <th>{t.admin.colCity}</th>
                    <th>{t.admin.colRole}</th>
                    <th>{t.admin.colVerified}</th>
                    <th>{t.admin.colRating}</th>
                    <th>{t.admin.colActions}</th>
                  </tr>
                </thead>
                <tbody>
                  {users.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ textAlign: "center", padding: 30 }}>
                        {t.admin.emptyList}
                      </td>
                    </tr>
                  ) : (
                    users.map((u) => (
                      <tr key={u._id}>
                        <td>
                          <div style={{ fontWeight: 600 }}>{u.name}</div>
                          <div style={{ fontSize: 12, color: "var(--color-text-muted)" }}>
                            {u.email}
                          </div>
                        </td>
                        <td>{translateCity(u.city)}</td>
                        <td>
                          <span
                            className={`role-badge ${
                              u.role === "admin" ? "role-admin" : "role-user"
                            }`}
                          >
                            {u.role.toUpperCase()}
                          </span>
                        </td>
                        <td>
                          {u.isVerified ? (
                            <span className="verified-pill" style={{ marginBottom: 0 }}>
                              <CheckCircle2 size={12} /> {t.admin.verifiedYes}
                            </span>
                          ) : (
                            <button
                              className="btn-outline"
                              style={{ padding: "4px 10px", fontSize: 12 }}
                              onClick={() => handleVerifyUser(u)}
                            >
                              {t.admin.verifyAction}
                            </button>
                          )}
                        </td>
                        <td>
                          ★ {u.rating || 0} ({u.reviewsCount})
                        </td>
                        <td>
                          <div className="admin-row-actions">
                            <button
                              className="icon-mini-btn"
                              title={t.profile.myAccount}
                              onClick={() => navigate(`/users/${u._id}`)}
                            >
                              <ExternalLink size={16} />
                            </button>
                            {u._id !== user?._id && (
                              <>
                                <button
                                  className="btn-outline"
                                  style={{ padding: "4px 9px", fontSize: 11.5 }}
                                  onClick={() => handleToggleRole(u)}
                                >
                                  {u.role === "admin" ? "→ USER" : "→ ADMIN"}
                                </button>
                                <button
                                  className="icon-mini-btn"
                                  title={t.common.delete}
                                  onClick={() => handleDeleteUser(u)}
                                >
                                  <Trash2 size={16} />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}

            {activeTab === "books" && (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>{t.admin.colBook}</th>
                    <th>{t.admin.colOwner}</th>
                    <th>{t.admin.colCity}</th>
                    <th>{t.admin.colPrice}</th>
                    <th>{t.admin.colStatus}</th>
                    <th>{t.admin.colActions}</th>
                  </tr>
                </thead>
                <tbody>
                  {books.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ textAlign: "center", padding: 30 }}>
                        {t.admin.emptyList}
                      </td>
                    </tr>
                  ) : (
                    books.map((b) => (
                      <tr key={b._id}>
                        <td>
                          <div style={{ fontWeight: 600 }}>{b.title}</div>
                          <div style={{ fontSize: 12, color: "var(--color-text-muted)" }}>
                            {b.author} • {translateGenre(b.genre)}
                          </div>
                        </td>
                        <td>
                          <div>{b.owner?.name || "—"}</div>
                          <div style={{ fontSize: 11.5, color: "var(--color-text-muted)" }}>
                            {b.owner?.email}
                          </div>
                        </td>
                        <td>{translateCity(b.city)}</td>
                        <td>
                          <span className="price-pill">
                            {b.listingType === "exchange"
                              ? t.common.exchange
                              : `${b.price} ${t.common.currency}`}
                          </span>
                        </td>
                        <td>
                          <select
                            className="form-control city-select-control"
                            style={{ padding: "5px 8px", fontSize: 12.5, minWidth: 130 }}
                            value={b.status}
                            onChange={(e) =>
                              handleBookStatusChange(b._id, e.target.value as BookStatus)
                            }
                          >
                            <option value="active">{translateStatus("active")}</option>
                            <option value="reserved">{translateStatus("reserved")}</option>
                            <option value="completed">{translateStatus("completed")}</option>
                          </select>
                        </td>
                        <td>
                          <div className="admin-row-actions">
                            <button
                              className="icon-mini-btn"
                              onClick={() => navigate(`/books/${b._id}`)}
                            >
                              <ExternalLink size={16} />
                            </button>
                            <button
                              className="icon-mini-btn"
                              title={t.common.delete}
                              onClick={() => handleDeleteBook(b._id)}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}

            {activeTab === "reviews" && (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>{t.admin.colAuthor}</th>
                    <th>{t.admin.colTarget}</th>
                    <th>{t.admin.colRating}</th>
                    <th>{t.admin.colComment}</th>
                    <th>{t.admin.colActions}</th>
                  </tr>
                </thead>
                <tbody>
                  {reviews.length === 0 ? (
                    <tr>
                      <td colSpan={5} style={{ textAlign: "center", padding: 30 }}>
                        {t.admin.emptyList}
                      </td>
                    </tr>
                  ) : (
                    reviews.map((r) => (
                      <tr key={r._id}>
                        <td style={{ fontWeight: 600 }}>
                          {(r.author as any)?.name || "—"}
                        </td>
                        <td>{(r.targetUser as any)?.name || "—"}</td>
                        <td>
                          <span className="stars-row">
                            {Array.from({ length: r.rating }).map((_, i) => (
                              <Star key={i} size={13} fill="#ffcf10" stroke="#ffcf10" />
                            ))}
                          </span>
                        </td>
                        <td style={{ maxWidth: 380 }}>“{r.comment}”</td>
                        <td>
                          <button
                            className="icon-mini-btn"
                            title={t.common.delete}
                            onClick={() => handleDeleteReview(r._id)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </div>
  );
};

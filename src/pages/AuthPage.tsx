import React, { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import {
  Calendar,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MapPin,
  Phone,
  User as UserIcon,
} from "lucide-react";
import { UKRAINE_CITIES } from "../constants/cities";
import { useTranslation } from "../i18n/LanguageContext";
import {
  clearAuthError,
  loginThunk,
  registerThunk,
  setPendingEmail,
  verifyEmailThunk,
} from "../redux/slices/authSlice";
import { useAppDispatch, useAppSelector } from "../redux/store";
import { authApiService } from "../services/api.services";

export const AuthPage: React.FC = () => {
  const { t, translateCity } = useTranslation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const { loading, error, pendingVerificationEmail, devCodeHint } =
    useAppSelector((state) => state.auth);

  const [mode, setMode] = useState<"login" | "register" | "verify">("login");
  const [digits, setDigits] = useState<string[]>(["", "", "", ""]);
  const [localHint, setLocalHint] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  const {
    register: regLogin,
    handleSubmit: handleLoginSubmit,
    formState: { errors: loginErrors },
  } = useForm<{ email: string; password: string }>({
    defaultValues: {
      email: "alex@bookempire.ua",
      password: "password123",
    },
  });

  const {
    register: regSignup,
    handleSubmit: handleSignupSubmit,
    formState: { errors: signupErrors },
  } = useForm<{
    name: string;
    email: string;
    password: string;
    city: string;
    age: string;
    phone: string;
  }>({
    defaultValues: {
      name: "",
      email: "",
      password: "",
      city: "",
      age: "",
      phone: "+380",
    },
  });

  const onLogin = async (values: { email: string; password: string }) => {
    const res = await dispatch(loginThunk(values));
    if (loginThunk.fulfilled.match(res)) {
      navigate("/profile");
    }
  };

  const onRegister = async (values: {
    name: string;
    email: string;
    password: string;
    city: string;
    age: string;
    phone: string;
  }) => {
    const res = await dispatch(
      registerThunk({
        name: values.name,
        email: values.email,
        password: values.password,
        city: values.city,
        age: values.age ? Number(values.age) : undefined,
        phone: values.phone,
      })
    );
    if (registerThunk.fulfilled.match(res)) {
      setMode("verify");
      if (res.payload.devVerificationCode) {
        setDigits(res.payload.devVerificationCode.split(""));
      } else {
        setDigits(["", "", "", ""]);
      }
    }
  };

  const handleDigitChange = (index: number, val: string) => {
    const onlyDigits = val.replace(/\D/g, "");
    if (onlyDigits.length > 1) {
      const pasted = onlyDigits.slice(0, 4).split("");
      const next = ["", "", "", ""];
      pasted.forEach((ch, idx) => {
        next[idx] = ch;
      });
      setDigits(next);
      otpRefs.current[Math.min(pasted.length, 3)]?.focus();
      return;
    }

    const next = [...digits];
    next[index] = onlyDigits;
    setDigits(next);
    if (onlyDigits && index < 3) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleDigitKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const onVerify4Digits = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = digits.join("");
    if (code.length !== 4 || !pendingVerificationEmail) return;

    const res = await dispatch(
      verifyEmailThunk({ email: pendingVerificationEmail, code })
    );
    if (verifyEmailThunk.fulfilled.match(res)) {
      navigate("/profile");
    }
  };

  const handleResendCode = async () => {
    if (!pendingVerificationEmail) return;
    const res = await authApiService.resendCode(pendingVerificationEmail);
    setLocalHint(res.devVerificationCode || null);
    if (res.devVerificationCode) {
      setDigits(res.devVerificationCode.split(""));
    } else {
      setDigits(["", "", "", ""]);
    }
  };

  const handleBackToRegister = () => {
    dispatch(clearAuthError());
    dispatch(setPendingEmail(null));
    setDigits(["", "", "", ""]);
    setLocalHint(null);
    setMode("register");
  };

  return (
    <div className="main-container">
      <div className="auth-page-shell">
        <div className="auth-card-container">
          {mode !== "verify" && !pendingVerificationEmail ? (
            <>
              <div className="auth-tabs-switcher">
                <button
                  type="button"
                  className={`auth-tab-pill ${mode === "login" ? "active" : ""}`}
                  onClick={() => {
                    dispatch(clearAuthError());
                    setMode("login");
                  }}
                >
                  {t.auth.loginTab}
                </button>
                <button
                  type="button"
                  className={`auth-tab-pill ${
                    mode === "register" ? "active" : ""
                  }`}
                  onClick={() => {
                    dispatch(clearAuthError());
                    setMode("register");
                  }}
                >
                  {t.auth.registerTab}
                </button>
              </div>

              {error && <div className="auth-error-alert">{error}</div>}

              {mode === "login" ? (
                <form
                  onSubmit={handleLoginSubmit(onLogin)}
                  style={{ display: "flex", flexDirection: "column", gap: 16 }}
                >
                  <div className="auth-header-block">
                    <h2>{t.auth.welcomeTitle}</h2>
                    <p>{t.auth.welcomeSubtitle}</p>
                  </div>

                  <div className="auth-demo-box">
                    {t.auth.demoHint}{" "}
                    <strong>alex@bookempire.ua / password123</strong>
                  </div>

                  <div className="form-group">
                    <label>{t.auth.emailLabel}</label>
                    <div className="input-with-icon">
                      <Mail size={16} className="input-left-icon" />
                      <input
                        type="email"
                        className="form-control"
                        {...regLogin("email", { required: t.auth.emailRequired })}
                      />
                    </div>
                    {loginErrors.email && (
                      <span className="form-error-text">
                        {loginErrors.email.message}
                      </span>
                    )}
                  </div>

                  <div className="form-group">
                    <label>{t.auth.passwordLabel}</label>
                    <div className="input-with-icon">
                      <Lock size={16} className="input-left-icon" />
                      <input
                        type={showPassword ? "text" : "password"}
                        className="form-control"
                        {...regLogin("password", {
                          required: t.auth.passwordRequired,
                        })}
                      />
                      <button
                        type="button"
                        className="password-toggle-btn"
                        onClick={() => setShowPassword((prev) => !prev)}
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                    {loginErrors.password && (
                      <span className="form-error-text">
                        {loginErrors.password.message}
                      </span>
                    )}
                  </div>

                  <button type="submit" className="btn-gold" disabled={loading}>
                    {loading ? t.auth.loggingIn : t.auth.loginBtn}
                  </button>
                </form>
              ) : (
                <form
                  onSubmit={handleSignupSubmit(onRegister)}
                  style={{ display: "flex", flexDirection: "column", gap: 15 }}
                >
                  <div className="auth-header-block">
                    <h2>{t.auth.registerTitle}</h2>
                    <p>
                      {t.auth.registerSubtitle}{" "}
                      <strong>{t.auth.fourDigitHighlight}</strong>.
                    </p>
                  </div>

                  <div className="form-group">
                    <label>{t.auth.nameLabel}</label>
                    <div className="input-with-icon">
                      <UserIcon size={16} className="input-left-icon" />
                      <input
                        type="text"
                        className="form-control"
                        placeholder="SofiaRomaniv13"
                        {...regSignup("name", {
                          required: t.auth.nameRequired,
                          minLength: { value: 2, message: t.auth.nameMin },
                        })}
                      />
                    </div>
                    {signupErrors.name && (
                      <span className="form-error-text">
                        {signupErrors.name.message}
                      </span>
                    )}
                  </div>

                  <div className="form-group">
                    <label>{t.auth.emailLabel}</label>
                    <div className="input-with-icon">
                      <Mail size={16} className="input-left-icon" />
                      <input
                        type="email"
                        className="form-control"
                        placeholder="reader@gmail.com"
                        {...regSignup("email", { required: t.auth.emailRequired })}
                      />
                    </div>
                    {signupErrors.email && (
                      <span className="form-error-text">
                        {signupErrors.email.message}
                      </span>
                    )}
                  </div>

                  {/* Випадаючий список реальних міст України + Вік поруч */}
                  <div className="auth-row-2col">
                    <div className="form-group">
                      <label>{t.auth.cityLabel}</label>
                      <div className="input-with-icon">
                        <MapPin size={16} className="input-left-icon" />
                        <select
                          className="form-control city-select-control"
                          {...regSignup("city", {
                            required: t.auth.cityRequired,
                          })}
                        >
                          <option value="">{t.auth.citySelectPlaceholder}</option>
                          {UKRAINE_CITIES.map((city) => (
                            <option key={city} value={city}>
                              {translateCity(city)}
                            </option>
                          ))}
                        </select>
                      </div>
                      {signupErrors.city && (
                        <span className="form-error-text">
                          {signupErrors.city.message}
                        </span>
                      )}
                    </div>

                    <div className="form-group">
                      <label>{t.auth.ageLabel}</label>
                      <div className="input-with-icon">
                        <Calendar size={16} className="input-left-icon" />
                        <input
                          type="number"
                          min={10}
                          max={120}
                          className="form-control"
                          placeholder={t.auth.agePlaceholder}
                          {...regSignup("age")}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="form-group">
                    <label>{t.auth.phoneLabel}</label>
                    <div className="input-with-icon">
                      <Phone size={16} className="input-left-icon" />
                      <input
                        type="text"
                        className="form-control"
                        {...regSignup("phone")}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>{t.auth.passwordRegisterLabel}</label>
                    <div className="input-with-icon">
                      <Lock size={16} className="input-left-icon" />
                      <input
                        type={showPassword ? "text" : "password"}
                        className="form-control"
                        {...regSignup("password", {
                          required: t.auth.passwordRequired,
                          minLength: { value: 6, message: t.auth.passwordMin },
                        })}
                      />
                      <button
                        type="button"
                        className="password-toggle-btn"
                        onClick={() => setShowPassword((prev) => !prev)}
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                    {signupErrors.password && (
                      <span className="form-error-text">
                        {signupErrors.password.message}
                      </span>
                    )}
                  </div>

                  <button type="submit" className="btn-gold" disabled={loading}>
                    {loading ? t.auth.sendingCode : t.auth.registerBtn}
                  </button>
                </form>
              )}
            </>
          ) : (
            <form onSubmit={onVerify4Digits} style={{ textAlign: "center" }}>
              <h2 style={{ fontSize: 22, marginBottom: 10 }}>
                {t.auth.verifyTitle}
              </h2>
              <p style={{ fontSize: 14, color: "#6e6a64", marginBottom: 16 }}>
                {t.auth.verifySubtitlePrefix}{" "}
                <strong>{pendingVerificationEmail}</strong>.{" "}
                {t.auth.verifySubtitleSuffix}
              </p>

              {(devCodeHint || localHint) && (
                <div className="dev-code-banner">
                  💡 <strong>{t.auth.devCodeLabel}</strong>{" "}
                  <span style={{ fontSize: 18, fontWeight: 800, color: "#724108" }}>
                    {localHint || devCodeHint}
                  </span>
                </div>
              )}

              {error && <div className="auth-error-alert">{error}</div>}

              <div className="otp-digits-row">
                {digits.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => {
                      otpRefs.current[index] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    className="otp-digit-input"
                    value={digit}
                    onChange={(e) => handleDigitChange(index, e.target.value)}
                    onKeyDown={(e) => handleDigitKeyDown(index, e)}
                  />
                ))}
              </div>

              <button
                type="submit"
                className="btn-gold"
                style={{ width: "100%", marginBottom: 12 }}
                disabled={loading || digits.join("").length !== 4}
              >
                {loading ? t.auth.verifying : t.auth.verifyBtn}
              </button>

              <button
                type="button"
                className="btn-outline"
                style={{ width: "100%", marginBottom: 10 }}
                onClick={handleResendCode}
              >
                {t.auth.resendBtn}
              </button>

              <button
                type="button"
                className="category-link-btn"
                style={{ marginTop: 6, color: "#724108" }}
                onClick={handleBackToRegister}
              >
                {t.auth.backToRegister}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

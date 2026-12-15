import React, { useState } from 'react';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Languages, ArrowLeft, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { usePreferences } from '../../context/PreferencesContext';
import { AuthCornerIllustration, ClarityLogo } from '../../components/illustrations/EditorialIllustrations';
import './Auth.css';

const Login = () => {
  const navigate = useNavigate();
  const { loginUser, loginAsGuest } = useAuth();
  const { language, isRTL, toggleLanguage, t } = useLanguage();
  const { syncWithServer } = usePreferences();

  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');

  const loginSchema = Yup.object({
    email: Yup.string()
      .email(t('auth.validation.emailInvalid'))
      .required(t('auth.validation.emailRequired')),
    password: Yup.string()
      .min(6, t('auth.validation.passwordMin'))
      .required(t('auth.validation.passwordRequired')),
  });

  const handleSubmit = async (values, { setSubmitting }) => {
    setServerError('');
    const result = await loginUser(values);
    setSubmitting(false);

    if (result.ok) {
      await syncWithServer();
      navigate('/home');
    } else {
      setServerError(result.error);
    }
  };

  const handleGuest = () => {
    loginAsGuest();
    navigate('/home');
  };

  const BackIcon = isRTL ? ArrowRight : ArrowLeft;

  return (
    <div className="auth-page">
      <header className="auth-topbar d-flex align-items-center justify-content-between w-100">
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate('/welcome')}>
          <BackIcon size={16} aria-hidden="true" />
          <span>{t('common.back')}</span>
        </button>

        <button type="button" className="welcome-chip-btn" onClick={toggleLanguage}>
          <Languages size={16} aria-hidden="true" />
          <span>{language === 'en' ? t('common.arabic') : t('common.english')}</span>
        </button>
      </header>

      <main className="auth-stage">
        <div className="auth-card editorial-card">
          <div className="auth-illustration-col">
            <AuthCornerIllustration className="auth-svg" />
          </div>

          <div className="auth-form-col">
            <div className="auth-brand-row">
              <ClarityLogo size={36} />
              <span>{t('brand.name')}</span>
            </div>

            <h1>{t('auth.loginTitle')}</h1>
            <p className="auth-subtitle">{t('auth.loginSubtitle')}</p>

            {serverError && (
              <div className="alert-banner alert-error" role="alert" style={{ marginBottom: '1rem' }}>
                {serverError}
              </div>
            )}

            <Formik
              initialValues={{ email: '', password: '' }}
              validationSchema={loginSchema}
              onSubmit={handleSubmit}
            >
              {({ values, errors, touched, handleChange, handleBlur, handleSubmit: submitForm, isSubmitting }) => (
                <form className="auth-form" onSubmit={submitForm} noValidate>
                  <div className="form-group">
                    <label htmlFor="login-email" className="form-label">
                      {t('auth.email')}
                    </label>
                    <input
                      id="login-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      className="form-input"
                      placeholder={t('auth.emailPlaceholder')}
                      value={values.email}
                      onChange={handleChange}
                      onBlur={handleBlur}
                    />
                    {touched.email && errors.email && <p className="form-error">{errors.email}</p>}
                  </div>

                  <div className="form-group">
                    <label htmlFor="login-password" className="form-label">
                      {t('auth.password')}
                    </label>
                    <div className="password-input-wrap">
                      <input
                        id="login-password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        className="form-input"
                        placeholder={t('auth.passwordPlaceholder')}
                        value={values.password}
                        onChange={handleChange}
                        onBlur={handleBlur}
                      />
                      <button
                        type="button"
                        className="password-eye-btn"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                    {touched.password && errors.password && <p className="form-error">{errors.password}</p>}
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary btn-full-width"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? t('auth.signingIn') : t('common.signIn')}
                  </button>
                </form>
              )}
            </Formik>

            <div className="auth-switch-row">
              <span>{t('auth.noAccount')} </span>
              <Link to="/signup">{t('common.signUp')}</Link>
            </div>

            <div className="auth-guest-divider">
              <span>{t('auth.guestAlternative')}</span>
            </div>

            <button type="button" className="btn btn-outline btn-full-width" onClick={handleGuest}>
              {t('common.continueAsGuest')}
            </button>

            <p className="auth-backend-note">{t('auth.backendNotice')}</p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Login;

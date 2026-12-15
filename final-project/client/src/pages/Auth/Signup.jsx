import React, { useState } from 'react';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Languages, ArrowLeft, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { usePreferences } from '../../context/PreferencesContext';
import { toBackendPreferences } from '../../services/preferencesAdapter';
import { AuthCornerIllustration, ClarityLogo } from '../../components/illustrations/EditorialIllustrations';
import './Auth.css';

const Signup = () => {
  const navigate = useNavigate();
  const { registerUser, loginAsGuest } = useAuth();
  const { language, isRTL, toggleLanguage, t } = useLanguage();
  const { preferences, backendMeta, applyServerPreferences } = usePreferences();

  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');

  const signupSchema = Yup.object({
    fullName: Yup.string()
      .min(2, t('auth.validation.nameMin'))
      .required(t('auth.validation.nameRequired')),
    email: Yup.string()
      .email(t('auth.validation.emailInvalid'))
      .required(t('auth.validation.emailRequired')),
    password: Yup.string()
      .min(8, t('auth.validation.passwordMin'))
      .required(t('auth.validation.passwordRequired')),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref('password'), null], t('auth.validation.passwordsMatch'))
      .required(t('auth.validation.confirmRequired')),
  });

  const handleSubmit = async (values, { setSubmitting }) => {
    setServerError('');
    const result = await registerUser({
      fullName: values.fullName,
      email: values.email,
      password: values.password,
      preferences: toBackendPreferences(preferences, { ...backendMeta, language }),
    });
    setSubmitting(false);

    if (result.ok) {
      if (result.user?.preferences) {
        applyServerPreferences(result.user.preferences);
      }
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

            <h1>{t('auth.signupTitle')}</h1>
            <p className="auth-subtitle">{t('auth.signupSubtitle')}</p>

            {serverError && (
              <div className="alert-banner alert-error" role="alert" style={{ marginBottom: '1rem' }}>
                {serverError}
              </div>
            )}

            <Formik
              initialValues={{ fullName: '', email: '', password: '', confirmPassword: '' }}
              validationSchema={signupSchema}
              onSubmit={handleSubmit}
            >
              {({ values, errors, touched, handleChange, handleBlur, handleSubmit: submitForm, isSubmitting }) => (
                <form className="auth-form" onSubmit={submitForm} noValidate>
                  <div className="form-group">
                    <label htmlFor="signup-name" className="form-label">
                      {t('auth.fullName')}
                    </label>
                    <input
                      id="signup-name"
                      name="fullName"
                      type="text"
                      autoComplete="name"
                      className="form-input"
                      placeholder={t('auth.fullNamePlaceholder')}
                      value={values.fullName}
                      onChange={handleChange}
                      onBlur={handleBlur}
                    />
                    {touched.fullName && errors.fullName && <p className="form-error">{errors.fullName}</p>}
                  </div>

                  <div className="form-group">
                    <label htmlFor="signup-email" className="form-label">
                      {t('auth.email')}
                    </label>
                    <input
                      id="signup-email"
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
                    <label htmlFor="signup-password" className="form-label">
                      {t('auth.password')}
                    </label>
                    <div className="password-input-wrap">
                      <input
                        id="signup-password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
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

                  <div className="form-group">
                    <label htmlFor="signup-confirm" className="form-label">
                      {t('auth.confirmPassword')}
                    </label>
                    <input
                      id="signup-confirm"
                      name="confirmPassword"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      className="form-input"
                      placeholder={t('auth.confirmPasswordPlaceholder')}
                      value={values.confirmPassword}
                      onChange={handleChange}
                      onBlur={handleBlur}
                    />
                    {touched.confirmPassword && errors.confirmPassword && (
                      <p className="form-error">{errors.confirmPassword}</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary btn-full-width"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? t('auth.creatingAccount') : t('common.signUp')}
                  </button>
                </form>
              )}
            </Formik>

            <div className="auth-switch-row">
              <span>{t('auth.hasAccount')} </span>
              <Link to="/login">{t('common.signIn')}</Link>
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

export default Signup;

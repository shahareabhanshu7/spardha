import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  UserCheck,
  ShieldCheck,
  User as UserIcon,
  Building2,
  CheckCircle2,
  LogIn,
  Mail,
  Phone,
  Eye,
  EyeOff,
  KeyRound,
  ArrowLeft,
  Lock,
  RotateCcw,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types';
import { STATES_LIST, getCitiesForState } from '../../data/indianLocations';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  message?: string;
}

export const LoginModal: React.FC<LoginModalProps> = React.memo(({ isOpen, onClose, message }) => {
  const { registerUser, login, resetPassword } = useAuth();
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [registerRole, setRegisterRole] = useState<UserRole>('athlete');
  const [loginRole, setLoginRole] = useState<UserRole>('athlete');
  const [authMethod, setAuthMethod] = useState<'email' | 'mobile'>('email');

  const transitionTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Clear timers on unmount
  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) clearTimeout(transitionTimerRef.current);
    };
  }, []);

  // Input field references for instant refocusing on error/clearing
  const loginPasswordInputRef = useRef<HTMLInputElement>(null);
  const registerPasswordInputRef = useRef<HTMLInputElement>(null);
  const registerConfirmPasswordInputRef = useRef<HTMLInputElement>(null);
  const resetNewPasswordInputRef = useRef<HTMLInputElement>(null);
  const resetConfirmPasswordInputRef = useRef<HTMLInputElement>(null);

  // Visibility toggle states
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [showRegisterConfirmPassword, setShowRegisterConfirmPassword] = useState(false);
  const [showResetNewPassword, setShowResetNewPassword] = useState(false);
  const [showResetConfirmPassword, setShowResetConfirmPassword] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [mobileNumber, setMobileNumber] = useState('');
  const [password, setPassword] = useState('');
  const [registerConfirmPassword, setRegisterConfirmPassword] = useState('');
  const [selectedState, setSelectedState] = useState('');
  const [city, setCity] = useState('');
  const [phone, setPhone] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginSuccess, setLoginSuccess] = useState('');

  // Password Reset state
  const [resetIdentifier, setResetIdentifier] = useState('');
  const [resetNewPassword, setResetNewPassword] = useState('');
  const [resetConfirmPasswordState, setResetConfirmPasswordState] = useState('');
  const [resetError, setResetError] = useState('');
  const [resetSuccess, setResetSuccess] = useState('');
  const [isResetting, setIsResetting] = useState(false);

  const handleStateChange = (newState: string) => {
    setSelectedState(newState);
    setCity('');
  };

  if (!isOpen) return null;

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoginSuccess('');

    if (!name.trim() || !password) {
      setLoginError('Please fill in all required fields.');
      return;
    }

    if (password.length < 6) {
      setPassword('');
      setRegisterConfirmPassword('');
      registerPasswordInputRef.current?.focus();
      setLoginError('Password must be at least 6 characters long.');
      return;
    }

    if (registerConfirmPassword && password !== registerConfirmPassword) {
      setPassword('');
      setRegisterConfirmPassword('');
      registerPasswordInputRef.current?.focus();
      setLoginError('Passwords do not match. Please re-enter your password.');
      return;
    }

    if (!email || !email.includes('@')) {
      setLoginError('Please enter a valid email address.');
      return;
    }

    if (!selectedState || !city) {
      setLoginError('Please select both your State / UT and City / Location.');
      return;
    }

    // Create account with selected role
    const finalRole = registerRole;

    if (finalRole === 'organizer' && !organizationName.trim()) {
      setLoginError('Please enter your Organization or Sports Club name.');
      return;
    }

    const user = await registerUser({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim() || undefined,
      password,
      role: finalRole,
      isVerified: finalRole === 'organizer' ? false : undefined,
      state: selectedState,
      city: city.trim(),
      organizationName: finalRole === 'organizer' ? organizationName.trim() : undefined,
      avatar: `https://images.unsplash.com/photo-${finalRole === 'organizer' ? '1507003211169-0a1dd7228f2d' : '1534528741775-53994a69daeb'}?auto=format&fit=crop&q=80&w=300`,
    });

    if (user) {
      onClose();
    } else {
      // Auto-clear password on registration failure
      setPassword('');
      setRegisterConfirmPassword('');
      registerPasswordInputRef.current?.focus();
      setLoginError('Registration failed. Please check your details and try again.');
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoginSuccess('');

    let identifier = '';

    if (authMethod === 'email') {
      if (!email.trim()) {
        setLoginError('Please enter your email address.');
        return;
      }
      identifier = email.trim();
    } else {
      const cleanDigits = mobileNumber.replace(/\D/g, '');
      if (!cleanDigits || cleanDigits.length < 10) {
        setLoginError('Please enter a valid 10-digit mobile number.');
        return;
      }
      identifier = `${countryCode} ${cleanDigits}`;
    }

    if (!password) {
      setLoginError('Please enter your password.');
      loginPasswordInputRef.current?.focus();
      return;
    }

    const res = await login(identifier, password, loginRole);
    if (res.success) {
      onClose();
    } else {
      // AUTOMATIC CLEARING ON INCORRECT PASSWORD:
      // Clear password field immediately and focus for fast re-entry
      setPassword('');
      loginPasswordInputRef.current?.focus();
      setLoginError(
        res.error ||
          (authMethod === 'email'
            ? 'Invalid email address or password. Please re-enter your password.'
            : 'Invalid mobile number or password. Please re-enter your password.')
      );
    }
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError('');
    setResetSuccess('');

    const cleanIdent = resetIdentifier.trim();
    if (!cleanIdent) {
      setResetError('Please enter your registered email address or mobile number.');
      return;
    }

    if (!resetNewPassword || resetNewPassword.length < 6) {
      // Auto-clear on validation error
      setResetNewPassword('');
      setResetConfirmPasswordState('');
      resetNewPasswordInputRef.current?.focus();
      setResetError('New password must be at least 6 characters long.');
      return;
    }

    if (resetNewPassword !== resetConfirmPasswordState) {
      // Auto-clear on mismatch
      setResetNewPassword('');
      setResetConfirmPasswordState('');
      resetNewPasswordInputRef.current?.focus();
      setResetError('New passwords do not match. Please re-enter.');
      return;
    }

    try {
      setIsResetting(true);
      const res = await resetPassword(cleanIdent, resetNewPassword);
      if (res.success) {
        setResetSuccess('Password reset successfully! You can now log in with your new credentials.');
        // Set email or mobile in login form for seamless switch
        if (cleanIdent.includes('@')) {
          setEmail(cleanIdent);
          setAuthMethod('email');
        } else {
          setMobileNumber(cleanIdent.replace(/\D/g, '').slice(-10));
          setAuthMethod('mobile');
        }
        setResetNewPassword('');
        setResetConfirmPasswordState('');
        if (transitionTimerRef.current) clearTimeout(transitionTimerRef.current);
        transitionTimerRef.current = setTimeout(() => {
          setMode('login');
          setLoginSuccess('Password updated successfully! Please enter your new password to log in.');
          setLoginError('');
        }, 1200);
      } else {
        // Auto-clear on failure
        setResetNewPassword('');
        setResetConfirmPasswordState('');
        resetNewPasswordInputRef.current?.focus();
        setResetError(res.error || 'Failed to reset password. Please check your identifier and try again.');
      }
    } finally {
      setIsResetting(false);
    }
  };

  const renderAuthMethodToggle = () => (
    <div className="flex items-center justify-between mb-2">
      <span className="text-xs font-semibold text-slate-300">Login Method</span>
      <div className="inline-flex rounded-lg bg-slate-950 p-0.5 border border-blue-900/40 text-xs">
        <button
          type="button"
          onClick={() => {
            setAuthMethod('email');
            setLoginError('');
          }}
          className={`px-2.5 py-1 rounded-md font-semibold flex items-center gap-1.5 transition-all text-xs cursor-pointer ${
            authMethod === 'email'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Mail className="w-3.5 h-3.5" /> Email
        </button>
        <button
          type="button"
          onClick={() => {
            setAuthMethod('mobile');
            setLoginError('');
          }}
          className={`px-2.5 py-1 rounded-md font-semibold flex items-center gap-1.5 transition-all text-xs cursor-pointer ${
            authMethod === 'mobile'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Phone className="w-3.5 h-3.5" /> Mobile Number
        </button>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-fade-in">
      <div className="bg-slate-900 rounded-2xl max-w-lg w-full max-h-[88vh] flex flex-col shadow-2xl border border-blue-900/40 overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-slate-950 text-white flex items-center justify-between shrink-0 border-b border-blue-900/40">
          <div>
            <h3 className="font-bold text-lg flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
              Spardha Account
            </h3>
            <p className="text-xs text-blue-200/80">
              Access role-restricted portals for Athletes & Organizers
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {message && (
          <div className="bg-blue-950 border-b border-blue-900/50 p-3 text-center shrink-0">
            <p className="text-sm font-semibold text-cyan-300">{message}</p>
          </div>
        )}

        {/* Tab Navigation (Login vs Register vs Reset) */}
        <div className="flex border-b border-blue-900/40 bg-slate-950 shrink-0">
          <button
            id="auth-tab-register"
            onClick={() => {
              setMode('register');
              setLoginError('');
              setLoginSuccess('');
            }}
            className={`flex-1 py-3 text-xs font-bold text-center border-b-2 transition-colors cursor-pointer ${
              mode === 'register'
                ? 'border-cyan-400 text-cyan-300 bg-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Create New Account
          </button>
          <button
            id="auth-tab-login"
            onClick={() => {
              setMode('login');
              setLoginError('');
              setLoginSuccess('');
            }}
            className={`flex-1 py-3 text-xs font-bold text-center border-b-2 transition-colors cursor-pointer ${
              mode === 'login'
                ? 'border-cyan-400 text-cyan-300 bg-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Log In
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 pb-10">
          {mode === 'forgot' ? (
            /* RESET PASSWORD VIEW */
            <form onSubmit={handleResetSubmit} className="space-y-4 animate-fade-in">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setResetError('');
                    setResetSuccess('');
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-cyan-300 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to Log In
                </button>
                <span className="text-[11px] font-semibold text-cyan-300 bg-blue-950 border border-blue-800/60 px-2.5 py-1 rounded-full">
                  Password Recovery
                </span>
              </div>

              <div>
                <h4 className="text-sm font-bold text-slate-100">Reset Account Password</h4>
                <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                  Enter your registered Email or Mobile Number along with your new password.
                </p>
              </div>

              {resetError && (
                <div
                  id="reset-password-error"
                  className="p-3 bg-rose-950/60 border border-rose-900/60 text-rose-300 rounded-xl text-xs font-medium leading-relaxed animate-fade-in"
                >
                  {resetError}
                </div>
              )}

              {resetSuccess && (
                <div
                  id="reset-password-success"
                  className="p-3 bg-emerald-950 border border-emerald-800/60 text-emerald-300 rounded-xl text-xs font-medium leading-relaxed flex items-center gap-2 animate-fade-in"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{resetSuccess}</span>
                </div>
              )}

              <div className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Registered Email or Phone *
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input
                      id="reset-identifier-input"
                      type="text"
                      required
                      value={resetIdentifier}
                      onChange={(e) => setResetIdentifier(e.target.value)}
                      placeholder="e.g. athlete@spardha.in or +91 98765 43210"
                      className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-blue-900/50 rounded-xl text-xs text-slate-100 placeholder:text-slate-500 font-medium focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 focus:outline-hidden"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    New Password * (Min. 6 chars)
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input
                      id="reset-new-password-input"
                      ref={resetNewPasswordInputRef}
                      type={showResetNewPassword ? 'text' : 'password'}
                      required
                      value={resetNewPassword}
                      onChange={(e) => setResetNewPassword(e.target.value)}
                      placeholder="Enter new password"
                      className="w-full pl-9 pr-10 py-2 bg-slate-950 border border-blue-900/50 rounded-xl text-xs text-slate-100 placeholder:text-slate-500 font-medium focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 focus:outline-hidden"
                    />
                    <button
                      id="toggle-reset-new-password-visibility"
                      type="button"
                      onClick={() => setShowResetNewPassword(!showResetNewPassword)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 p-1 rounded-md transition-colors focus:outline-hidden cursor-pointer"
                      title={showResetNewPassword ? 'Hide password' : 'Show password'}
                      aria-label={showResetNewPassword ? 'Hide password' : 'Show password'}
                    >
                      {showResetNewPassword ? (
                        <EyeOff className="w-4 h-4 text-slate-300" />
                      ) : (
                        <Eye className="w-4 h-4 text-slate-500" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Confirm New Password *
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input
                      id="reset-confirm-password-input"
                      ref={resetConfirmPasswordInputRef}
                      type={showResetConfirmPassword ? 'text' : 'password'}
                      required
                      value={resetConfirmPasswordState}
                      onChange={(e) => setResetConfirmPasswordState(e.target.value)}
                      placeholder="Confirm new password"
                      className="w-full pl-9 pr-10 py-2 bg-slate-950 border border-blue-900/50 rounded-xl text-xs text-slate-100 placeholder:text-slate-500 font-medium focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 focus:outline-hidden"
                    />
                    <button
                      id="toggle-reset-confirm-password-visibility"
                      type="button"
                      onClick={() => setShowResetConfirmPassword(!showResetConfirmPassword)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 p-1 rounded-md transition-colors focus:outline-hidden cursor-pointer"
                      title={showResetConfirmPassword ? 'Hide password' : 'Show password'}
                      aria-label={showResetConfirmPassword ? 'Hide password' : 'Show password'}
                    >
                      {showResetConfirmPassword ? (
                        <EyeOff className="w-4 h-4 text-slate-300" />
                      ) : (
                        <Eye className="w-4 h-4 text-slate-500" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <button
                id="submit-reset-password-btn"
                type="submit"
                disabled={isResetting}
                className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold rounded-xl text-xs shadow-md shadow-blue-500/20 hover:shadow-cyan-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <KeyRound className="w-4 h-4 text-cyan-300" />{' '}
                {isResetting ? 'Updating Password...' : 'Reset & Save Password'}
              </button>
            </form>
          ) : mode === 'register' ? (
            /* REGISTER VIEW */
            <form onSubmit={handleRegister} className="space-y-4">
              {loginError && (
                <div
                  id="register-error-message"
                  className="p-3 bg-rose-950/60 border border-rose-900/60 text-rose-300 rounded-lg text-xs font-medium leading-relaxed animate-fade-in"
                >
                  {loginError}
                </div>
              )}

              {/* Role Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">Select Account Type</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setRegisterRole('athlete');
                      setLoginError('');
                    }}
                    className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${
                      registerRole === 'athlete'
                        ? 'border-cyan-400 bg-blue-950 text-cyan-300 font-bold shadow-xs ring-1 ring-cyan-400/40'
                        : 'border-blue-900/40 hover:border-slate-700 bg-slate-950 text-slate-400'
                    }`}
                  >
                    <UserIcon className="w-5 h-5 mx-auto mb-1 text-cyan-400" />
                    <span className="text-xs">Athlete Account</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setRegisterRole('organizer');
                      setLoginError('');
                    }}
                    className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${
                      registerRole === 'organizer'
                        ? 'border-cyan-400 bg-blue-950 text-cyan-300 font-bold shadow-xs ring-1 ring-cyan-400/40'
                        : 'border-blue-900/40 hover:border-slate-700 bg-slate-950 text-slate-400'
                    }`}
                  >
                    <Building2 className="w-5 h-5 mx-auto mb-1 text-cyan-400" />
                    <span className="text-xs">Organizer Account</span>
                  </button>
                </div>
                {registerRole === 'organizer' && (
                  <p className="mt-2 text-[11px] text-cyan-300 bg-blue-950/80 p-2.5 rounded-lg border border-cyan-500/30 leading-relaxed font-medium">
                    ℹ <strong>Organizer Notice:</strong> Once registered, you will log in exclusively via the <strong>Athlete Login Portal</strong> to access the Organizer Management Portal and host tournaments.
                  </p>
                )}
              </div>

              {/* Input Fields */}
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Full Name *</label>
                  <input
                    id="register-fullname"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Rohan Kulkarni"
                    className="w-full px-3 py-2 bg-slate-950 border border-blue-900/50 rounded-lg text-xs text-slate-100 placeholder:text-slate-500 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 focus:outline-hidden"
                  />
                </div>

                {registerRole === 'organizer' && (
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Organization / Sports Club Name *</label>
                    <input
                      id="register-organization-name"
                      type="text"
                      required
                      value={organizationName}
                      onChange={(e) => setOrganizationName(e.target.value)}
                      placeholder="e.g. Maharashtra State Sports Club"
                      className="w-full px-3 py-2 bg-slate-950 border border-blue-900/50 rounded-lg text-xs text-slate-100 placeholder:text-slate-500 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 focus:outline-hidden"
                    />
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Email Address *</label>
                    <input
                      id="register-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="rohan@example.in"
                      className="w-full px-3 py-2 bg-slate-950 border border-blue-900/50 rounded-lg text-xs text-slate-100 placeholder:text-slate-500 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 focus:outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Mobile Number (Optional)</label>
                    <input
                      id="register-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98000 00000"
                      className="w-full px-3 py-2 bg-slate-950 border border-blue-900/50 rounded-lg text-xs text-slate-100 placeholder:text-slate-500 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 focus:outline-hidden"
                    />
                  </div>
                </div>

                {/* Password Fields with Visibility Eye Toggles */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Password * (Min. 6 chars)</label>
                    <div className="relative">
                      <input
                        id="register-password-input"
                        ref={registerPasswordInputRef}
                        type={showRegisterPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Create password"
                        className="w-full pl-3 pr-10 py-2 bg-slate-950 border border-blue-900/50 rounded-lg text-xs text-slate-100 placeholder:text-slate-500 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 focus:outline-hidden"
                      />
                      <button
                        id="toggle-register-password-visibility"
                        type="button"
                        onClick={() => setShowRegisterPassword(!showRegisterPassword)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 p-1 rounded-md transition-colors focus:outline-hidden cursor-pointer"
                        title={showRegisterPassword ? 'Hide password' : 'Show password'}
                        aria-label={showRegisterPassword ? 'Hide password' : 'Show password'}
                      >
                        {showRegisterPassword ? (
                          <EyeOff className="w-4 h-4 text-slate-300" />
                        ) : (
                          <Eye className="w-4 h-4 text-slate-500" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Confirm Password *</label>
                    <div className="relative">
                      <input
                        id="register-confirm-password-input"
                        ref={registerConfirmPasswordInputRef}
                        type={showRegisterConfirmPassword ? 'text' : 'password'}
                        required
                        value={registerConfirmPassword}
                        onChange={(e) => setRegisterConfirmPassword(e.target.value)}
                        placeholder="Confirm password"
                        className="w-full pl-3 pr-10 py-2 bg-slate-950 border border-blue-900/50 rounded-lg text-xs text-slate-100 placeholder:text-slate-500 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 focus:outline-hidden"
                      />
                      <button
                        id="toggle-register-confirm-password-visibility"
                        type="button"
                        onClick={() => setShowRegisterConfirmPassword(!showRegisterConfirmPassword)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 p-1 rounded-md transition-colors focus:outline-hidden cursor-pointer"
                        title={showRegisterConfirmPassword ? 'Hide password' : 'Show password'}
                        aria-label={showRegisterConfirmPassword ? 'Hide password' : 'Show password'}
                      >
                        {showRegisterConfirmPassword ? (
                          <EyeOff className="w-4 h-4 text-slate-300" />
                        ) : (
                          <Eye className="w-4 h-4 text-slate-500" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">State / UT *</label>
                  <select
                    id="register-state-select"
                    required
                    value={selectedState}
                    onChange={(e) => handleStateChange(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-blue-900/50 rounded-lg text-xs text-slate-100 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 focus:outline-hidden cursor-pointer"
                  >
                    <option value="">Select State / UT</option>
                    {STATES_LIST.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">City / Location *</label>
                  <select
                    id="register-city-select"
                    required
                    disabled={!selectedState}
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-blue-900/50 rounded-lg text-xs text-slate-100 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 focus:outline-hidden disabled:bg-slate-900 disabled:text-slate-500 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <option value="">{!selectedState ? 'Select State First' : 'Select City / Location'}</option>
                    {getCitiesForState(selectedState).map((ct) => (
                      <option key={ct} value={ct}>
                        {ct}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                id="submit-register-btn"
                type="submit"
                className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold rounded-xl text-xs shadow-md shadow-blue-500/20 hover:shadow-cyan-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4 text-cyan-300" /> Register {registerRole === 'organizer' ? 'Organizer' : 'Athlete'} Account
              </button>
            </form>
          ) : (
            /* LOGIN VIEW */
            <div className="space-y-4">
              {loginSuccess && (
                <div
                  id="login-success-message"
                  className="p-3 bg-emerald-950 border border-emerald-800/60 text-emerald-300 rounded-lg text-xs font-medium leading-relaxed flex items-center gap-2 animate-fade-in"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{loginSuccess}</span>
                </div>
              )}

              {loginError && (
                <div
                  id="login-error-message"
                  className="p-3 bg-rose-950/60 border border-rose-900/60 text-rose-300 rounded-lg text-xs font-medium leading-relaxed animate-fade-in"
                >
                  {loginError}
                </div>
              )}

              {/* Login Portal Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">Select Portal Role</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    id="login-role-athlete-btn"
                    type="button"
                    onClick={() => {
                      setLoginRole('athlete');
                      setLoginError('');
                    }}
                    className={`py-3.5 px-4 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-1.5 ${
                      loginRole === 'athlete'
                        ? 'border-cyan-400 bg-blue-950/70 text-cyan-300 font-bold shadow-xs ring-1 ring-cyan-400/40'
                        : 'border-blue-900/40 hover:border-slate-700 bg-slate-950 text-slate-400'
                    }`}
                  >
                    <UserIcon className="w-5 h-5 text-cyan-400" />
                    <span className="text-xs font-bold">Athlete</span>
                  </button>

                  <button
                    id="login-role-organizer-btn"
                    type="button"
                    onClick={() => {
                      setLoginRole('organizer');
                      setLoginError('');
                    }}
                    className={`py-3.5 px-4 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-1.5 ${
                      loginRole === 'organizer'
                        ? 'border-cyan-400 bg-blue-950/70 text-cyan-300 font-bold shadow-xs ring-1 ring-cyan-400/40'
                        : 'border-blue-900/40 hover:border-slate-700 bg-slate-950 text-slate-400'
                    }`}
                  >
                    <Building2 className="w-5 h-5 text-cyan-400" />
                    <span className="text-xs font-bold">Organizer</span>
                  </button>
                </div>
              </div>

              {/* LOGIN FORM */}
              <form onSubmit={handleLogin} className="space-y-4">
                {/* Authentication Mode Toggle */}
                <div>{renderAuthMethodToggle()}</div>

                <div className="space-y-3">
                  {authMethod === 'email' ? (
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1">Email Address *</label>
                      <input
                        id="login-email-input"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="e.g. rohan@example.in"
                        className="w-full px-3 py-2.5 bg-slate-950 border border-blue-900/50 rounded-lg text-xs text-slate-100 placeholder:text-slate-500 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 focus:outline-hidden"
                      />
                    </div>
                  ) : (
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1">Mobile Number *</label>
                      <div className="flex gap-1.5">
                        <select
                          value={countryCode}
                          onChange={(e) => setCountryCode(e.target.value)}
                          className="px-2 py-2.5 bg-slate-950 border border-blue-900/50 rounded-lg text-xs text-slate-100 font-semibold focus:ring-2 focus:ring-cyan-500 shrink-0 cursor-pointer"
                        >
                          <option value="+91">🇮🇳 +91</option>
                          <option value="+1">🇺🇸 +1</option>
                          <option value="+44">🇬🇧 +44</option>
                          <option value="+971">🇦🇪 +971</option>
                          <option value="+65">🇸🇬 +65</option>
                          <option value="+61">🇦🇺 +61</option>
                        </select>
                        <input
                          id="login-mobile-input"
                          type="tel"
                          required
                          value={mobileNumber}
                          onChange={(e) => setMobileNumber(e.target.value)}
                          placeholder="98765 43210"
                          className="w-full px-3 py-2.5 bg-slate-950 border border-blue-900/50 rounded-lg text-xs text-slate-100 placeholder:text-slate-500 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 focus:outline-hidden"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-medium text-slate-300">Password *</label>
                      <button
                        id="forgot-password-link-btn"
                        type="button"
                        onClick={() => {
                          setResetIdentifier(authMethod === 'email' ? email : mobileNumber);
                          setMode('forgot');
                          setLoginError('');
                          setResetError('');
                          setResetSuccess('');
                        }}
                        className="text-[11px] font-semibold text-cyan-400 hover:text-cyan-300 transition-colors cursor-pointer"
                      >
                        Forgot Password?
                      </button>
                    </div>
                    <div className="relative">
                      <input
                        id="login-password-input"
                        ref={loginPasswordInputRef}
                        type={showLoginPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="w-full pl-3 pr-10 py-2.5 bg-slate-950 border border-blue-900/50 rounded-lg text-xs text-slate-100 placeholder:text-slate-500 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 focus:outline-hidden"
                      />
                      <button
                        id="toggle-login-password-visibility"
                        type="button"
                        onClick={() => setShowLoginPassword(!showLoginPassword)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 p-1 rounded-md transition-colors focus:outline-hidden cursor-pointer"
                        title={showLoginPassword ? 'Hide password' : 'Show password'}
                        aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                      >
                        {showLoginPassword ? (
                          <EyeOff className="w-4 h-4 text-slate-300" />
                        ) : (
                          <Eye className="w-4 h-4 text-slate-500" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                <button
                  id="submit-login-btn"
                  type="submit"
                  className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold rounded-xl text-xs shadow-md shadow-blue-500/20 hover:shadow-cyan-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
                >
                  <LogIn className="w-4 h-4 text-cyan-300" /> Log In
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

LoginModal.displayName = 'LoginModal';



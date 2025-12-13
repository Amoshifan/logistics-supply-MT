import { useState, type FC, type FormEvent } from "react";
import { APP_NAME } from "../constants";

interface LoginProps {
  onLogin: () => void;
}

interface StoredUser {
  email: string;
  password: string;
  name: string;
}

const Login: FC<LoginProps> = ({ onLogin }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const getStoredUsers = (): StoredUser[] => {
    const users = localStorage.getItem("logichain_users");
    return users ? JSON.parse(users) : [];
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    // Simulate network delay for realism
    setTimeout(() => {
      const users = getStoredUsers();

      if (isSignUp) {
        // --- SIGN UP LOGIC ---
        if (password !== confirmPassword) {
          setError("Passwords do not match.");
          setLoading(false);
          return;
        }

        if (users.find((u) => u.email === email)) {
          setError(
            "An account with this email already exists. Please sign in."
          );
          setLoading(false);
          return;
        }

        const newUser: StoredUser = { email, password, name };
        const updatedUsers = [...users, newUser];
        localStorage.setItem("logichain_users", JSON.stringify(updatedUsers));

        setLoading(false);
        setIsSignUp(false); // Switch to login view
        setSuccess(
          "Account created successfully! Please sign in with your new credentials."
        );
        // Reset password fields for security
        setPassword("");
        setConfirmPassword("");
      } else {
        // --- SIGN IN LOGIC ---
        const validUser = users.find(
          (u) => u.email === email && u.password === password
        );

        if (validUser) {
          setLoading(false);
          onLogin();
        } else {
          setLoading(false);
          // Check if email exists but password is wrong, or if user doesn't exist at all
          const userExists = users.find((u) => u.email === email);
          if (userExists) {
            setError("Incorrect password. Please try again.");
          } else {
            setError("Account not found. You must Sign Up first.");
          }
        }
      }
    }, 800);
  };

  const toggleMode = () => {
    setIsSignUp(!isSignUp);
    setError(null);
    setSuccess(null);
    setPassword("");
    setConfirmPassword("");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-emerald-500 bg-clip-text text-transparent mb-2">
            {APP_NAME}
          </h1>
          <p className="text-slate-500">
            {isSignUp
              ? "Create your account to get started"
              : "Sign in to access your supply chain dashboard"}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignUp && (
            <div className="animate-fade-in">
              <label
                htmlFor="login-full-name"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Full Name
              </label>
              <input
                id="login-full-name"
                type="text"
                required={isSignUp}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                placeholder="John Doe"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="login-email"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
              placeholder="name@company.com"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Password
            </label>
            <input
              id="login-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
              placeholder="••••••••"
            />
          </div>

          {isSignUp && (
            <div className="animate-fade-in">
              <label
                htmlFor="login-confirm-password"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Confirm Password
              </label>
              <input
                id="login-confirm-password"
                type="password"
                required={isSignUp}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                placeholder="••••••••"
              />
            </div>
          )}

          {error && (
            <div className="text-red-500 text-sm text-center bg-red-50 p-3 rounded-lg border border-red-100 animate-pulse">
              {error}
            </div>
          )}

          {success && (
            <div className="text-emerald-600 text-sm text-center bg-emerald-50 p-3 rounded-lg border border-emerald-100">
              {success}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-all transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center shadow-lg shadow-blue-500/30"
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : isSignUp ? (
              "Sign Up"
            ) : (
              "Sign In"
            )}
          </button>
        </form>

        <div className="text-center mt-4">
          <p className="text-sm text-slate-600">
            {isSignUp ? "Already have an account?" : "Don't have an account?"}{" "}
            <button
              type="button"
              onClick={toggleMode}
              className="text-primary font-bold hover:underline focus:outline-none ml-1"
            >
              {isSignUp ? "Sign In" : "Sign Up"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;

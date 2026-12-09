import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
    ArrowRight,
    LockKeyhole,
    MessageCircle,
    UserRound,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

type AuthMode = "login" | "signup";
type CurtainPhase = "open" | "closing" | "opening";

const API_URL = "http://localhost:3000";

export default function Login() {
    const navigate = useNavigate();
    const [mode, setMode] = useState<AuthMode>("login");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [curtainPhase, setCurtainPhase] = useState<CurtainPhase>("open");
    const [pendingMode, setPendingMode] = useState<AuthMode | null>(null);

    function changeMode(nextMode: AuthMode) {
        if (nextMode === mode || loading || curtainPhase !== "open") return;
        setError(null);
        setPendingMode(nextMode);
        setCurtainPhase("closing");
    }

    function handleCurtainCovered() {
        if (curtainPhase !== "closing" || !pendingMode) return;
        setMode(pendingMode);
        setPendingMode(null);
        setCurtainPhase("opening");
    }

    function handleCurtainOpened() {
        if (curtainPhase === "opening") setCurtainPhase("open");
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!username.trim() || !password) return;

        if (mode === "signup" && password !== confirmPassword) {
            setError("Your passwords don't match.");
            return;
        }

        const endpoint =
            mode === "login"
                ? `${API_URL}/api/v1/user/login`
                : `${API_URL}/api/v1/user/register`;

        if (!endpoint) {
            setError(
                "Signup isn't connected yet. Set VITE_SIGNUP_URL to your backend signup endpoint.",
            );
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const response = await fetch(endpoint, {
                method: "POST",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username: username.trim(), password }),
            });

            if (!response.ok) {
                const result: unknown = await response.json().catch(() => null);
                const message =
                    typeof result === "object" &&
                        result !== null &&
                        "message" in result &&
                        typeof result.message === "string"
                        ? result.message
                        : mode === "login"
                            ? "Invalid username or password."
                            : "Couldn't create your account.";
                throw new Error(message);
            }

            sessionStorage.setItem("username", username.trim());
            navigate("/chat");
        } catch (requestError) {
            setError(
                requestError instanceof Error
                    ? requestError.message
                    : "Something went wrong.",
            );
        } finally {
            setLoading(false);
        }
    }

    const isLogin = mode === "login";

    return (
        <main className="auth-scene app-background">
            <div className="auth-grain" aria-hidden="true" />
            <section className="auth-stage" aria-label="Chatly account access">
                <div className="auth-brand">
                    <span className="auth-brand-mark">
                        <MessageCircle size={20} strokeWidth={2.2} />
                    </span>
                    <span>chatly</span>
                </div>

                <div className="auth-card">
                    <div className="auth-card-copy">
                        <AnimatePresence mode="wait" initial={false}>
                            <motion.div
                                key={mode}
                                initial={{ opacity: 0, y: 12, filter: "blur(5px)" }}
                                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                                exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
                                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                            >
                                <p className="auth-eyebrow">A quieter place to talk</p>
                                <h1>
                                    {isLogin ? "Good to see you." : "Make room for connection."}
                                </h1>
                                <p className="auth-description">
                                    {isLogin
                                        ? "Pick up where your conversations left off."
                                        : "Create your account and bring your people together."}
                                </p>
                            </motion.div>
                        </AnimatePresence>
                    </div>

                    <div className="auth-form-wrap">
                        <AnimatePresence mode="wait" initial={false}>
                            <motion.form
                                key={mode}
                                onSubmit={handleSubmit}
                                className="auth-form"
                                initial={{ opacity: 0, y: 18, clipPath: "inset(0 0 100% 0)" }}
                                animate={{ opacity: 1, y: 0, clipPath: "inset(0 0 0% 0)" }}
                                exit={{ opacity: 0, y: -12, clipPath: "inset(0 0 100% 0)" }}
                                transition={{ duration: 0.42, ease: [0.76, 0, 0.24, 1] }}
                            >
                                <label className="auth-field">
                                    <span>Username</span>
                                    <span className="auth-input-wrap">
                                        <UserRound size={17} aria-hidden="true" />
                                        <input
                                            value={username}
                                            onChange={(event) => setUsername(event.target.value)}
                                            placeholder="Your username"
                                            autoComplete="username"
                                            required
                                        />
                                    </span>
                                </label>

                                <label className="auth-field">
                                    <span>Password</span>
                                    <span className="auth-input-wrap">
                                        <LockKeyhole size={17} aria-hidden="true" />
                                        <input
                                            type="password"
                                            value={password}
                                            onChange={(event) => setPassword(event.target.value)}
                                            placeholder="Your password"
                                            autoComplete={
                                                isLogin ? "current-password" : "new-password"
                                            }
                                            required
                                        />
                                    </span>
                                </label>

                                {mode === "signup" && (
                                    <motion.label
                                        className="auth-field"
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: "auto" }}
                                        exit={{ opacity: 0, height: 0 }}
                                    >
                                        <span>Confirm password</span>
                                        <span className="auth-input-wrap">
                                            <LockKeyhole size={17} aria-hidden="true" />
                                            <input
                                                type="password"
                                                value={confirmPassword}
                                                onChange={(event) =>
                                                    setConfirmPassword(event.target.value)
                                                }
                                                placeholder="Enter it once more"
                                                autoComplete="new-password"
                                                required
                                            />
                                        </span>
                                    </motion.label>
                                )}

                                {(error && (
                                    <p className="auth-error" role="alert">
                                        {error}
                                    </p>
                                )) ||
                                    (password !== confirmPassword && mode === "signup" && (
                                        <p className="auth-error" role="alert">
                                            Your passwords don't match
                                        </p>
                                    ))}

                                <button
                                    className="auth-submit" 
                                    type="submit"
                                    disabled={loading}
                                >
                                    <span>
                                        {loading
                                            ? "Please wait..."
                                            : isLogin
                                                ? "Login"
                                                : "Create account"}
                                    </span>
                                    <ArrowRight size={18} aria-hidden="true" />
                                </button>
                            </motion.form>
                        </AnimatePresence>

                        <div className="auth-switch-row">
                            <span>
                                {isLogin ? "New around here?" : "Already have an account?"}
                            </span>
                            <button
                                type="button"
                                onClick={() => changeMode(isLogin ? "signup" : "login")}
                                disabled={loading}
                            >
                                {isLogin ? "Sign up" : "Login"}
                            </button>
                        </div>
                    </div>
                </div>

                <div className="auth-footnote">
                    Private conversations. Familiar faces.
                </div>

                <div className="auth-curtain-layer" aria-hidden="true">
                    <motion.div
                        className="auth-curtain-corner auth-curtain-top-left"
                        animate={{ scale: curtainPhase === "closing" ? 1 : 0 }}
                        transition={{ duration: 0.92, ease: [0.76, 0, 0.24, 1] }}
                    />
                    <motion.div
                        className="auth-curtain-corner auth-curtain-top-right"
                        animate={{ scale: curtainPhase === "closing" ? 1 : 0 }}
                        transition={{
                            duration: 0.98,
                            delay: 0.025,
                            ease: [0.76, 0, 0.24, 1],
                        }}
                    />
                    <motion.div
                        className="auth-curtain-corner auth-curtain-bottom-left"
                        animate={{ scale: curtainPhase === "closing" ? 1 : 0 }}
                        transition={{
                            duration: 1.02,
                            delay: 0.045,
                            ease: [0.76, 0, 0.24, 1],
                        }}
                    />
                    <motion.div
                        className="auth-curtain-corner auth-curtain-bottom-right"
                        animate={{ scale: curtainPhase === "closing" ? 1 : 0 }}
                        transition={{
                            duration: 1.06,
                            delay: 0.065,
                            ease: [0.76, 0, 0.24, 1],
                        }}
                        onAnimationComplete={() => {
                            if (curtainPhase === "closing") handleCurtainCovered();
                            else if (curtainPhase === "opening") handleCurtainOpened();
                        }}
                    />
                </div>
            </section>
        </main>
    );
}

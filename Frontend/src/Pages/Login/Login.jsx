import Styles from "./Login.module.css";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import { loginUser } from "../../api/codeConfig";

const Login = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: "onTouched",
    defaultValues: {
      identifier: "",
      password: "",
    },
  });

  const onSubmit = async (data) => {
    try {
      const response = await loginUser(data);

      toast.success(response?.message || "Logged in successfully");
      navigate("/dashboard", { replace: true });
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Unable to login right now. Please try again."
      );
    }
  };

  useEffect(() => {
    if (searchParams.get("googleAuth") === "failed") {
      toast.error("Google authentication failed. Please try again.");
    }
  }, [searchParams]);

  const handleGoogleAuth = () => {
    const backendUrl = (
      import.meta.env.VITE_CODE_EXECUTION_BACKEND_URL || "http://localhost:3000"
    ).replace(/\/+$/, "");

    window.location.href = `${backendUrl}/api/auth/google`;
  };

  return (
    <div className={Styles.loginContainer}>
      <div className={Styles.loginCard}>
        <div className={Styles.brandPanel}>
          <p className={Styles.badge}>Welcome Back</p>
          <h1 className={Styles.title}>Sign in to KodraX</h1>
          <p className={Styles.subtitle}>
            Continue where your team left off and jump into your coding room.
          </p>
          <ul className={Styles.pointsList}>
            <li>Instant room access</li>
            <li>Synced collaborative editor</li>
            <li>Focused workflow for teams</li>
          </ul>
        </div>

        <form className={Styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className={Styles.fieldGroup}>
            <label htmlFor="identifier">Email or Username</label>
            <input
              id="identifier"
              type="text"
              placeholder="name@example.com or username"
              className={errors.identifier ? Styles.inputError : ""}
              aria-invalid={Boolean(errors.identifier)}
              {...register("identifier", {
                required: "Email or username is required",
                minLength: {
                  value: 3,
                  message: "Enter a valid email or username",
                },
              })}
            />
            {errors.identifier && (
              <span className={Styles.error}>{errors.identifier.message}</span>
            )}
          </div>

          <div className={Styles.fieldGroup}>
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="••••••••"
              className={errors.password ? Styles.inputError : ""}
              aria-invalid={Boolean(errors.password)}
              {...register("password", {
                required: "Password is required",
                minLength: {
                  value: 8,
                  message: "Password must be at least 8 characters",
                },
              })}
            />
            {errors.password && <span className={Styles.error}>{errors.password.message}</span>}
          </div>

          <button className={Styles.submitBtn} type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Signing in..." : "Login"}
          </button>

          <div className={Styles.divider}>
            <span>or</span>
          </div>

          <button className={Styles.googleBtn} type="button" onClick={handleGoogleAuth}>
            Continue with Google
          </button>

          <p className={Styles.footerText}>
            Don&apos;t have an account? <Link to="/register">Create one</Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Login;
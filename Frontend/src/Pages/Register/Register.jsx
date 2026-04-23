import { Link } from "react-router-dom";
import Styles from "./Register.module.css";
import { useForm } from "react-hook-form";
import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import { registerUser } from "../../api/codeConfig";

const Register = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: "onTouched",
    defaultValues: {
      email: "",
      phone: "",
      username: "",
      github_username: "",
      password: "",
      confirmPassword: "",
    },
  });

  const passwordValue = watch("password");

  const onSubmit = async (data) => {
    try {
      const response = await registerUser(data);
      toast.success(response?.message || "Account created successfully");
      navigate("/dashboard", { replace: true });
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Unable to register right now. Please try again."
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
    <div className={Styles.registerContainer}>
      <div className={Styles.registerCard}>
        <div className={Styles.brandPanel}>
          <p className={Styles.badge}>KodraX</p>
          <h1 className={Styles.title}>Create your account</h1>
          <p className={Styles.subtitle}>
            Start coding with your team in shared rooms and keep everything synced.
          </p>
          <ul className={Styles.pointsList}>
            <li>Realtime collaboration</li>
            <li>Multi-language code editor</li>
            <li>Fast room-based workflow</li>
          </ul>
        </div>

        <form className={Styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className={Styles.fieldGroup}>
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              placeholder="name@example.com"
              className={errors.email ? Styles.inputError : ""}
              aria-invalid={Boolean(errors.email)}
              {...register("email", {
                required: "Email is required",
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: "Enter a valid email address",
                },
              })}
            />
            {errors.email && <span className={Styles.error}>{errors.email.message}</span>}
          </div>

          <div className={Styles.rowTwo}>
            <div className={Styles.fieldGroup}>
              <label htmlFor="phone">Phone No.</label>
              <input
                id="phone"
                type="tel"
                placeholder="+91 9876543210"
                className={errors.phone ? Styles.inputError : ""}
                aria-invalid={Boolean(errors.phone)}
                {...register("phone", {
                  required: "Phone number is required",
                  pattern: {
                    value: /^\+?[0-9\s-]{10,15}$/,
                    message: "Enter a valid phone number",
                  },
                })}
              />
              {errors.phone && <span className={Styles.error}>{errors.phone.message}</span>}
            </div>

            <div className={Styles.fieldGroup}>
              <label htmlFor="username">Username</label>
              <input
                id="username"
                type="text"
                placeholder="your_username"
                className={errors.username ? Styles.inputError : ""}
                aria-invalid={Boolean(errors.username)}
                {...register("username", {
                  required: "Username is required",
                  minLength: {
                    value: 3,
                    message: "Username must be at least 3 characters",
                  },
                })}
              />
              {errors.username && <span className={Styles.error}>{errors.username.message}</span>}
            </div>
          </div>

          <div className={Styles.fieldGroup}>
            <label htmlFor="github_username">GitHub Username</label>
            <input
              id="github_username"
              type="text"
              placeholder="github_handle"
              className={errors.github_username ? Styles.inputError : ""}
              aria-invalid={Boolean(errors.github_username)}
              {...register("github_username", {
                required: "GitHub username is required",
                minLength: {
                  value: 2,
                  message: "GitHub username must be at least 2 characters",
                },
              })}
            />
            {errors.github_username && (
              <span className={Styles.error}>{errors.github_username.message}</span>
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
            {!errors.password && (
              <span className={Styles.helper}>Use at least 8 characters.</span>
            )}
          </div>

          <div className={Styles.fieldGroup}>
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              id="confirmPassword"
              type="password"
              placeholder="••••••••"
              className={errors.confirmPassword ? Styles.inputError : ""}
              aria-invalid={Boolean(errors.confirmPassword)}
              {...register("confirmPassword", {
                required: "Please confirm your password",
                validate: (value) =>
                  value === passwordValue || "Passwords do not match",
              })}
            />
            {errors.confirmPassword && (
              <span className={Styles.error}>{errors.confirmPassword.message}</span>
            )}
          </div>

          <button className={Styles.submitBtn} type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Creating account..." : "Register"}
          </button>

          <div className={Styles.divider}>
            <span>or</span>
          </div>

          <button className={Styles.googleBtn} type="button" onClick={handleGoogleAuth}>
            Continue with Google
          </button>

          <p className={Styles.footerText}>Already have an account? Sign in from <Link to="/login">here</Link>.</p>
        </form>
      </div>
    </div>
  );
};

export default Register;
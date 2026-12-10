import Link from "next/link";
import ForgotPasswordForm from "@/components/auth/ForgotPasswordForm";
import styles from "../auth.module.css";

export const metadata = {
  title: "Forgot password",
};

export default function ForgotPasswordPage() {
  return (
    <>
      <h2 className={styles.formTitle}>Forgot your password?</h2>
      <p style={{ color: "#536471", margin: "0 0 20px", fontSize: "15px" }}>
        Enter your email and we will send you a reset link.
      </p>

      <ForgotPasswordForm />

      <div className={styles.divider}>
        <span>or</span>
      </div>

      <div className={styles.signupPrompt}>
        Remember your password?{" "}
        <Link href="/login" className={styles.linkSignup}>
          Sign in
        </Link>
      </div>
    </>
  );
}

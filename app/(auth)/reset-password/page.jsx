import Link from "next/link";
import ResetPasswordForm from "@/components/auth/ResetPasswordForm";
import styles from "../auth.module.css";

export const metadata = {
  title: "Reset password",
};

export const instant = false;

export default async function ResetPasswordPage({ searchParams }) {
  const { token = "", email = "" } = await searchParams;

  return (
    <>
      <h2 className={styles.formTitle}>Set a new password</h2>
      <p style={{ color: "#536471", margin: "0 0 20px", fontSize: "15px" }}>
        Choose a strong password you have not used before.
      </p>

      <ResetPasswordForm
        token={typeof token === "string" ? token : ""}
        email={typeof email === "string" ? email : ""}
      />

      <div className={styles.divider}>
        <span>or</span>
      </div>

      <div className={styles.signupPrompt}>
        <Link href="/login" className={styles.linkSignup}>
          Back to sign in
        </Link>
      </div>
    </>
  );
}

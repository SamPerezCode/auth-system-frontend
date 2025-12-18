import Navbar from "./Navbar";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <div className="auth-page">{children}</div>
    </>
  );
}

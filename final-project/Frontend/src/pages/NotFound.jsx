import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <main className="auth__main" id="main">
      <div className="auth__card">
        <h1>Page not found</h1>
        <p className="text-body-secondary small">The page you are looking for does not exist.</p>
        <Link to="/" className="btn btn-primary">
          Back to home
        </Link>
      </div>
    </main>
  );
}

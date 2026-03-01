import { useNavigate, Link } from "react-router-dom";
import { useRegister } from "../../hooks/useRegister";
import "./index.css";

const Register = () => {
  const navigate = useNavigate();
  const { mutate: register, isPending, error, isSuccess } = useRegister();

  const handleSubmit = (e) => {
    e.preventDefault();
    const { name, email, password } = Object.fromEntries(new FormData(e.target));
    register(
      { name, email, password },
      { onSuccess: () => setTimeout(() => navigate("/login"), 2000) }
    );
  };

  return (
    <div className="auth-container">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h2>Register</h2>

        {error && <p className="error-text">{error.message}</p>}
        {isSuccess && <p className="success-text">Registration successful! Redirecting...</p>}

        <input type="text" name="name" placeholder="Full Name" required />
        <input type="email" name="email" placeholder="Email" required />
        <input type="password" name="password" placeholder="Password" required />

        <button type="submit" disabled={isPending}>
          {isPending ? "Registering..." : "Register"}
        </button>

        <p>
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </form>
    </div>
  );
};

export default Register;
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  if (!user) return null;

  return (
    <nav className="navbar">
      <div>
        <strong>Social App</strong>
      </div>

      <div className="nav-links">
        <Link to="/home">Inicio</Link>
        <Link to="/friends">Amigos</Link>
        <Link to="/chat">Chat</Link>
        <Link to="/groups">Grupos</Link>
        <button onClick={handleLogout}>Cerrar sesión</button>
      </div>
    </nav>
  );
}

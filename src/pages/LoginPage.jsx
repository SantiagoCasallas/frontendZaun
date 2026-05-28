import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', celular: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const from = location.state?.from?.pathname || '/';

  function updateField(event) {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(form);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'No se pudo iniciar sesión.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="grid min-h-screen place-items-center bg-[linear-gradient(180deg,#00a884_0_32%,#e7e8e3_32%_100%)] p-8">
      <form
        className="grid w-full max-w-[430px] gap-4 rounded-3xl bg-white p-6 shadow-2xl"
        onSubmit={handleSubmit}
      >
        <div>
          <p className="mb-1 text-xs font-black uppercase tracking-[0.08em] text-[#00a884]">
            Bienvenido
          </p>
          <h1 className="text-3xl font-bold text-[#111b21]">
            Iniciar sesión
          </h1>
          <p className="mt-2 text-sm text-[#667781]">
            Tu backend valida con email y celular.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <label className="grid gap-2 text-sm font-bold text-[#111b21]">
          Email
          <input
            name="email"
            type="email"
            value={form.email}
            onChange={updateField}
            required
            className="w-full rounded-xl border border-[#d5dadd] bg-white px-4 py-3 text-sm outline-none focus:border-[#00a884] focus:ring-2 focus:ring-[#00a884]/20"
          />
        </label>

        <label className="grid gap-2 text-sm font-bold text-[#111b21]">
          Celular
          <input
            name="celular"
            value={form.celular}
            onChange={updateField}
            required
            className="w-full rounded-xl border border-[#d5dadd] bg-white px-4 py-3 text-sm outline-none focus:border-[#00a884] focus:ring-2 focus:ring-[#00a884]/20"
          />
        </label>

        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-[#00a884] px-4 py-3 font-black text-white transition hover:bg-[#008f72] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? 'Entrando...' : 'Entrar'}
        </button>

        <p className="text-center text-sm text-[#667781]">
          ¿No tienes cuenta?{' '}
          <Link className="font-bold text-[#00a884]" to="/registro">
            Crear cuenta
          </Link>
        </p>
      </form>
    </section>
  );
}
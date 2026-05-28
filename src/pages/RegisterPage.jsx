import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../services/socialApi";

const initialForm = {
  usuConsecUser: "",
  codUbica: "",
  nombre: "",
  apellido: "",
  username: "",
  email: "",
  celular: "",
};

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [countries, setCountries] = useState([]);
  const [regions, setRegions] = useState([]);
  const [cities, setCities] = useState([]);
  const [selectedCountry, setSelectedCountry] = useState("");
  const [selectedRegion, setSelectedRegion] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingLocations, setLoadingLocations] = useState(true);

  useEffect(() => {
    async function loadCountries() {
      try {
        const response = await api.getUbicacionesByParent("0");
        setCountries(response || []);
      } catch (err) {
        setError(err.message || "No se pudieron cargar los países.");
      } finally {
        setLoadingLocations(false);
      }
    }

    loadCountries();
  }, []);

  useEffect(() => {
    async function loadRegions() {
      if (!selectedCountry) {
        setRegions([]);
        setSelectedRegion("");
        setCities([]);
        setForm((prev) => ({ ...prev, codUbica: "" }));
        return;
      }

      try {
        const response = await api.getUbicacionesByParent(selectedCountry);
        setRegions(response || []);
        setSelectedRegion("");
        setCities([]);
        setForm((prev) => ({ ...prev, codUbica: selectedCountry }));
      } catch (err) {
        setError(err.message || "No se pudieron cargar las regiones.");
      }
    }

    loadRegions();
  }, [selectedCountry]);

  useEffect(() => {
    async function loadCities() {
      if (!selectedRegion) {
        setCities([]);
        return;
      }

      try {
        const response = await api.getUbicacionesByParent(selectedRegion);
        setCities(response || []);
        setForm((prev) => ({ ...prev, codUbica: selectedRegion }));
      } catch (err) {
        setError(err.message || "No se pudieron cargar las ciudades.");
      }
    }

    loadCities();
  }, [selectedRegion]);

  const selectedLocationLabel = useMemo(() => {
    const all = [...countries, ...regions, ...cities];
    const selected = all.find((item) => item.codUbica === form.codUbica);
    return selected
      ? `${selected.nomUbica} (${selected.codUbica})`
      : form.codUbica || "Sin seleccionar";
  }, [countries, regions, cities, form.codUbica]);

  function updateField(event) {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  }

  function handleCityChange(event) {
    const value = event.target.value;
    setForm((prev) => ({
      ...prev,
      codUbica: value || selectedRegion || selectedCountry,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    const payload = {
      usuConsecUser: form.usuConsecUser.trim() || null,
      codUbica: form.codUbica,
      nombre: form.nombre.trim(),
      apellido: form.apellido.trim(),
      username: form.username.trim(),
      fechaRegistro: new Date().toISOString().slice(0, 10),
      email: form.email.trim().toLowerCase(),
      celular: form.celular.trim(),
      imageUser: null,
      temaUser: null,
      huellaUser: null,
    };

    try {
      await api.register(payload);
      navigate("/login", { replace: true });
    } catch (err) {
      setError(err.message || "No se pudo crear el usuario.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="grid min-h-screen place-items-center bg-[linear-gradient(180deg,#00a884_0_32%,#e7e8e3_32%_100%)] p-8">
      <form
        className="grid w-full max-w-[850px] gap-5 rounded-3xl bg-white p-6 shadow-2xl"
        onSubmit={handleSubmit}
      >
        <div>
          <p className="mb-1 text-xs font-black uppercase tracking-[0.08em] text-[#00a884]">
            Nueva cuenta
          </p>
          <h1 className="text-3xl font-bold text-[#111b21]">Registro</h1>
          <p className="mt-2 text-sm text-[#667781]">
            El usuario se crea con los campos exactos que espera el backend.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 max-md:grid-cols-1">
          <label className="grid gap-2 text-sm font-bold text-[#111b21]">
            Nombre
            <input
              name="nombre"
              value={form.nombre}
              onChange={updateField}
              required
              maxLength={25}
              className="w-full rounded-xl border border-[#d5dadd] bg-white px-4 py-3 text-sm outline-none focus:border-[#00a884] focus:ring-2 focus:ring-[#00a884]/20"
            />
          </label>

          <label className="grid gap-2 text-sm font-bold text-[#111b21]">
            Apellido
            <input
              name="apellido"
              value={form.apellido}
              onChange={updateField}
              required
              maxLength={25}
              className="w-full rounded-xl border border-[#d5dadd] bg-white px-4 py-3 text-sm outline-none focus:border-[#00a884] focus:ring-2 focus:ring-[#00a884]/20"
            />
          </label>

          <label className="grid gap-2 text-sm font-bold text-[#111b21]">
            Username
            <input
              name="username"
              value={form.username}
              onChange={updateField}
              required
              maxLength={6}
              className="w-full rounded-xl border border-[#d5dadd] bg-white px-4 py-3 text-sm outline-none focus:border-[#00a884] focus:ring-2 focus:ring-[#00a884]/20"
            />
          </label>

          <label className="grid gap-2 text-sm font-bold text-[#111b21]">
            Email
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={updateField}
              required
              maxLength={50}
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
              maxLength={16}
              className="w-full rounded-xl border border-[#d5dadd] bg-white px-4 py-3 text-sm outline-none focus:border-[#00a884] focus:ring-2 focus:ring-[#00a884]/20"
            />
          </label>

          <label className="grid gap-2 text-sm font-bold text-[#111b21]">
            Usuario padre / referido
            <input
              name="usuConsecUser"
              value={form.usuConsecUser}
              onChange={updateField}
              maxLength={5}
              placeholder="Opcional"
              className="w-full rounded-xl border border-[#d5dadd] bg-white px-4 py-3 text-sm outline-none focus:border-[#00a884] focus:ring-2 focus:ring-[#00a884]/20"
            />
          </label>
        </div>

        <div className="grid gap-3 rounded-2xl border border-[#d5dadd] bg-[#f7f8fa] p-4">
          <p className="m-0 font-black text-[#111b21]">Ubicación</p>

          <div className="grid grid-cols-3 gap-4 max-md:grid-cols-1">
            <label className="grid gap-2 text-sm font-bold text-[#111b21]">
              País
              <select
                value={selectedCountry}
                onChange={(event) => setSelectedCountry(event.target.value)}
                disabled={loadingLocations}
                required
                className="w-full rounded-xl border border-[#d5dadd] bg-white px-4 py-3 text-sm outline-none focus:border-[#00a884] focus:ring-2 focus:ring-[#00a884]/20 disabled:opacity-60"
              >
                <option value="">Selecciona país</option>
                {countries.map((item) => (
                  <option key={item.codUbica} value={item.codUbica}>
                    {item.nomUbica}
                  </option>
                ))}
              </select>
            </label>

            <label className="grid gap-2 text-sm font-bold text-[#111b21]">
              Región
              <select
                value={selectedRegion}
                onChange={(event) => setSelectedRegion(event.target.value)}
                disabled={!selectedCountry || regions.length === 0}
                className="w-full rounded-xl border border-[#d5dadd] bg-white px-4 py-3 text-sm outline-none focus:border-[#00a884] focus:ring-2 focus:ring-[#00a884]/20 disabled:opacity-60"
              >
                <option value="">Usar país / seleccionar región</option>
                {regions.map((item) => (
                  <option key={item.codUbica} value={item.codUbica}>
                    {item.nomUbica}
                  </option>
                ))}
              </select>
            </label>

            <label className="grid gap-2 text-sm font-bold text-[#111b21]">
              Ciudad
              <select
                value={
                  cities.some((item) => item.codUbica === form.codUbica)
                    ? form.codUbica
                    : ""
                }
                onChange={handleCityChange}
                disabled={!selectedRegion || cities.length === 0}
                className="w-full rounded-xl border border-[#d5dadd] bg-white px-4 py-3 text-sm outline-none focus:border-[#00a884] focus:ring-2 focus:ring-[#00a884]/20 disabled:opacity-60"
              >
                <option value="">Usar país/región</option>
                {cities.map((item) => (
                  <option key={item.codUbica} value={item.codUbica}>
                    {item.nomUbica}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <p className="m-0 text-sm text-[#667781]">
            Código que se enviará al backend:{" "}
            <strong className="text-[#111b21]">{selectedLocationLabel}</strong>
          </p>
        </div>

        <button
          type="submit"
          disabled={loading || !form.codUbica}
          className="rounded-xl bg-[#00a884] px-4 py-3 font-black text-white transition hover:bg-[#008f72] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Creando..." : "Crear cuenta"}
        </button>

        <p className="text-center text-sm text-[#667781]">
          ¿Ya tienes cuenta?{" "}
          <Link className="font-bold text-[#00a884]" to="/login">
            Inicia sesión
          </Link>
        </p>
      </form>
    </section>
  );
}

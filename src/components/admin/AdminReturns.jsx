import { useEffect, useMemo, useState } from "react";
import * as loansService from "../../services/loansService";
import ReturnModal from "./ReturnModal";
import formatDate from "../../utils/format";
import { normalize } from "../../utils/text";

const AdminReturns = () => {
    const [loans, setLoans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [reloadKey, setReloadKey] = useState(0);
    const [search, setSearch] = useState("");
    const [selected, setSelected] = useState(null);
    const [notice, setNotice] = useState("");

    useEffect(() => {
        let cancelled = false;

        const loadLoans = async () => {
            setLoading(true);
            setError("");
            try {
                const data = await loansService.getLoans();
                if (!cancelled) setLoans(data);
            } catch (err) {
                if (!cancelled) setError(err.message);
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        loadLoans();
        return () => {
            cancelled = true;
        };
    }, [reloadKey]);

    // El aviso de éxito desaparece solo
    useEffect(() => {
        if (!notice) return;
        const id = setTimeout(() => setNotice(""), 4500);
        return () => clearTimeout(id);
    }, [notice]);

    const pending = useMemo(
        () =>
            loans
                .filter((l) => l.estatus === "ACTIVO")
                .sort((a, b) => new Date(b.horaSalida) - new Date(a.horaSalida)),
        [loans]
    );

    const visible = useMemo(() => {
        const term = normalize(search.trim()).replace(/^#/, "");
        if (!term) return pending;
        return pending.filter((l) =>
            normalize(`${l.loanId} ${l.item} ${l.usuario} ${l.matricula} ${l.canchaOActividad}`).includes(term)
        );
    }, [pending, search]);

    const handleSearchChange = (e) => setSearch(e.target.value);
    const handleClearSearch = () => setSearch("");
    const handleReload = () => setReloadKey((k) => k + 1);
    const handleSelect = (loan) => setSelected(loan);
    const handleCloseModal = (refresh) => {
        setSelected(null);
        if (refresh) handleReload();
    };
    const handleReturned = (message) => {
        setSelected(null);
        setNotice(message);
        handleReload();
    };

    return (
        <>
            {!loading && !error && pending.length > 0 && (
                <div className="admin-filters">
                    <input
                        className="search"
                        type="search"
                        placeholder="Buscar por folio, material, solicitante o matrícula"
                        value={search}
                        onChange={handleSearchChange}
                    />
                </div>
            )}

            <div className="admin-bar">
                <span className="admin-bar__count">
                    {search.trim() ? (
                        <>Mostrando <strong>{visible.length}</strong> de {pending.length} pendientes</>
                    ) : (
                        <>Préstamos pendientes de devolución: <strong>{loading ? "…" : pending.length}</strong></>
                    )}
                </span>
            </div>

            {notice && <div className="toast" role="status">✓ {notice}</div>}

            {loading && <div className="state"><p>Cargando préstamos...</p></div>}

            {!loading && error && (
                <div className="state state--error">
                    <h2>No pudimos cargar los préstamos</h2>
                    <p>{error}</p>
                    <button className="btn-request btn-request--inline" onClick={handleReload}>Reintentar</button>
                </div>
            )}

            {!loading && !error && pending.length === 0 && (
                <div className="state">
                    <h2>No hay préstamos pendientes de devolución</h2>
                    <p>Cuando un alumno solicite material, su vale aparecerá aquí.</p>
                </div>
            )}

            {!loading && !error && pending.length > 0 && visible.length === 0 && (
                <div className="state">
                    <img src="/public/compass-status-icon.png" alt="Compass" className="state__image" />
                    <h2>No hay préstamos con esta búsqueda</h2>
                    <p>Prueba con otro folio, material o solicitante.</p>
                    <button className="btn-request btn-request--inline" onClick={handleClearSearch}>
                        ↺ Limpiar búsqueda
                    </button>
                </div>
            )}

            {!loading && !error && visible.length > 0 && (
                <div className="table-wrap">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Folio</th>
                                <th>Material</th>
                                <th>Solicitante</th>
                                <th>Cancha / actividad</th>
                                <th>Hora de salida</th>
                                <th className="actions">Acción</th>
                            </tr>
                        </thead>
                        <tbody>
                            {visible.map((loan) => (
                                <tr key={loan.loanId}>
                                    <td><span className="badge badge--code">#{loan.loanId}</span></td>
                                    <td><strong>{loan.cantidad}x {loan.item}</strong></td>
                                    <td>
                                        {loan.usuario}
                                        <br />
                                        <small className="muted">{loan.matricula}</small>
                                    </td>
                                    <td>{loan.canchaOActividad}</td>
                                    <td>{formatDate(loan.horaSalida)}</td>
                                    <td className="actions">
                                        <button className="btn-primary btn-primary--inline" onClick={() => handleSelect(loan)}>
                                            Registrar devolución
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {selected && <ReturnModal loan={selected} onClose={handleCloseModal} onReturned={handleReturned} />}
        </>
    );
}

export default AdminReturns;
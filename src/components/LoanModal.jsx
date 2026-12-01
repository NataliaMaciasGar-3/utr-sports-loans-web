import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Modal from "./Modal";
import { createLoan } from "../services/loansService";
import "./admin/ItemFormModal.css";
import "./LoanModal.css";

const PLACES = [
    "Cancha de fútbol",
    "Cancha de Basquetbol",
    "Gimnasio",
    "Voleybol",
];
const OTHER = "__otro__";

const formatDate = (value) =>
    value ? new Date(value).toLocaleString("es-MX", { dateStyle: "medium", timeStyle: "short" }) : "—";

export default function LoanModal({ item, onClose, onCreated }) {
    const navigate = useNavigate();
    const max = item.disponibles;

    const [cantidad, setCantidad] = useState("1");
    const [place, setPlace] = useState("");
    const [customPlace, setCustomPlace] = useState("");
    const [accepted, setAccepted] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [fieldErrors, setFieldErrors] = useState({});
    const [created, setCreated] = useState(null); // respuesta de la API al crear

    const isOther = place === OTHER;
    const finalPlace = isOther ? customPlace.trim() : place;

    const clearFieldError = (name) => setFieldErrors((prev) => ({ ...prev, [name]: "" }));

    const handleQuantityChange = (e) => {
        setCantidad(e.target.value.replace(/\D/g, ""));
        clearFieldError("cantidad");
    };
    const handleStep = (delta) => {
        const next = Math.min(max, Math.max(1, (Number(cantidad) || 0) + delta));
        setCantidad(String(next));
        clearFieldError("cantidad");
    };
    const handlePlaceChange = (e) => {
        setPlace(e.target.value);
        clearFieldError("canchaOActividad");
    };
    const handleCustomPlaceChange = (e) => {
        setCustomPlace(e.target.value);
        clearFieldError("canchaOActividad");
    };
    const handleAcceptedChange = (e) => {
        setAccepted(e.target.checked);
        clearFieldError("accepted");
    };

    const validate = () => {
        const errors = {};
        const qty = Number(cantidad);
        if (!qty || qty < 1) errors.cantidad = "Indica al menos 1 unidad";
        else if (qty > max) errors.cantidad = `Máximo ${max} unidades disponibles`;
        if (!place) errors.canchaOActividad = "Selecciona la cancha o actividad";
        else if (isOther && !customPlace.trim()) errors.canchaOActividad = "Escribe la cancha o actividad";
        if (!accepted) errors.accepted = "Debes aceptar el compromiso";
        return errors;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        const errors = validate();
        setFieldErrors(errors);
        if (Object.keys(errors).length) return;

        setLoading(true);
        try {
            const loan = await createLoan({
                itemId: item.id,
                cantidad: Number(cantidad),
                canchaOActividad: finalPlace,
            });
            setCreated(loan);
            onCreated(); // refresca el stock del catálogo
        } catch (err) {
            if (err.errors?.length) {
                setFieldErrors(Object.fromEntries(err.errors.map((x) => [x.campo, x.mensaje])));
            } else {
                setError(err.message); // por ejemplo 409: sin stock suficiente
            }
        } finally {
            setLoading(false);
        }
    };

    const handleGoToLoans = () => {
        onClose();
        navigate("/loans");
    };

    return (
        <Modal title="Solicitar préstamo" onClose={onClose} busy={loading}>
            {created ? (
                <div className="modal__body loan-success">
                    <div className="loan-success__icon">✓</div>
                    <h3>¡Vale confirmado!</h3>
                    <p>Presenta este folio en la ventanilla de Coordinación Deportiva para recoger tu material.</p>

                    <dl className="loan-summary">
                        <div><dt>Folio de préstamo</dt><dd><strong>#{created.loanId}</strong></dd></div>
                        <div><dt>Material</dt><dd>{cantidad}x {item.nombre}</dd></div>
                        <div><dt>Cancha o actividad</dt><dd>{finalPlace}</dd></div>
                        <div><dt>Hora de salida</dt><dd>{formatDate(created.horaSalida)}</dd></div>
                    </dl>

                    <div className="modal__actions">
                        <button className="btn-outline btn-block" onClick={onClose}>Seguir explorando</button>
                        <button className="btn-primary btn-block" onClick={handleGoToLoans}>Ver mis préstamos</button>
                    </div>
                </div>
            ) : (
                <form className="modal__body form-modal" onSubmit={handleSubmit} noValidate>
                    <div className="loan-item">
                        <div className="loan-item__top">
                            <span>{item.codigo} · {item.deporte}</span>
                            <span className="badge badge--good">{item.estadoFisico}</span>
                        </div>
                        <strong>{item.nombre}</strong>
                        <span className="loan-item__stock">{item.disponibles} unidades disponibles en bodega</span>
                    </div>

                    {error && <div className="alert" role="alert">⚠ {error}</div>}

                    <div className="field">
                        <label htmlFor="cantidad">Cantidad <span className="field__hint">Máx. {max}</span></label>
                        <div className="stepper">
                            <button type="button" onClick={() => handleStep(-1)} aria-label="Restar">−</button>
                            <input
                                id="cantidad"
                                inputMode="numeric"
                                value={cantidad}
                                onChange={handleQuantityChange}
                                className={fieldErrors.cantidad ? "is-invalid" : ""}
                                autoComplete="off"
                            />
                            <button type="button" onClick={() => handleStep(1)} aria-label="Sumar">+</button>
                        </div>
                        {fieldErrors.cantidad && <span className="field__error">{fieldErrors.cantidad}</span>}
                    </div>

                    <div className="field">
                        <label htmlFor="place">Cancha o actividad</label>
                        <select
                            id="place"
                            value={place}
                            onChange={handlePlaceChange}
                            required
                            className={fieldErrors.canchaOActividad && !isOther ? "is-invalid" : ""}
                        >
                            <option value="" disabled>Selecciona una opción</option>
                            {PLACES.map((p) => (
                                <option key={p} value={p}>{p}</option>
                            ))}
                            <option value={OTHER}>Otro…</option>
                        </select>
                        {isOther && (
                            <input
                                aria-label="Cancha o actividad"
                                placeholder="Ej. Torneo interfacultades"
                                value={customPlace}
                                onChange={handleCustomPlaceChange}
                                className={fieldErrors.canchaOActividad ? "is-invalid" : ""}
                                autoComplete="off"
                                autoFocus
                            />
                        )}
                        {fieldErrors.canchaOActividad && (
                            <span className="field__error">{fieldErrors.canchaOActividad}</span>
                        )}
                    </div>

                    <label className="check">
                        <input type="checkbox" checked={accepted} onChange={handleAcceptedChange} />
                        <span>Me comprometo a cuidar el material y devolverlo en bodega al finalizar la actividad.</span>
                    </label>
                    {fieldErrors.accepted && <span className="field__error">{fieldErrors.accepted}</span>}

                    <div className="modal__actions">
                        <button type="button" className="btn-outline btn-block" onClick={onClose} disabled={loading}>
                            Cancelar
                        </button>
                        <button type="submit" className="btn-primary btn-block" disabled={loading}>
                            {loading ? "Enviando..." : "Confirmar"}
                        </button>
                    </div>
                </form>
            )}
        </Modal>
    );
}
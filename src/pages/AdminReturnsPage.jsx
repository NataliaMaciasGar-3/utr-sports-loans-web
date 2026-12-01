import PageHeader from "../components/PageHeader";
import AdminReturns from "../components/admin/AdminReturns";
import "./Admin.css";

export default function AdminReturnsPage() {
    return (
        <>
            <PageHeader title="Devoluciones" subtitle="Recepción del material prestado en bodega." />
            <AdminReturns />
        </>
    );
}
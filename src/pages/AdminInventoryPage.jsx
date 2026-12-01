import PageHeader from "../components/PageHeader";
import AdminInventory from "../components/admin/AdminInventory";
import "./Admin.css";

export default function AdminInventoryPage() {
    return (
        <>
            <PageHeader title="Inventario" subtitle="Alta y edición del material deportivo." />
            <AdminInventory />
        </>
    );
}
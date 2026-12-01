import PageHeader from "../components/PageHeader";
import AdminUsers from "../components/admin/AdminUsers";
import "./Admin.css";

export default function AdminUsersPage() {
    return (
        <>
            <PageHeader title="Usuarios" subtitle="Control de roles y estado de las cuentas." />
            <AdminUsers />
        </>
    );
}
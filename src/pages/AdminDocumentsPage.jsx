import { Navigate } from "react-router-dom";

// Ancienne adresse conservée pour les favoris : tout est désormais regroupé
// dans l'onglet unique « Référentiels », section « Base documentaire ».
export default function AdminDocumentsPage() {
  return <Navigate to="/admin/referentiels?section=documents" replace />;
}

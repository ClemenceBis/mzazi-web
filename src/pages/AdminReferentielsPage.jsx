import { useSearchParams } from "react-router-dom";
import { BookOpenText, BrainCircuit } from "lucide-react";
import AdminLayout from "../components/AdminLayout.jsx";
import PageHeader from "../components/PageHeader.jsx";
import ReglesExpertSection from "../components/ReglesExpertSection.jsx";
import DocumentsChatbotSection from "../components/DocumentsChatbotSection.jsx";

const SECTIONS = [
  {
    id: "expert",
    label: "Système expert",
    icon: BrainCircuit,
    description: "Règles SI/ALORS au format JSON",
    format: ".json",
  },
  {
    id: "chatbot",
    label: "Chatbot",
    icon: BookOpenText,
    description: "Documents de connaissance au format Markdown",
    format: ".md",
  },
];

export default function AdminReferentielsPage() {
  const [params, setParams] = useSearchParams();
  const demandee = params.get("section");
  const sectionActive = SECTIONS.some(({ id }) => id === demandee) ? demandee : "expert";

  return (
    <AdminLayout title="Référentiels">
      <PageHeader
        eyebrow="Référentiels"
        title="Les connaissances de la plateforme"
        description="Gérez les deux bases de connaissances : les règles du système expert (JSON) et les documents du chatbot (Markdown)."
      />

      <div className="mb-8 grid gap-3 sm:grid-cols-2">
        {SECTIONS.map(({ id, label, icon: Icon, description, format }) => {
          const actif = sectionActive === id;
          return (
            <button
              key={id}
              onClick={() => setParams({ section: id }, { replace: true })}
              className={`flex items-start gap-3 rounded-2xl border px-4 py-4 text-left transition ${
                actif
                  ? "border-rose-300 bg-white shadow-sm ring-1 ring-rose-200"
                  : "border-blush-200 bg-white/60 hover:border-rose-200 hover:bg-white"
              }`}
            >
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${actif ? "bg-rose-500 text-white" : "bg-blush-100 text-wine-700"}`}>
                <Icon size={19} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <span className={`block text-sm font-bold ${actif ? "text-rose-600" : "text-wine-900"}`}>{label}</span>
                  <span className="rounded bg-blush-100 px-2 py-0.5 text-[12px] font-extrabold tracking-wide text-wine-700/70">{format}</span>
                </span>
                <span className="mt-1 block text-[13px] leading-relaxed text-wine-700/55">{description}</span>
              </span>
            </button>
          );
        })}
      </div>

      {sectionActive === "expert" && <ReglesExpertSection />}
      {sectionActive === "chatbot" && <DocumentsChatbotSection />}
    </AdminLayout>
  );
}

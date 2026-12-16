import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function FormField({
  label,
  type = "text",
  value,
  onChange,
  required = false,
  error,
  ...props
}) {
  const estMotDePasse = type === "password";
  const [motDePasseVisible, setMotDePasseVisible] = useState(false);
  const typeEffectif = estMotDePasse && motDePasseVisible ? "text" : type;

  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-wine-700">
        {label} {required && <span className="text-rose-500">*</span>}
      </span>
      <div className="relative">
        <input
          type={typeEffectif}
          value={value}
          onChange={onChange}
          required={required}
          className={`w-full rounded-2xl border-2 bg-white px-4 py-2.5 text-wine-900 outline-none transition placeholder:text-wine-700/30 ${
            estMotDePasse ? "pr-11" : ""
          } ${
            error
              ? "border-rose-500 focus:border-rose-500"
              : "border-blush-200 focus:border-rose-400"
          }`}
          {...props}
        />
        {estMotDePasse && (
          <button
            type="button"
            onClick={() => setMotDePasseVisible((visible) => !visible)}
            aria-label={motDePasseVisible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
            title={motDePasseVisible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
            className="absolute inset-y-0 right-0 flex items-center px-3 text-wine-700/60 transition hover:text-rose-500"
          >
            {motDePasseVisible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {error && <span className="mt-1 block text-[13px] font-medium text-rose-500">{error}</span>}
    </label>
  );
}

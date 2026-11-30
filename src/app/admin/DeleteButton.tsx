"use client";

// Delete se pehle confirm poochta hai. `action` ek server action hai.
export default function DeleteButton({ action, label = "Delete", message = "Delete this? This cannot be undone." }: {
  action: (formData: FormData) => void | Promise<void>;
  label?: string;
  message?: string;
}) {
  return (
    <button type="submit" formAction={action} formNoValidate className="adm-btn adm-btn-danger"
      onClick={(e) => { if (!confirm(message)) e.preventDefault(); }}>
      {label}
    </button>
  );
}

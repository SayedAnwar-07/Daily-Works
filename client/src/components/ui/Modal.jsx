import { X } from "lucide-react";
export default function Modal({
  open,
  onClose,
  title,
  children,
  wide = false,
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/35 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <section
        className={`max-h-[92vh] w-full overflow-y-auto w-fullt-3xl bg-[#f8f8f2] p-6 shadow-2xl sm:w-fullmd ${wide ? "max-w-2xl" : "max-w-lg"}`}
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-bold">{title}</h2>
          <button
            onClick={onClose}
            className="w-fullfull p-2 hover:bg-black/5"
            aria-label="Close"
          >
            <X size={19} />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}

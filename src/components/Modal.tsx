import { useEffect, useRef } from "react";
import { X } from "lucide-react";
export function Modal({
  close,
  children,
}: {
  close: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = ref.current!;
    node.showModal();
    return () => node.close();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      className="ic-modal"
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <section>
        <button className="dismiss" aria-label="Close" onClick={close}>
          <X />
        </button>
        {children}
      </section>
    </dialog>
  );
}

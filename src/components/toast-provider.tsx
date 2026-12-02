"use client";

import { Toast } from "@base-ui/react/toast";
import { CheckCircle2, Info, X, AlertCircle } from "lucide-react";

function ToastList() {
  const { toasts } = Toast.useToastManager();

  return toasts.map((toast) => {
    const Icon =
      toast.type === "success"
        ? CheckCircle2
        : toast.type === "error"
          ? AlertCircle
          : Info;

    return (
      <Toast.Root
        key={toast.id}
        toast={toast}
        className="absolute right-0 bottom-0 w-full origin-bottom rounded-2xl border border-line bg-cream p-1 text-ink card-shadow transition-all duration-300 data-starting-style:translate-y-5 data-starting-style:opacity-0 data-ending-style:translate-y-3 data-ending-style:opacity-0"
      >
        <Toast.Content className="flex items-start gap-3 p-3.5">
          <Icon
            className={`mt-0.5 size-5 shrink-0 ${
              toast.type === "error"
                ? "text-clay-deep"
                : toast.type === "success"
                  ? "text-moss"
                  : "text-ochre"
            }`}
          />
          <div className="min-w-0 flex-1">
            <Toast.Title className="text-sm font-bold" />
            <Toast.Description className="mt-0.5 text-sm leading-relaxed text-muted" />
          </div>
          <Toast.Close
            className="rounded-lg p-1 text-muted transition-colors hover:bg-paper hover:text-ink focus-ring"
            aria-label="Fechar aviso"
          >
            <X className="size-4" />
          </Toast.Close>
        </Toast.Content>
      </Toast.Root>
    );
  });
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  return (
    <Toast.Provider timeout={4500} limit={4}>
      {children}
      <Toast.Portal>
        <Toast.Viewport className="fixed right-4 bottom-4 z-[120] w-[min(23rem,calc(100vw-2rem))] outline-none sm:right-6 sm:bottom-6">
          <ToastList />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  );
}

export function useToast() {
  return Toast.useToastManager();
}

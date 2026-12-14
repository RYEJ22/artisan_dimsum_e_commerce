import type { ReactElement } from "react";

export default function StorefrontLoading(): ReactElement {
  return (
    <div className="mx-auto flex max-w-[1200px] flex-col gap-8 px-4 py-12 md:px-6">
      <div className="mx-auto h-8 w-56 animate-pulse rounded-full bg-surface-alt" />
      <div className="mx-auto h-64 w-full max-w-3xl animate-pulse rounded-[24px] bg-surface-alt" />
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="h-80 animate-pulse rounded-[20px] bg-surface-alt" />
        <div className="h-80 animate-pulse rounded-[20px] bg-surface-alt" />
        <div className="h-80 animate-pulse rounded-[20px] bg-surface-alt" />
      </div>
    </div>
  );
}

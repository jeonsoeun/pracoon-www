import type { Metadata } from "next";
import { ProtoSwitcher } from "./ProtoSwitcher";

/** The prototypes stay reachable by address but out of search results. */
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function ProtoLayout({ children }: LayoutProps<"/proto">) {
  return (
    <>
      {children}
      <ProtoSwitcher />
    </>
  );
}

import { ProtoSwitcher } from "./ProtoSwitcher";

export default function ProtoLayout({ children }: LayoutProps<"/proto">) {
  return (
    <>
      {children}
      <ProtoSwitcher />
    </>
  );
}

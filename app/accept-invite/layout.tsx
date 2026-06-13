import { PhoneShell } from "@/components/ios-frame";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <PhoneShell>{children}</PhoneShell>;
}

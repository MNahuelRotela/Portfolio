import { DocumentLayout, getMetadata, viewport } from "../../components/DocumentLayout";
export { viewport };
export const metadata = getMetadata("es");

export default function Layout({ children }: { children: React.ReactNode }) {
  return <DocumentLayout language="es">{children}</DocumentLayout>;
}

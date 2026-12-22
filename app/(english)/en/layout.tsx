import { DocumentLayout, getMetadata, viewport } from "../../../components/DocumentLayout";
export { viewport };
export const metadata = getMetadata("en");

export default function Layout({ children }: { children: React.ReactNode }) {
  return <DocumentLayout language="en">{children}</DocumentLayout>;
}

import { Layout } from "../components/layout/Layout";
import GovernmentUpdates from "../integrated/pages/GovernmentUpdates/GovernmentUpdates";

export function IntegratedGovernmentUpdatesPage() {
  return (
    <Layout withSidebar>
      <GovernmentUpdates />
    </Layout>
  );
}

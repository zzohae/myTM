import { HybridDashboard, loadDashboardData } from "@/components/dashboard/HybridDashboard";

export default async function HomePage() {
  const data = await loadDashboardData();
  return <HybridDashboard data={data} />;
}

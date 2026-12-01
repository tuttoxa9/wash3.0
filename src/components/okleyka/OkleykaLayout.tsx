import Layout from "@/components/layout/Layout";
import { useOkleykaContext } from "@/lib/context/OkleykaContext";

export default function OkleykaLayout() {
  const { state } = useOkleykaContext();

  return <Layout workspace="okleyka" outstandingCount={state.unpaidWorkersCount} />;
}

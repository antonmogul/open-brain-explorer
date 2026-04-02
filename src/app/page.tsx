import BrainExplorer from "@/components/BrainExplorer";
import regionMapData from "../../public/models/region-map.json";

export default function Home() {
  return <BrainExplorer regionMap={regionMapData} />;
}

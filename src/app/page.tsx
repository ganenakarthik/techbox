import { COMPONENTS_CATALOG } from "@/data/componentsCatalog";
import { HomePageClient } from "@/components/home/HomePageClient";

export default function HomePage() {
  const dealProducts = COMPONENTS_CATALOG.filter(
    (p) =>
      p.badge === "Bestseller" ||
      p.badge === "Limited Deal" ||
      (p.originalPrice && p.originalPrice > p.price)
  ).slice(0, 4);

  const devBoardProducts = COMPONENTS_CATALOG.filter(
    (p) => p.category === "Development Boards"
  ).slice(0, 8);

  const sensorProducts = COMPONENTS_CATALOG.filter(
    (p) => p.category === "Sensors"
  ).slice(0, 8);

  return (
    <HomePageClient
      dealProducts={dealProducts}
      devBoardProducts={devBoardProducts}
      sensorProducts={sensorProducts}
    />
  );
}

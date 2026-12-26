import {
  Armchair,
  Bike,
  BookOpen,
  Camera,
  Dumbbell,
  Laptop,
  Shirt,
  ShoppingBag,
} from "lucide-react";

interface CategoryIconProps {
  slug: string;
}

export function CategoryIcon({ slug }: CategoryIconProps) {
  const normalized = slug.toLowerCase();

  if (normalized.includes("electron")) return <Laptop className="h-5 w-5" />;
  if (normalized.includes("fashion") || normalized.includes("cloth"))
    return <Shirt className="h-5 w-5" />;
  if (normalized.includes("furnit") || normalized.includes("home"))
    return <Armchair className="h-5 w-5" />;
  if (
    normalized.includes("bicycl") ||
    normalized.includes("vehicle") ||
    normalized.includes("mobil")
  )
    return <Bike className="h-5 w-5" />;
  if (normalized.includes("book") || normalized.includes("station"))
    return <BookOpen className="h-5 w-5" />;
  if (normalized.includes("camera") || normalized.includes("photo"))
    return <Camera className="h-5 w-5" />;
  if (normalized.includes("sport") || normalized.includes("outdoor"))
    return <Dumbbell className="h-5 w-5" />;

  return <ShoppingBag className="h-5 w-5" />;
}

import { useNavigate } from "@tanstack/react-router";
import { Bike, Zap } from "lucide-react";
import type { BikeModel } from "../types";

interface BikeCardProps {
  bike: BikeModel;
}

export function BikeCard({ bike }: BikeCardProps) {
  const navigate = useNavigate();
  const isAvailable = bike.availableStock > 0;
  const stockPercent = (bike.availableStock / bike.totalStock) * 100;
  const stockColor =
    stockPercent > 50
      ? "text-primary"
      : stockPercent > 20
        ? "text-accent"
        : "text-destructive";
  const stockBarClass =
    stockPercent > 50
      ? "bg-primary"
      : stockPercent > 20
        ? "bg-accent"
        : "bg-destructive";

  return (
    <button
      type="button"
      className="card-elevated overflow-hidden cursor-pointer group transition-smooth hover:border-primary/50 hover:shadow-glow text-left w-full"
      onClick={() => navigate({ to: "/bikes/$id", params: { id: bike.id } })}
      aria-label={`View ${bike.name} details`}
      data-ocid={`bike-card-${bike.id}`}
    >
      <div className="relative aspect-[16/9] overflow-hidden bg-muted">
        <img
          src={bike.image}
          alt={bike.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-smooth"
        />
        <div className="absolute top-2 right-2">
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-sm text-xs font-semibold ${
              isAvailable ? "badge-green" : "bg-destructive/20 text-destructive"
            }`}
          >
            <Bike className="h-3 w-3" />
            {isAvailable ? `${bike.availableStock} left` : "Unavailable"}
          </span>
        </div>
        <div className="absolute top-2 left-2">
          <span className="badge-orange text-xs">{bike.category}</span>
        </div>
      </div>
      <div className="p-3 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display font-semibold text-foreground text-sm leading-tight line-clamp-1">
            {bike.name}
          </h3>
          <div className="text-right shrink-0">
            <span className="text-primary font-bold text-sm">
              ₹{bike.dailyRate}
            </span>
            <span className="text-muted-foreground text-xs">/day</span>
          </div>
        </div>
        <p className="text-xs text-muted-foreground line-clamp-2">
          {bike.description}
        </p>
        <div className="flex flex-wrap gap-1">
          {bike.features.slice(0, 3).map((f) => (
            <span
              key={f}
              className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-secondary rounded-sm text-xs text-secondary-foreground"
            >
              <Zap className="h-2.5 w-2.5 text-primary" />
              {f}
            </span>
          ))}
        </div>
        <div className="pt-1">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-muted-foreground">Stock</span>
            <span className={`${stockColor} font-medium`}>
              {bike.availableStock}/{bike.totalStock}
            </span>
          </div>
          <div className="h-1 bg-muted rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-smooth ${stockBarClass}`}
              style={{ width: `${stockPercent}%` }}
            />
          </div>
        </div>
      </div>
    </button>
  );
}

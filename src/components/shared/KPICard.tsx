import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ArrowUpRight, ArrowDownRight, Edit2, Trash2, RefreshCw, AlertCircle, LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface KPICardProps {
  id?: string;
  title: string;
  value: number | string;
  unit?: string;
  change?: number;
  trend?: "up" | "down" | "neutral";
  icon: LucideIcon;
  color?: "primary" | "success" | "warning" | "info" | "custom";
  customColor?: string;
  onClick?: () => void;
  isCustom?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
}

const getColorClasses = (color: string, customColor?: string) => {
  if (color === "custom" && customColor) {
    return {
      iconBg: "bg-opacity-15",
      iconText: "text-opacity-100",
      cardBg: "",
      cardBorder: "",
      iconStyle: { backgroundColor: `${customColor}26`, color: customColor },
      cardStyle: { 
        background: `linear-gradient(135deg, ${customColor}15, ${customColor}08, ${customColor}03)`,
        borderColor: `${customColor}30`
      }
    };
  }

  const colorMap = {
    primary: { 
      iconBg: "bg-primary/15", 
      iconText: "text-primary",
      cardBg: "bg-gradient-to-br from-primary/12 via-primary/8 to-primary/3",
      cardBorder: "border-primary/20",
      iconStyle: undefined,
      cardStyle: undefined
    },
    success: { 
      iconBg: "bg-emerald-500/15", 
      iconText: "text-emerald-700 dark:text-emerald-300",
      cardBg: "bg-gradient-to-br from-emerald-100/80 via-emerald-50/60 to-emerald-25/20 dark:from-emerald-950/40 dark:via-emerald-900/25 dark:to-emerald-800/10",
      cardBorder: "border-emerald-300/40 dark:border-emerald-700/40",
      iconStyle: undefined,
      cardStyle: undefined
    },
    warning: { 
      iconBg: "bg-amber-500/15", 
      iconText: "text-amber-700 dark:text-amber-300",
      cardBg: "bg-gradient-to-br from-amber-100/80 via-amber-50/60 to-amber-25/20 dark:from-amber-950/40 dark:via-amber-900/25 dark:to-amber-800/10",
      cardBorder: "border-amber-300/40 dark:border-amber-700/40",
      iconStyle: undefined,
      cardStyle: undefined
    },
    info: { 
      iconBg: "bg-sky-500/15", 
      iconText: "text-sky-700 dark:text-sky-300",
      cardBg: "bg-gradient-to-br from-sky-100/80 via-sky-50/60 to-sky-25/20 dark:from-sky-950/40 dark:via-sky-900/25 dark:to-sky-800/10",
      cardBorder: "border-sky-300/40 dark:border-sky-700/40",
      iconStyle: undefined,
      cardStyle: undefined
    }
  };

  return colorMap[color as keyof typeof colorMap] || colorMap.primary;
};

export const KPICard = ({
  id,
  title,
  value,
  unit,
  change,
  trend = "neutral",
  icon: Icon,
  color = "primary",
  customColor,
  onClick,
  isCustom = false,
  onEdit,
  onDelete,
  loading = false,
  error,
  onRetry
}: KPICardProps) => {
  const colorClasses = getColorClasses(color, customColor);
  const isClickable = onClick && !loading && !error;

  if (loading) {
    return (
      <Card className="relative overflow-hidden">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3 flex-1">
              <Skeleton className="h-9 w-9 rounded-lg" />
              <div className="flex-1">
                <Skeleton className="h-4 w-24 mb-2" />
                <Skeleton className="h-8 w-16" />
              </div>
            </div>
            <Skeleton className="h-6 w-12" />
          </div>
        </CardContent>
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="border-destructive/50">
        <CardContent className="p-6">
          <Alert variant="destructive" className="border-0 p-0 bg-transparent">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="ml-2">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{title}</p>
                  <p className="text-sm mt-1">{error}</p>
                </div>
                {onRetry && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={onRetry}
                    className="ml-2"
                  >
                    <RefreshCw className="h-3 w-3 mr-1" />
                    Retry
                  </Button>
                )}
              </div>
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  const CardComponent = isClickable ? 'button' : 'div';

  return (
    <CardComponent
      className={cn(
        "rounded-lg border text-card-foreground shadow-sm",
        "relative group transition-all duration-300 ease-in-out",
        "hover:shadow-lg hover:-translate-y-1",
        "backdrop-blur-sm",
        isClickable && "cursor-pointer hover:scale-[1.02] text-left w-full",
        isCustom && "ring-1 ring-primary/20",
        color === "custom" ? "" : colorClasses.cardBg,
        color === "custom" ? "" : colorClasses.cardBorder
      )}
      style={color === "custom" ? colorClasses.cardStyle : undefined}
      onClick={isClickable ? onClick : undefined}
      role={isClickable ? "button" : undefined}
      type={isClickable ? "button" : undefined}
    >
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3 flex-1">
            <div
              className={cn(
                "p-2 rounded-lg transition-all duration-200",
                color === "custom" ? "" : colorClasses.iconBg
              )}
              style={color === "custom" ? colorClasses.iconStyle : undefined}
            >
              <Icon
                className={cn(
                  "h-5 w-5 transition-all duration-200",
                  color === "custom" ? "" : colorClasses.iconText
                )}
                style={color === "custom" ? { color: customColor } : undefined}
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-muted-foreground truncate">
                {title}
              </p>
              <div className="flex items-baseline space-x-1 mt-1">
                <p className="text-2xl font-bold text-foreground">
                  {typeof value === 'number' ? value.toLocaleString() : value}
                </p>
                {unit && (
                  <span className="text-sm text-muted-foreground font-medium">
                    {unit}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {change !== undefined && trend !== "neutral" && (
              <div className={cn(
                "flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium",
                trend === 'up'
                  ? 'text-green-700 bg-green-100 dark:text-green-400 dark:bg-green-900/30'
                  : 'text-red-700 bg-red-100 dark:text-red-400 dark:bg-red-900/30'
              )}>
                {trend === 'up' ?
                  <ArrowUpRight className="h-3 w-3" /> :
                  <ArrowDownRight className="h-3 w-3" />
                }
                <span>{Math.abs(change)}%</span>
              </div>
            )}
          </div>
        </div>

        {isCustom && (onEdit || onDelete) && !isClickable && (
          <div className="flex items-center justify-end space-x-1 mt-4 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            {onEdit && (
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit();
                }}
                className="h-8 w-8 p-0 hover:bg-primary/10"
                aria-label={`Edit ${title} KPI`}
              >
                <Edit2 className="h-3 w-3" />
              </Button>
            )}
            {onDelete && (
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete();
                }}
                className="h-8 w-8 p-0 hover:bg-destructive/10 hover:text-destructive"
                aria-label={`Delete ${title} KPI`}
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            )}
          </div>
        )}

        {/* Alternative: Show edit/delete as overlay when card is clickable */}
        {isCustom && (onEdit || onDelete) && isClickable && (
          <div className="absolute top-2 right-2 flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            {onEdit && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit();
                }}
                className="h-6 w-6 rounded-full bg-background/80 backdrop-blur-sm border border-border hover:bg-primary/10 flex items-center justify-center transition-colors"
                aria-label={`Edit ${title} KPI`}
              >
                <Edit2 className="h-3 w-3" />
              </button>
            )}
            {onDelete && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete();
                }}
                className="h-6 w-6 rounded-full bg-background/80 backdrop-blur-sm border border-border hover:bg-destructive/10 hover:text-destructive flex items-center justify-center transition-colors"
                aria-label={`Delete ${title} KPI`}
              >
                <Trash2 className="h-3 w-3" />
              </button>
            )}
          </div>
        )}
      </CardContent>

      {/* Hover effect overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none rounded-lg" />
    </CardComponent>
  );
};
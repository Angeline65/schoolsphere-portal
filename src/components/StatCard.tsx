import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  variant?: "default" | "parent" | "admin" | "principal";
  delay?: number;
}

export const StatCard = ({ title, value, icon: Icon, trend, variant = "default", delay = 0 }: StatCardProps) => {
  const variantStyles = {
    default: "bg-primary/10 text-primary",
    parent: "bg-parent/10 text-parent",
    admin: "bg-admin/10 text-admin",
    principal: "bg-principal/10 text-principal",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
    >
      <Card className="relative overflow-hidden group hover:shadow-lg transition-all duration-300 border-border/50 bg-card/80 backdrop-blur-sm">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">{title}</p>
              <p className="text-2xl font-bold tracking-tight">{value}</p>
              {trend && (
                <p className={cn(
                  "text-xs font-medium flex items-center gap-1",
                  trend.isPositive ? "text-green-600" : "text-red-600"
                )}>
                  {trend.isPositive ? "↑" : "↓"} {Math.abs(trend.value)}%
                  <span className="text-muted-foreground">vs last month</span>
                </p>
              )}
            </div>
            <div className={cn("p-3 rounded-xl transition-transform group-hover:scale-110", variantStyles[variant])}>
              <Icon className="h-6 w-6" />
            </div>
          </div>
        </CardContent>
        <div className={cn(
          "absolute bottom-0 left-0 right-0 h-1 opacity-0 group-hover:opacity-100 transition-opacity",
          variant === "parent" ? "gradient-parent" : 
          variant === "admin" ? "gradient-admin" : 
          variant === "principal" ? "gradient-principal" : 
          "gradient-primary"
        )} />
      </Card>
    </motion.div>
  );
};

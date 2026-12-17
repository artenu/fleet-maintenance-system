// src/components/common/Button.tsx
import {
  type ButtonProps,
  type ButtonVariant,
  type ButtonSize,
} from "@/types/components/common/commonTypes";

export default function Button({
  children,
  variant = "primary",
  size = "md",
  icon: Icon,
  iconPosition = "left",
  isLoading = false,
  className = "",
  disabled,
  ...props
}: ButtonProps) {
  // Base styling
  const baseClasses =
    "inline-flex items-center justify-center font-bold rounded-lg transition duration-150 focus:outline-none select-none disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer";

  // Varian warna
  const variantClasses: Record<ButtonVariant, string> = {
    primary:
      "bg-red-600 text-white hover:bg-red-700 active:bg-red-800 focus:ring-red-500/30 shadow-xs",
    secondary:
      "bg-slate-900 text-white hover:bg-slate-800 active:bg-slate-950 focus:ring-slate-500/30 shadow-xs",
    danger:
      "bg-rose-600 text-white hover:bg-rose-700 active:bg-rose-800 focus:ring-rose-500/30 shadow-xs",
    success:
      "bg-emerald-600 text-white hover:bg-emerald-700 active:bg-emerald-800 focus:ring-emerald-500/30 shadow-xs",
    warning:
      "bg-amber-600 text-white hover:bg-amber-700 active:bg-amber-800 focus:ring-amber-500/30 shadow-xs",
    outline:
      "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 active:bg-slate-100 focus:ring-slate-400/20 shadow-2xs",
    ghost:
      "bg-transparent text-slate-600 hover:bg-slate-100 active:bg-slate-200 focus:ring-slate-400/20",
  };

  // Ukuran
  const sizeClasses: Record<ButtonSize, string> = {
    xs: "px-2 py-0.5 text-[10px] gap-1",
    sm: "px-2.5 py-1.5 text-xs gap-1.5",
    md: "px-3.5 py-2 text-xs gap-2",
    lg: "px-5 py-2.5 text-sm gap-2.5",
  };

  const iconSizes: Record<ButtonSize, number> = { xs: 12, sm: 14, md: 16, lg: 18 };
  const iconSize = iconSizes[size];

  return (
    <button
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      disabled={disabled || isLoading}
      {...props}>
      {isLoading ? (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      ) : (
        <>
          {Icon && iconPosition === "left" && (
            <Icon size={iconSize} className="shrink-0" />
          )}
          {children}
          {Icon && iconPosition === "right" && (
            <Icon size={iconSize} className="shrink-0" />
          )}
        </>
      )}
    </button>
  );
}

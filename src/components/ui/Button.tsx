import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { Magnetic } from "./Magnetic";

type Variant = "primary" | "outline" | "ghost";
type Size = "md" | "lg";

const base =
  "group relative inline-flex items-center justify-center gap-3 overflow-hidden rounded-full font-sans uppercase tracking-[0.24em] transition-[color,background-color,border-color,box-shadow] duration-500 ease-[var(--ease-cinematic)] disabled:cursor-not-allowed disabled:opacity-50";

const variants: Record<Variant, string> = {
  primary:
    "bg-ivory text-void hover:bg-gold hover:shadow-[0_0_40px_-8px_rgb(214_183_122/0.6)]",
  outline: "border border-line-strong text-ivory hover:border-gold hover:text-gold",
  ghost: "text-ivory/80 hover:text-gold",
};

const sizes: Record<Size, string> = {
  md: "h-11 px-6 text-[10.5px]",
  lg: "h-14 px-8 text-[11px]",
};

type CommonProps = {
  variant?: Variant;
  size?: Size;
  magnetic?: boolean;
  icon?: boolean;
  children: ReactNode;
  className?: string;
};

function Inner({ children, icon }: { children: ReactNode; icon?: boolean }) {
  return (
    <>
      <span className="relative">{children}</span>
      {icon && (
        <ArrowUpRight
          aria-hidden
          className="relative h-3.5 w-3.5 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          strokeWidth={1.5}
        />
      )}
    </>
  );
}

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  magnetic = true,
  icon = false,
  children,
  className,
  ...rest
}: CommonProps & Omit<ComponentProps<typeof Link>, "children" | "className">) {
  const el = (
    <Link href={href} className={cn(base, variants[variant], sizes[size], className)} {...rest}>
      <Inner icon={icon}>{children}</Inner>
    </Link>
  );
  return magnetic ? <Magnetic>{el}</Magnetic> : el;
}

export function Button({
  variant = "primary",
  size = "md",
  magnetic = false,
  icon = false,
  children,
  className,
  ...rest
}: CommonProps & Omit<ComponentProps<"button">, "children" | "className">) {
  const el = (
    <button className={cn(base, variants[variant], sizes[size], className)} {...rest}>
      <Inner icon={icon}>{children}</Inner>
    </button>
  );
  return magnetic ? <Magnetic>{el}</Magnetic> : el;
}

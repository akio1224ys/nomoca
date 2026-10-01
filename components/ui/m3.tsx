"use client";

/**
 * Material Design 3 の部品を Tailwind で再現したもの
 * https://m3.material.io/components
 */

import { useEffect, useId, useRef, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Check } from "lucide-react";

function cx(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

// ---------- Buttons ----------

type ButtonVariant = "filled" | "tonal" | "outlined" | "text" | "elevated";

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  filled: "bg-primary text-on-primary disabled:bg-on-surface/12 disabled:text-on-surface/38",
  tonal:
    "bg-secondary-container text-on-secondary-container disabled:bg-on-surface/12 disabled:text-on-surface/38",
  outlined: "border border-outline text-primary disabled:border-on-surface/12 disabled:text-on-surface/38",
  text: "text-primary disabled:text-on-surface/38",
  elevated:
    "bg-surface-container-low text-primary elevation-1 disabled:bg-on-surface/12 disabled:text-on-surface/38 disabled:shadow-none",
};

export function Button({
  variant = "filled",
  icon: Icon,
  className,
  children,
  type = "button",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; icon?: LucideIcon }) {
  return (
    <button
      type={type}
      className={cx(
        "state-layer inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full label-large",
        "cursor-pointer disabled:cursor-default",
        Icon ? (variant === "text" ? "pr-4 pl-3" : "pr-6 pl-4") : variant === "text" ? "px-3" : "px-6",
        BUTTON_VARIANTS[variant],
        className,
      )}
      {...props}
    >
      {Icon && <Icon className="size-[18px]" aria-hidden />}
      {children}
    </button>
  );
}

type IconButtonVariant = "standard" | "filled" | "tonal" | "outlined";

const ICON_BUTTON_VARIANTS: Record<IconButtonVariant, string> = {
  standard: "text-on-surface-variant disabled:text-on-surface/38",
  filled: "bg-primary text-on-primary disabled:bg-on-surface/12 disabled:text-on-surface/38",
  tonal: "bg-secondary-container text-on-secondary-container disabled:bg-on-surface/12 disabled:text-on-surface/38",
  outlined: "border border-outline-variant text-on-surface-variant disabled:text-on-surface/38",
};

/** アイコンだけのボタン。label は読み上げ用の名前（必須） */
export function IconButton({
  icon: Icon,
  label,
  variant = "standard",
  className,
  type = "button",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  icon: LucideIcon;
  label: string;
  variant?: IconButtonVariant;
}) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cx(
        "state-layer inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full disabled:cursor-default",
        ICON_BUTTON_VARIANTS[variant],
        className,
      )}
      {...props}
    >
      <Icon className="size-6" aria-hidden />
    </button>
  );
}

// ---------- Cards ----------

type CardVariant = "elevated" | "filled" | "outlined";

const CARD_VARIANTS: Record<CardVariant, string> = {
  elevated: "bg-surface-container-low elevation-1",
  filled: "bg-surface-container-highest",
  outlined: "border border-outline-variant bg-surface",
};

export function Card({
  variant = "outlined",
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLElement> & { variant?: CardVariant }) {
  return (
    <section className={cx("rounded-md", CARD_VARIANTS[variant], className)} {...props}>
      {children}
    </section>
  );
}

// ---------- Text field（Outlined） ----------

export function TextField({
  label,
  leadingIcon: Leading,
  trailing,
  suffix,
  supportingText,
  error,
  className,
  id,
  ...props
}: Omit<React.InputHTMLAttributes<HTMLInputElement>, "placeholder"> & {
  label: string;
  leadingIcon?: LucideIcon;
  /** 入力欄の右端に置く部品（送信ボタンなど） */
  trailing?: ReactNode;
  /** 入力欄の中、文字の後ろに出す単位など */
  suffix?: string;
  supportingText?: ReactNode;
  error?: string;
}) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const supportId = `${inputId}-support`;
  const hasSupport = Boolean(error || supportingText);

  return (
    <div className={className}>
      <div className="relative">
        {Leading && (
          <Leading
            className={cx(
              "pointer-events-none absolute top-1/2 left-3 size-6 -translate-y-1/2",
              error ? "text-error" : "text-on-surface-variant",
            )}
            aria-hidden
          />
        )}
        <input
          id={inputId}
          placeholder=" "
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={hasSupport ? supportId : undefined}
          className={cx(
            "peer h-14 w-full rounded-xs border bg-transparent body-large text-on-surface outline-none",
            // 数字入力の増減ボタンと、入力候補（datalist）の ▼ を隠す
            "[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-calendar-picker-indicator]:!hidden",
            Leading ? "pl-12" : "pl-4",
            trailing ? "pr-14" : suffix ? "pr-14" : "pr-4",
            error
              ? "border-error focus:border-2 focus:border-error"
              : "border-outline hover:border-on-surface focus:border-2 focus:border-primary",
          )}
          {...props}
        />
        <label
          htmlFor={inputId}
          className={cx(
            // 枠線の上に重なるラベルの背景。置き場所の背景色に合わせて --field-bg で上書きできる
            "pointer-events-none absolute top-0 left-3 -translate-y-1/2 bg-[var(--field-bg,var(--md-surface))] px-1 body-small transition-all",
            "peer-placeholder-shown:top-1/2 peer-placeholder-shown:body-large",
            Leading && "peer-placeholder-shown:left-11",
            "peer-focus:top-0 peer-focus:left-3 peer-focus:body-small",
            error ? "text-error" : "text-on-surface-variant peer-focus:text-primary",
          )}
        >
          {label}
        </label>
        {suffix && !trailing && (
          <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 body-large text-on-surface-variant">
            {suffix}
          </span>
        )}
        {trailing && <div className="absolute top-1/2 right-2 -translate-y-1/2">{trailing}</div>}
      </div>
      {hasSupport && (
        <div id={supportId} className={cx("mt-1 px-4 body-small", error ? "text-error" : "text-on-surface-variant")}>
          {error || supportingText}
        </div>
      )}
    </div>
  );
}

// ---------- Chips ----------

export function Chip({
  icon: Icon,
  selected,
  disabled,
  className,
  children,
  onClick,
  title,
}: {
  icon?: LucideIcon;
  selected?: boolean;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
  onClick?: () => void;
  title?: string;
}) {
  const classes = cx(
    "inline-flex h-8 max-w-full items-center gap-2 rounded-sm label-large",
    Icon ? "pr-4 pl-2" : "px-4",
    selected
      ? "bg-secondary-container text-on-secondary-container"
      : disabled
        ? "border border-on-surface/12 text-on-surface/38"
        : "border border-outline-variant text-on-surface-variant",
    className,
  );
  const content = (
    <>
      {Icon && <Icon className={cx("size-[18px] shrink-0", !selected && !disabled && "text-primary")} aria-hidden />}
      <span className="truncate">{children}</span>
    </>
  );
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={cx("state-layer cursor-pointer", classes)} title={title}>
        {content}
      </button>
    );
  }
  return (
    <span className={classes} title={title}>
      {content}
    </span>
  );
}

// ---------- Segmented button ----------

export function SegmentedButtons<T extends string | number>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: string }[];
  value: T | null;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="flex h-10 w-full">
      {options.map((o, i) => {
        const selected = o.value === value;
        return (
          <button
            key={String(o.value)}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(o.value)}
            className={cx(
              "state-layer flex flex-1 cursor-pointer items-center justify-center gap-2 border border-outline label-large",
              i === 0 && "rounded-l-full",
              i === options.length - 1 && "rounded-r-full",
              i > 0 && "-ml-px",
              selected ? "bg-secondary-container text-on-secondary-container" : "text-on-surface",
            )}
          >
            {selected && <Check className="size-[18px]" aria-hidden />}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

// ---------- Progress indicator ----------

export function LinearProgress({
  value,
  max,
  label,
  trackClassName = "bg-primary-container",
}: {
  value: number;
  max: number;
  label: string;
  /** 残りの部分の色（置き場所の背景と同じ色だと見えなくなるため変更できる） */
  trackClassName?: string;
}) {
  const percent = Math.min((value / max) * 100, 100);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      className="flex h-2 w-full items-center gap-1"
    >
      {percent > 0 && (
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-700 ease-[cubic-bezier(0.2,0,0,1)]"
          style={{ width: `${percent}%` }}
        />
      )}
      {percent < 100 && (
        <div className={cx("relative h-full flex-1 rounded-full", trackClassName)}>
          <span className="absolute top-1/2 right-0 size-1 -translate-y-1/2 rounded-full bg-primary" />
        </div>
      )}
    </div>
  );
}

// ---------- Tabs（Primary） ----------

export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
}: {
  tabs: { value: T; label: string; icon: LucideIcon }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div role="tablist" className="flex border-b border-outline-variant">
      {tabs.map((t) => {
        const selected = t.value === value;
        const Icon = t.icon;
        return (
          <button
            key={t.value}
            role="tab"
            type="button"
            aria-selected={selected}
            onClick={() => onChange(t.value)}
            className={cx(
              "state-layer flex h-16 flex-1 cursor-pointer flex-col items-center justify-center gap-1 title-small",
              selected ? "text-primary" : "text-on-surface-variant",
            )}
          >
            <Icon className="size-6" aria-hidden />
            <span className="relative">
              {t.label}
              {selected && (
                <span className="absolute inset-x-0 -bottom-[11px] h-[3px] rounded-t-[3px] bg-primary" />
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

// ---------- Dialog ----------

export function Dialog({
  open,
  onClose,
  icon: Icon,
  title,
  children,
  actions,
}: {
  open: boolean;
  onClose: () => void;
  icon?: LucideIcon;
  title: string;
  children?: ReactNode;
  actions: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      className="m-auto w-[min(calc(100vw-48px),560px)] min-w-[280px] rounded-xl bg-surface-container-high p-6 [--field-bg:var(--md-surface-container-high)] text-on-surface elevation-3"
    >
      {open && (
        <>
          {Icon && <Icon className="mx-auto mb-4 size-6 text-secondary" aria-hidden />}
          <h2 className={cx("headline-small", Icon && "text-center")}>{title}</h2>
          {children && <div className="mt-4 body-medium text-on-surface-variant">{children}</div>}
          <div className="mt-6 flex flex-wrap justify-end gap-2">{actions}</div>
        </>
      )}
    </dialog>
  );
}

// ---------- Snackbar ----------

export function Snackbar({
  message,
  actionLabel,
  onAction,
  onClose,
}: {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  onClose: () => void;
}) {
  useEffect(() => {
    const t = setTimeout(onClose, 5000);
    return () => clearTimeout(t);
  }, [message, onClose]);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4">
      <div
        role="status"
        className="animate-snackbar-in pointer-events-auto flex min-h-12 w-full max-w-md items-center gap-2 rounded-xs bg-inverse-surface py-1 pr-2 pl-4 text-inverse-on-surface elevation-3"
      >
        <p className="flex-1 py-2 body-medium">{message}</p>
        {actionLabel && onAction && (
          <button
            type="button"
            onClick={() => {
              onAction();
              onClose();
            }}
            className="state-layer h-10 shrink-0 cursor-pointer rounded-full px-3 label-large text-inverse-primary"
          >
            {actionLabel}
          </button>
        )}
      </div>
    </div>
  );
}

// ---------- Top app bar ----------

export function TopAppBar({
  title,
  leading,
  trailing,
  centered,
}: {
  title: ReactNode;
  leading?: ReactNode;
  trailing?: ReactNode;
  centered?: boolean;
}) {
  return (
    <header className="sticky top-0 z-40 bg-surface/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-2xl items-center gap-1 px-1">
        <div className="flex w-12 justify-center">{leading}</div>
        <h1 className={cx("min-w-0 flex-1 truncate title-large", centered && "text-center")}>{title}</h1>
        <div className="flex min-w-12 justify-center">{trailing}</div>
      </div>
    </header>
  );
}

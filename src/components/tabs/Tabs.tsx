"use client";

import {
  createContext,
  useCallback,
  useContext,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";

interface TabsContextValue {
  baseId: string;
  value: string;
  setValue: (next: string) => void;
  registerTab: (value: string, el: HTMLButtonElement | null) => void;
  focusTab: (value: string) => void;
  orderedValues: () => string[];
}

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabsCtx(): TabsContextValue {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error("Tabs components must be used inside <Tabs>");
  return ctx;
}

interface TabsProps {
  defaultValue?: string;
  value?: string;
  onChange?: (value: string) => void;
  children: ReactNode;
  className?: string;
  idPrefix?: string;
}

export function Tabs({
  defaultValue,
  value: controlled,
  onChange,
  children,
  className = "",
  idPrefix,
}: TabsProps) {
  const reactId = useId();
  const baseId = idPrefix ?? `tabs-${reactId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const [internal, setInternal] = useState<string>(defaultValue ?? "");
  const isControlled = controlled !== undefined;
  const value = isControlled ? controlled : internal;

  const tabs = useRef<Map<string, HTMLButtonElement | null>>(new Map());
  const order = useRef<string[]>([]);

  const setValue = useCallback(
    (next: string) => {
      if (!isControlled) setInternal(next);
      onChange?.(next);
    },
    [isControlled, onChange],
  );

  const registerTab = useCallback(
    (val: string, el: HTMLButtonElement | null) => {
      if (el) {
        tabs.current.set(val, el);
        if (!order.current.includes(val)) order.current.push(val);
      } else {
        tabs.current.delete(val);
        order.current = order.current.filter((v) => v !== val);
      }
    },
    [],
  );

  const orderedValues = useCallback(() => {
    return order.current.filter((v) => tabs.current.has(v));
  }, []);

  const focusTab = useCallback((val: string) => {
    const el = tabs.current.get(val);
    el?.focus();
  }, []);

  const ctx = useMemo<TabsContextValue>(
    () => ({ baseId, value, setValue, registerTab, focusTab, orderedValues }),
    [baseId, value, setValue, registerTab, focusTab, orderedValues],
  );

  return (
    <TabsContext.Provider value={ctx}>
      <div className={className}>{children}</div>
    </TabsContext.Provider>
  );
}

interface TabListProps {
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
}

export function TabList({ children, className = "", ariaLabel }: TabListProps) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      aria-orientation="horizontal"
      className={className}
    >
      {children}
    </div>
  );
}

interface TabProps {
  value: string;
  children: ReactNode;
  className?: string;
  activeClassName?: string;
  inactiveClassName?: string;
  disabled?: boolean;
}

export function Tab({
  value,
  children,
  className = "",
  activeClassName = "",
  inactiveClassName = "",
  disabled,
}: TabProps) {
  const ctx = useTabsCtx();
  const isActive = ctx.value === value;
  const ref = useRef<HTMLButtonElement | null>(null);

  const setRef = (el: HTMLButtonElement | null) => {
    ref.current = el;
    ctx.registerTab(value, el);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const values = ctx.orderedValues();
    if (values.length === 0) return;
    const idx = values.indexOf(value);
    let nextIdx = idx;
    switch (e.key) {
      case "ArrowRight":
        nextIdx = (idx + 1) % values.length;
        break;
      case "ArrowLeft":
        nextIdx = (idx - 1 + values.length) % values.length;
        break;
      case "Home":
        nextIdx = 0;
        break;
      case "End":
        nextIdx = values.length - 1;
        break;
      default:
        return;
    }
    e.preventDefault();
    const nextValue = values[nextIdx];
    ctx.setValue(nextValue);
    ctx.focusTab(nextValue);
  };

  return (
    <button
      type="button"
      ref={setRef}
      role="tab"
      id={`${ctx.baseId}-tab-${value}`}
      aria-selected={isActive}
      aria-controls={`${ctx.baseId}-panel-${value}`}
      tabIndex={isActive ? 0 : -1}
      disabled={disabled}
      onClick={() => ctx.setValue(value)}
      onKeyDown={onKeyDown}
      className={`${className} ${isActive ? activeClassName : inactiveClassName}`}
    >
      {children}
    </button>
  );
}

interface TabPanelProps {
  value: string;
  children: ReactNode;
  className?: string;
  forceMount?: boolean;
}

export function TabPanel({
  value,
  children,
  className = "",
  forceMount,
}: TabPanelProps) {
  const ctx = useTabsCtx();
  const isActive = ctx.value === value;
  if (!isActive && !forceMount) return null;
  return (
    <div
      role="tabpanel"
      id={`${ctx.baseId}-panel-${value}`}
      aria-labelledby={`${ctx.baseId}-tab-${value}`}
      hidden={!isActive}
      tabIndex={0}
      className={className}
    >
      {children}
    </div>
  );
}

import React from "react";

const kinds = {
  task: {
    label: "Task",
    panel: "border-sap-green-500 bg-sap-green-50",
    heading: "text-sap-green-700",
  },
  note: {
    label: "Note",
    panel: "border-maximum-blue-500 bg-maximum-blue-50",
    heading: "text-maximum-blue-700",
  },
  warning: {
    label: "Warning",
    panel: "border-tuscan-sun-400 bg-tuscan-sun-50/50",
    heading: "text-tuscan-sun-700",
  },
};

type Props = { children: React.ReactNode };

function Callout({
  kind,
  children,
}: Props & { kind: keyof typeof kinds }) {
  const { label, panel, heading } = kinds[kind];
  return (
    <aside className={`callout my-6 border-l-3 px-4 py-3 ${panel}`}>
      <div className={`text-sm font-semibold ${heading}`}>{label}</div>
      {children}
    </aside>
  );
}

export const Task = (props: Props) => <Callout kind="task" {...props} />;
export const Note = (props: Props) => <Callout kind="note" {...props} />;
export const Warning = (props: Props) => <Callout kind="warning" {...props} />;

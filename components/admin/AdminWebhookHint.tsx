type Props = {
  actions: string[];
  note?: string;
};

export default function AdminWebhookHint({ actions, note }: Props) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
      <p className="font-semibold text-slate-800">Google Apps Script (Web App)</p>
      <p className="mt-1">
        Cần nhánh <code className="rounded bg-white px-1">doGet</code> trả JSON có mảng dòng (ví dụ{" "}
        <code className="rounded bg-white px-1">rows</code>, <code className="rounded bg-white px-1">data</code>)
        cho:{" "}
        {actions.map((a, i) => (
          <span key={a}>
            <code className="rounded bg-white px-1">action={a}</code>
            {i < actions.length - 1 ? ", " : ""}
          </span>
        ))}
        . Biến môi trường <code className="rounded bg-white px-1">GOOGLE_SHEETS_WEBHOOK_URL</code> hoặc{" "}
        <code className="rounded bg-white px-1">NEXT_PUBLIC_GOOGLE_SHEETS_WEBHOOK_URL</code> trùng URL Web App đã
        deploy.
      </p>
      {note ? <p className="mt-1 text-slate-500">{note}</p> : null}
    </div>
  );
}

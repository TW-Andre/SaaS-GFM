export function LoginNotepad() {
  // Array de objetos que você populará com suas chaves e valores reais
  const mockData = [
    { key: "UUID Empresa: Alpha Logística", value: "11111111-1111-1111-1111-111111111111" },
    { key: "UUID Empresa: Beta Transportes", value: "22222222-2222-2222-2222-222222222222" },
  ];

  return (
    <div className="absolute bottom-6 left-6 z-10 w-80 rounded-xl border border-slate-200 bg-white/80 p-5 shadow-lg backdrop-blur-md transition-all hover:bg-white/95 hidden md:block">
      <div className="mb-3 flex items-center gap-2 border-b border-slate-200 pb-3">
        <div className="h-2.5 w-2.5 rounded-full bg-blue-600"></div>
        <h4 className="text-sm font-semibold tracking-wide text-slate-800">
          Anotações de Acesso
        </h4>
      </div>
      
      <dl className="space-y-3 text-sm">
        {mockData.map((item, index) => (
          <div key={index} className="flex flex-col gap-0.5">
            <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
              {item.key}
            </dt>
            <dd className="font-mono text-slate-900 break-all bg-slate-100 px-2 py-1 rounded-md">
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
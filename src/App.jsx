=== boundDeviceId && d.active);
  const currentEmp = employees.find((e) => e.id === selectedEmpId) || employees[0];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* 顶部导航栏 */}
      <header className="sticky top-0 z-20 bg-white border-b border-slate-200 px-4 py-3 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-blue-600" />
              <h1 className="text-lg font-bold text-slate

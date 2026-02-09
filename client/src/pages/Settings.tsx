import { Settings as SettingsIcon } from 'lucide-react';

export function Settings() {
    return (
        <div>
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-slate-800">Settings</h1>
                <p className="text-slate-500 mt-1">Configure application settings</p>
            </div>

            <div className="bg-white rounded-2xl shadow-lg shadow-slate-200/50 p-6">
                <div className="flex items-center gap-4 text-slate-500">
                    <SettingsIcon size={48} className="text-slate-300" />
                    <div>
                        <h2 className="text-lg font-medium text-slate-700">Settings coming soon</h2>
                        <p className="text-sm">Additional configuration options will be available in future updates.</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

import BreadCrumb from '@/components/BreadCrumb';
import { IconPhoneIncoming, IconPhoneOff } from '@tabler/icons-react';

export default function CallHistoryPage() {
    return (
        <div className="space-y-5 p-4">
            <BreadCrumb />
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Call History</h1>
                <p className="mt-1 text-sm text-gray-500">View and manage all past voice interactions.</p>
            </div>

            <div className="flex flex-col items-center rounded-xl border border-gray-100 bg-white p-12 shadow-sm">
                <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-dashed border-gray-200">
                    <IconPhoneIncoming size={28} className="text-gray-300" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-gray-700">No Call History</h3>
                <p className="mt-2 max-w-md text-center text-sm text-gray-400">
                    Call history will appear here once the voice assistant module is activated in Phase 6.
                    All calls will be recorded, transcribed, and analysed automatically.
                </p>
                <div className="mt-4 rounded-full bg-gray-50 px-4 py-1.5 text-xs font-semibold text-gray-500">
                    Coming Soon
                </div>
            </div>
        </div>
    );
}

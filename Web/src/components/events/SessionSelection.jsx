import { Calendar, Clock } from 'lucide-react';

// Helper function to format date and time
const formatSessionTime = (start, end) => {
    const startDate = new Date(start);
    const endDate = new Date(end);

    const dateOptions = { day: 'numeric', month: 'long' };
    const timeOptions = { hour: '2-digit', minute: '2-digit', hour12: false };

    const dateStr = startDate.toLocaleDateString('vi-VN', dateOptions);
    const startTimeStr = startDate.toLocaleTimeString('vi-VN', timeOptions);
    const endTimeStr = endDate.toLocaleTimeString('vi-VN', timeOptions);

    return {
        date: dateStr,
        timeRange: `${startTimeStr} - ${endTimeStr}`,
    };
};

const SessionSelection = ({ sessions, selectedSession, onSessionSelect }) => {
    if (!sessions || sessions.length === 0) {
        return <p className="text-gray-400">Chưa có lịch diễn cho sự kiện này.</p>;
    }

    return (
        <div className="space-y-3">
            <h3 className="text-lg font-semibold text-white">Chọn suất diễn</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {sessions.map((session) => {
                    const { date, timeRange } = formatSessionTime(session.startDatetime, session.endDatetime);
                    const isSelected = selectedSession && selectedSession.id === session.id;

                    return (
                        <button
                            key={session.id}
                            onClick={() => onSessionSelect(session)}
                            className={`p-3 text-left border rounded-lg transition-all duration-200 ${
                                isSelected
                                    ? 'bg-green-500/10 border-green-500 shadow-lg shadow-green-500/10'
                                    : 'bg-gray-800/50 border-gray-700 hover:bg-gray-700/70 hover:border-gray-600'
                            }`}>
                            <div className="flex items-center gap-2 font-semibold text-white">
                                <Calendar className="w-4 h-4 text-gray-400" />
                                <span>{date}</span>
                            </div>
                            <div className="flex items-center gap-2 mt-1 text-sm text-gray-300">
                                <Clock className="w-4 h-4 text-gray-400" />
                                <span>{timeRange}</span>
                            </div>
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

export default SessionSelection;


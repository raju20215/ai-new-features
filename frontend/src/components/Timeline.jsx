import React from 'react';
import { Calendar, Clock } from 'lucide-react';

const Timeline = ({ events }) => {
    if (!events || events.length === 0) return <div className="text-gray-500 italic">No timeline data available.</div>;

    return (
        <div className="relative border-l-2 border-indigo-200 ml-4 space-y-8 py-4">
            {events.map((event, idx) => (
                <div key={idx} className="relative pl-8">
                    <div className="absolute -left-[9px] top-1 bg-white border-2 border-indigo-500 rounded-full p-1">
                        <div className="w-2 h-2 bg-indigo-500 rounded-full" />
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                        <div className="flex items-center gap-2 text-indigo-600 font-semibold mb-1">
                            <Calendar size={16} />
                            <span>{event.date}</span>
                        </div>
                        <p className="text-gray-700">{event.event}</p>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default Timeline;

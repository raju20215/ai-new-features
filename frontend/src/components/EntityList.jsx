import React from 'react';
import { User, Building, MapPin, Tag } from 'lucide-react';

const EntityList = ({ entities }) => {
    if (!entities || entities.length === 0) return <div className="text-gray-500 italic">No entities found.</div>;

    const getIcon = (label) => {
        switch (label) {
            case 'PERSON': return <User size={14} />;
            case 'ORG': return <Building size={14} />;
            case 'GPE': return <MapPin size={14} />;
            default: return <Tag size={14} />;
        }
    };

    const getColor = (label) => {
        switch (label) {
            case 'PERSON': return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'ORG': return 'bg-purple-100 text-purple-800 border-purple-200';
            case 'GPE': return 'bg-green-100 text-green-800 border-green-200';
            default: return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    return (
        <div className="flex flex-wrap gap-2">
            {entities.map((entity, idx) => (
                <div key={idx} className={`flex items-center gap-1 px-3 py-1 rounded-full text-sm border ${getColor(entity.label)}`}>
                    {getIcon(entity.label)}
                    <span className="font-medium">{entity.text}</span>
                    <span className="text-xs opacity-75 ml-1 uppercase">({entity.label})</span>
                </div>
            ))}
        </div>
    );
};

export default EntityList;

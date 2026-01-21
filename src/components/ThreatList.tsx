// src/components/ThreatList.tsx
import { Threat } from '../lib/supabase';
import { MessageSquare, Trash2 } from 'lucide-react';

interface ThreatListProps {
  threats: Threat[];
  loading: boolean;
  onDelete?: (threatId: string) => void;
  onShare?: (threat: Threat) => void;
  isAdmin?: boolean;
}

export function ThreatList({ threats, loading, onDelete, onShare, isAdmin }: ThreatListProps) {
  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
        <p className="text-slate-400 mt-4">Loading threats...</p>
      </div>
    );
  }

  if (threats.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="text-slate-400 text-lg">No threats found</div>
        <p className="text-slate-500 mt-2">Try adjusting your filters or add a new threat</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-slate-700">
            <th className="text-left py-3 px-4 text-slate-300 font-medium">Type</th>
            <th className="text-left py-3 px-4 text-slate-300 font-medium">IP/Domain</th>
            <th className="text-left py-3 px-4 text-slate-300 font-medium">Description</th>
            <th className="text-left py-3 px-4 text-slate-300 font-medium">Risk</th>
            <th className="text-left py-3 px-4 text-slate-300 font-medium">Detected</th>
            {isAdmin && <th className="text-left py-3 px-4 text-slate-300 font-medium">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {threats.map((threat) => (
            <tr key={threat.id} className="border-b border-slate-700 hover:bg-slate-750 transition-colors">
              <td className="py-3 px-4">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-900/30 text-blue-300">
                  {threat.threat_type}
                </span>
              </td>
              <td className="py-3 px-4">
                <div className="font-mono text-white">{threat.ip_or_domain}</div>
              </td>
              <td className="py-3 px-4 text-slate-300 max-w-xs truncate" title={threat.description}>
                {threat.description}
              </td>
              <td className="py-3 px-4">
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                  threat.risk_level === 'Critical' ? 'bg-red-900/30 text-red-300' :
                  threat.risk_level === 'High' ? 'bg-orange-900/30 text-orange-300' :
                  threat.risk_level === 'Medium' ? 'bg-yellow-900/30 text-yellow-300' :
                  'bg-green-900/30 text-green-300'
                }`}>
                  {threat.risk_level}
                </span>
              </td>
              <td className="py-3 px-4 text-slate-400">
                {new Date(threat.detected_at).toLocaleDateString()}
                <div className="text-xs text-slate-500">
                  {new Date(threat.detected_at).toLocaleTimeString()}
                </div>
              </td>
              {isAdmin && (
                <td className="py-3 px-4">
                  <div className="flex space-x-2">
                    {onShare && (
                      <button
                        onClick={() => onShare(threat)}
                        className="flex items-center space-x-1 text-blue-400 hover:text-blue-300 transition-colors text-sm bg-blue-900/20 hover:bg-blue-900/40 px-3 py-1 rounded"
                        title="Share to chat"
                      >
                        <MessageSquare className="w-4 h-4" />
                        <span>Share</span>
                      </button>
                    )}
                    {onDelete && (
                      <button
                        onClick={() => onDelete(threat.id)}
                        className="flex items-center space-x-1 text-red-400 hover:text-red-300 transition-colors text-sm bg-red-900/20 hover:bg-red-900/40 px-3 py-1 rounded"
                        title="Delete threat"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
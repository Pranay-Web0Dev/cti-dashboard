import { useState } from 'react';
import { Threat, supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Globe, Calendar, Trash2, AlertCircle } from 'lucide-react';

interface ThreatItemProps {
  threat: Threat;
  onDelete: () => void;
}

const riskColors = {
  Critical: 'bg-red-500/10 text-red-400 border-red-500/20',
  High: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
  Medium: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  Low: 'bg-green-500/10 text-green-400 border-green-500/20',
};

const threatTypeColors = {
  Phishing: 'bg-yellow-500/10 text-yellow-400',
  Malware: 'bg-red-500/10 text-red-400',
  DDoS: 'bg-orange-500/10 text-orange-400',
  Ransomware: 'bg-purple-500/10 text-purple-400',
};

export function ThreatItem({ threat, onDelete }: ThreatItemProps) {
  const { user } = useAuth();
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this threat?')) return;

    setDeleting(true);
    const { error } = await supabase
      .from('threats')
      .delete()
      .eq('id', threat.id);

    if (error) {
      console.error('Error deleting threat:', error);
      alert('Failed to delete threat');
    } else {
      onDelete();
    }
    setDeleting(false);
  };

  const canDelete = user?.id === threat.created_by;

  return (
    <div className="bg-slate-700 rounded-lg p-4 border border-slate-600 hover:border-slate-500 transition-colors">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center space-x-3 mb-2">
            <span className={`px-3 py-1 rounded-full text-xs font-medium border ${riskColors[threat.risk_level as keyof typeof riskColors] || riskColors.Low}`}>
              {threat.risk_level}
            </span>
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${threatTypeColors[threat.threat_type as keyof typeof threatTypeColors] || threatTypeColors.Malware}`}>
              {threat.threat_type}
            </span>
          </div>

          <div className="flex items-center space-x-2 mb-2">
            <Globe className="w-4 h-4 text-slate-400" />
            <span className="text-white font-mono font-medium">{threat.ip_or_domain}</span>
          </div>

          <p className="text-slate-300 text-sm mb-3">{threat.description}</p>

          <div className="flex items-center space-x-4 text-xs text-slate-400">
            <div className="flex items-center space-x-1">
              <Calendar className="w-3 h-3" />
              <span>Detected: {new Date(threat.detected_at).toLocaleDateString()}</span>
            </div>
            <div className="flex items-center space-x-1">
              <AlertCircle className="w-3 h-3" />
              <span>Logged: {new Date(threat.created_at).toLocaleDateString()}</span>
            </div>
          </div>
        </div>

        {canDelete && (
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="ml-4 p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors disabled:opacity-50"
            title="Delete threat"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Threat } from '../lib/supabase';
import { Shield, AlertTriangle, Activity, Database, LogOut, Plus, Filter, Search, AlertCircle, MessageSquare } from 'lucide-react';
import { AddThreatModal } from './AddThreatModal';
import { ThreatList } from './ThreatList';
import { StatsCard } from './StatsCard';
import { LatestNews } from './LatestNews';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

export function Dashboard() {
  const { signOut, user } = useAuth();
  const [threats, setThreats] = useState<Threat[]>([]);
  const [filteredThreats, setFilteredThreats] = useState<Threat[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [filterType, setFilterType] = useState<string>('all');
  const [filterRisk, setFilterRisk] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');

  // Check if user is admin based on email
  const isAdmin = user?.email?.toLowerCase().includes('pranay') || 
                  user?.email?.toLowerCase().includes('saumya');

  // Function to extract username from email
  const getUsernameFromEmail = (email: string) => {
    const username = email.split('@')[0];
    const cleanUsername = username.replace(/[0-9]/g, '').replace(/[^a-zA-Z]/g, '');
    return cleanUsername.substring(0, 8) || 'user';
  };

  useEffect(() => {
    fetchThreats();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [threats, filterType, filterRisk, searchTerm]);

  const fetchThreats = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('threats')
      .select('*')
      .order('detected_at', { ascending: false });

    if (error) {
      console.error('Error fetching threats:', error);
      setError('Failed to load threats');
    } else {
      setThreats(data || []);
    }
    setLoading(false);
  };

  const handleAddClick = () => {
    if (!isAdmin) {
      setError('This action is restricted to administrators only.');
      setTimeout(() => setError(''), 3000);
      return;
    }
    setShowAddModal(true);
  };

  const handleDeleteThreat = async (threatId: string) => {
    if (!isAdmin) {
      setError('This action is restricted to administrators only.');
      setTimeout(() => setError(''), 3000);
      return;
    }

    if (!confirm('Are you sure you want to delete this threat?')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('threats')
        .delete()
        .eq('id', threatId);

      if (error) throw error;
      
      setSuccess('Threat deleted successfully');
      setTimeout(() => setSuccess(''), 3000);
      await fetchThreats();
    } catch (error) {
      console.error('Error deleting threat:', error);
      setError('Failed to delete threat');
      setTimeout(() => setError(''), 3000);
    }
  };

  // Function to share threat to chat
  const shareToChat = async (threat: Threat) => {
    if (!user) return;
    
    const username = getUsernameFromEmail(user.email || '');
    
    const { error } = await supabase
      .from('chat_messages')
      .insert({
        user_id: user.id,
        user_email: user.email,
        username: username,
        content: `🚨 New Threat Detected: ${threat.threat_type} - ${threat.ip_or_domain}\nRisk: ${threat.risk_level}\n${threat.description}`,
        is_alert: true,
        threat_reference: threat.id,
        created_at: new Date().toISOString()
      });

    if (error) {
      console.error('Error sharing to chat:', error);
      setError('Failed to share to chat');
    } else {
      setSuccess('Threat shared to chat');
    }
    setTimeout(() => {
      setError('');
      setSuccess('');
    }, 3000);
  };

  const applyFilters = () => {
    let filtered = [...threats];

    if (filterType !== 'all') {
      filtered = filtered.filter(t => t.threat_type === filterType);
    }

    if (filterRisk !== 'all') {
      filtered = filtered.filter(t => t.risk_level === filterRisk);
    }

    if (searchTerm) {
      filtered = filtered.filter(t =>
        t.ip_or_domain.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredThreats(filtered);
  };

  const stats = {
    total: threats.length,
    critical: threats.filter(t => t.risk_level === 'Critical').length,
    high: threats.filter(t => t.risk_level === 'High').length,
    medium: threats.filter(t => t.risk_level === 'Medium').length,
    low: threats.filter(t => t.risk_level === 'Low').length,
  };

  const threatTypes = {
    phishing: threats.filter(t => t.threat_type === 'Phishing').length,
    malware: threats.filter(t => t.threat_type === 'Malware').length,
    ddos: threats.filter(t => t.threat_type === 'DDoS').length,
    ransomware: threats.filter(t => t.threat_type === 'Ransomware').length,
  };

  const threatTypeData = [
    { name: 'Phishing', value: threatTypes.phishing, color: '#3B82F6' },
    { name: 'Malware', value: threatTypes.malware, color: '#EF4444' },
    { name: 'DDoS', value: threatTypes.ddos, color: '#F97316' },
    { name: 'Ransomware', value: threatTypes.ransomware, color: '#8B5CF6' },
  ];

  const riskLevelData = [
    { name: 'Critical', value: stats.critical, color: '#DC2626' },
    { name: 'High', value: stats.high, color: '#F97316' },
    { name: 'Medium', value: stats.medium, color: '#FBBF24' },
    { name: 'Low', value: stats.low, color: '#10B981' },
  ];

  return (
    <div className="min-h-screen bg-slate-900">
      

      {/* Error Alert */}
      {error && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div className="bg-red-900/50 border border-red-700 text-red-200 px-4 py-3 rounded-lg flex items-center gap-2 animate-fade-in">
            <AlertCircle className="w-5 h-5" />
            <span>{error}</span>
          </div>
        </div>
      )}

      {/* Success Alert */}
      {success && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div className="bg-green-900/50 border border-green-700 text-green-200 px-4 py-3 rounded-lg flex items-center gap-2 animate-fade-in">
            <AlertCircle className="w-5 h-5" />
            <span>{success}</span>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Total Threats"
            value={stats.total}
            icon={Database}
            color="blue"
          />
          <StatsCard
            title="Critical"
            value={stats.critical}
            icon={AlertTriangle}
            color="red"
          />
          <StatsCard
            title="High Risk"
            value={stats.high}
            icon={AlertTriangle}
            color="orange"
          />
          <StatsCard
            title="Active Monitoring"
            value={stats.medium + stats.low}
            icon={Activity}
            color="green"
          />
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Bar Chart - Threat Types */}
          <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-white">Threat Types Distribution</h3>
              <div className="text-slate-400 text-sm">Total: {stats.total}</div>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={threatTypeData}
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
                  <XAxis 
                    dataKey="name" 
                    stroke="#94A3B8"
                    fontSize={12}
                  />
                  <YAxis 
                    stroke="#94A3B8"
                    fontSize={12}
                  />
                  <Tooltip
                    contentStyle={{ 
                      backgroundColor: '#1E293B',
                      borderColor: '#475569',
                      color: '#F1F5F9',
                      borderRadius: '8px'
                    }}
                    formatter={(value) => [value, 'Count']}
                  />
                  <Bar 
                    dataKey="value" 
                    name="Threat Count"
                    radius={[4, 4, 0, 0]}
                  >
                    {threatTypeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
              {threatTypeData.map((item, index) => (
                <div key={index} className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-sm text-slate-300">{item.name}</span>
                  <span className="text-sm font-semibold text-white ml-auto">{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Pie Chart - Risk Levels */}
          <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-white">Risk Level Distribution</h3>
              <div className="text-slate-400 text-sm">Total: {stats.total}</div>
            </div>
            <div className="flex flex-col md:flex-row items-center">
              <div className="h-64 w-full md:w-1/2">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={riskLevelData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      stroke="#0F172A"
                      strokeWidth={2}
                    >
                      {riskLevelData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ 
                        backgroundColor: '#1E293B',
                        borderColor: '#475569',
                        color: '#F1F5F9',
                        borderRadius: '8px'
                      }}
                      formatter={(value) => [value, 'Count']}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="w-full md:w-1/2 space-y-4 pl-0 md:pl-6">
                {riskLevelData.map((item, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-slate-700/50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-slate-300">{item.name}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-white font-bold">{item.value}</span>
                      <span className="text-slate-400 text-sm">
                        ({stats.total > 0 ? ((item.value / stats.total) * 100).toFixed(1) : 0}%)
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Threats Section */}
        <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <div>
              <h2 className="text-xl font-bold text-white">Threat Intelligence Feed</h2>
              <p className="text-sm text-slate-400">
                {isAdmin ? 'You have full admin privileges' : 'View-only access'}
              </p>
            </div>
            
            {isAdmin ? (
              <button
                onClick={() => setShowAddModal(true)}
                className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Add Threat</span>
              </button>
            ) : (
              <div className="flex items-center gap-2 text-slate-400 text-sm bg-slate-700/50 px-4 py-2 rounded-lg">
                <AlertCircle className="w-4 h-4" />
                <span>Add/Delete: Admin Only</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search IP or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-700 border border-slate-600 rounded-lg pl-10 pr-4 py-2 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="w-full bg-slate-700 border border-slate-600 rounded-lg pl-10 pr-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
              >
                <option value="all">All Types</option>
                <option value="Phishing">Phishing</option>
                <option value="Malware">Malware</option>
                <option value="DDoS">DDoS</option>
                <option value="Ransomware">Ransomware</option>
              </select>
            </div>

            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
              <select
                value={filterRisk}
                onChange={(e) => setFilterRisk(e.target.value)}
                className="w-full bg-slate-700 border border-slate-600 rounded-lg pl-10 pr-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
              >
                <option value="all">All Risk Levels</option>
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>

          <ThreatList
            threats={filteredThreats}
            loading={loading}
            onDelete={isAdmin ? handleDeleteThreat : undefined}
            onShare={shareToChat}
            isAdmin={isAdmin}
          />
        </div>

        {/* Legacy Distribution Charts (You can remove these if you want) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
            <h3 className="text-lg font-bold text-white mb-4">Threat Types Overview</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-slate-300">Phishing</span>
                <span className="text-white font-semibold">{threatTypes.phishing}</span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-2">
                <div
                  className="bg-yellow-500 h-2 rounded-full"
                  style={{ width: `${threats.length > 0 ? (threatTypes.phishing / threats.length) * 100 : 0}%` }}
                />
              </div>

              <div className="flex justify-between items-center">
                <span className="text-slate-300">Malware</span>
                <span className="text-white font-semibold">{threatTypes.malware}</span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-2">
                <div
                  className="bg-red-500 h-2 rounded-full"
                  style={{ width: `${threats.length > 0 ? (threatTypes.malware / threats.length) * 100 : 0}%` }}
                />
              </div>

              <div className="flex justify-between items-center">
                <span className="text-slate-300">DDoS</span>
                <span className="text-white font-semibold">{threatTypes.ddos}</span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-2">
                <div
                  className="bg-orange-500 h-2 rounded-full"
                  style={{ width: `${threats.length > 0 ? (threatTypes.ddos / threats.length) * 100 : 0}%` }}
                />
              </div>

              <div className="flex justify-between items-center">
                <span className="text-slate-300">Ransomware</span>
                <span className="text-white font-semibold">{threatTypes.ransomware}</span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-2">
                <div
                  className="bg-purple-500 h-2 rounded-full"
                  style={{ width: `${threats.length > 0 ? (threatTypes.ransomware / threats.length) * 100 : 0}%` }}
                />
              </div>
            </div>
          </div>

          <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
            <h3 className="text-lg font-bold text-white mb-4">Risk Level Overview</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-slate-300">Critical</span>
                <span className="text-red-400 font-semibold">{stats.critical}</span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-2">
                <div
                  className="bg-red-500 h-2 rounded-full"
                  style={{ width: `${threats.length > 0 ? (stats.critical / threats.length) * 100 : 0}%` }}
                />
              </div>

              <div className="flex justify-between items-center">
                <span className="text-slate-300">High</span>
                <span className="text-orange-400 font-semibold">{stats.high}</span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-2">
                <div
                  className="bg-orange-500 h-2 rounded-full"
                  style={{ width: `${threats.length > 0 ? (stats.high / threats.length) * 100 : 0}%` }}
                />
              </div>

              <div className="flex justify-between items-center">
                <span className="text-slate-300">Medium</span>
                <span className="text-yellow-400 font-semibold">{stats.medium}</span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-2">
                <div
                  className="bg-yellow-500 h-2 rounded-full"
                  style={{ width: `${threats.length > 0 ? (stats.medium / threats.length) * 100 : 0}%` }}
                />
              </div>

              <div className="flex justify-between items-center">
                <span className="text-slate-300">Low</span>
                <span className="text-green-400 font-semibold">{stats.low}</span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-2">
                <div
                  className="bg-green-500 h-2 rounded-full"
                  style={{ width: `${threats.length > 0 ? (stats.low / threats.length) * 100 : 0}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8">
          <h2 className="text-xl font-bold text-white mb-4">
            Latest Cybersecurity News
          </h2>
          <LatestNews />
        </div>
      </main>

      {showAddModal && isAdmin && (
        <AddThreatModal
          onClose={() => setShowAddModal(false)}
          onSuccess={() => {
            setShowAddModal(false);
            setSuccess('Threat added successfully');
            setTimeout(() => setSuccess(''), 3000);
            fetchThreats();
          }}
        />
      )}
    </div>
  );
}
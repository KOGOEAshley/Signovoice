import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../config/api';
import { useAuth } from '../context/AuthContext';

export default function NewConversation() {
  const { user }              = useAuth();
  const navigate              = useNavigate();
  const [search, setSearch]   = useState('');
  const [users, setUsers]     = useState([]);
  const [loading, setLoading] = useState(false);
  const [starting, setStarting] = useState(null);

  useEffect(() => {
    if (search.trim().length < 2) { setUsers([]); return; }
    const timeout = setTimeout(() => searchUsers(), 400);
    return () => clearTimeout(timeout);
  }, [search]);

  const searchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/users/search?q=${search}`);
      setUsers(res.data.filter(u => u.id !== user?.id));
    } catch {
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const startConversation = async (userId) => {
    setStarting(userId);
    try {
      const res = await api.post('/conversations/find-or-create', { user_id: userId });
      navigate('/', { state: { conversationId: res.data.id } });
    } catch {
      alert('Erreur lors de la création de la conversation');
    } finally {
      setStarting(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Header */}
      <div className="bg-indigo-700 px-4 pt-4 pb-6">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center gap-3 mb-4">
            <button
              onClick={() => navigate('/')}
              className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center hover:bg-white/30 transition"
            >
              <svg className="w-5 h-5" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24">
                <polyline points="15,18 9,12 15,6"/>
              </svg>
            </button>
            <div>
              <h1 className="text-white font-bold text-lg">Nouvelle conversation</h1>
              <p className="text-white/70 text-xs">Recherchez un utilisateur</p>
            </div>
          </div>

          {/* Barre de recherche */}
          <div className="bg-white rounded-2xl flex items-center gap-3 px-4 py-3">
            <svg className="w-5 h-5 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="8"/>
              <line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input
              autoFocus
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Nom ou email..."
              className="flex-1 text-sm outline-none text-gray-800 bg-transparent"
            />
            {loading && (
              <div className="w-4 h-4 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin flex-shrink-0"/>
            )}
          </div>
        </div>
      </div>

      {/* Résultats */}
      <div className="max-w-lg mx-auto px-4 py-4">
        {search.trim().length < 2 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-indigo-400" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="8"/>
                <line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
            </div>
            <p className="text-gray-500 text-sm font-medium">Tapez au moins 2 caractères</p>
            <p className="text-gray-400 text-xs mt-1">pour rechercher un utilisateur</p>
          </div>
        ) : users.length === 0 && !loading ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                <circle cx="12" cy="8" r="4"/>
                <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
              </svg>
            </div>
            <p className="text-gray-500 text-sm font-medium">Aucun utilisateur trouvé</p>
            <p className="text-gray-400 text-xs mt-1">pour "{search}"</p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
              {users.length} résultat{users.length > 1 ? 's' : ''}
            </p>
            {users.map(u => (
              <div key={u.id} className="bg-white rounded-xl p-4 border border-gray-100 flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-base flex-shrink-0">
                  {u.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm text-gray-900">{u.name}</div>
                  <div className="text-xs text-gray-400 truncate">{u.email}</div>
                  <div className="flex items-center gap-1 mt-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-400"/>
                    <span className="text-xs text-gray-400">
                      Langue : {u.preferred_language?.toUpperCase() || 'FR'}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => startConversation(u.id)}
                  disabled={starting === u.id}
                  className="bg-indigo-600 text-white text-xs font-bold px-4 py-2 rounded-xl hover:bg-indigo-700 transition disabled:opacity-50 flex-shrink-0"
                >
                  {starting === u.id ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"/>
                  ) : 'Discuter'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
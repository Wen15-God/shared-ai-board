'use client';
import { useState, useEffect } from 'react';

export default function HomePage() {
  const [topic, setTopic] = useState('');
  const [ideas, setIdeas] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch ideas when the app loads
  useEffect(() => { fetchIdeas(); }, []);

  const fetchIdeas = async () => {
    const res = await fetch('/api/ideas');
    const data = await res.json();
    setIdeas(data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await fetch('/api/ideas', {
      method: 'POST',
      body: JSON.stringify({ topic })
    });
    await fetchIdeas(); // Refresh list to show the new idea
    setLoading(false);
    setTopic('');
  };

  return (
    <main className="min-h-screen p-8 bg-gray-950 text-gray-100 flex flex-col items-center font-sans">
      <h1 className="text-4xl font-bold mb-8 text-blue-400 tracking-tight">Shared AI Board</h1>
      
      <form onSubmit={handleSubmit} className="w-full max-w-lg flex gap-3 mb-10">
        <input 
          value={topic} 
          onChange={e => setTopic(e.target.value)}
          className="flex-grow p-3 rounded-lg bg-gray-800 border border-gray-700 text-white focus:ring-2 focus:ring-blue-500 outline-none transition"
          placeholder="Enter a topic (e.g. 'Breakfast ideas')..."
        />
        <button 
          disabled={loading} 
          className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 px-6 rounded-lg disabled:opacity-50 transition"
        >
          {loading ? 'Thinking...' : 'Add'}
        </button>
      </form>

      <div className="w-full max-w-lg space-y-4">
        {ideas.map(i => (
          <div key={i.createdAt} className="p-5 bg-gray-900 rounded-xl border border-gray-800 shadow-lg">
            <div className="text-xs font-bold text-blue-400 uppercase tracking-wider mb-1">{i.topic}</div>
            <div className="text-lg text-gray-200 leading-relaxed">{i.idea}</div>
          </div>
        ))}
      </div>
    </main>
  );
}
"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface Match {
  id: string;
  title: string;
  team_home: string;
  team_away: string;
  kick_off_datetime: string;
  competition: string;
  thumbnail_url?: string;
  is_live?: boolean;
}

async function fetchMatches(status: 'live' | 'today' | 'upcoming'): Promise<Match[]> {
  const res = await fetch(`/api/matches?status=${status}`);
  if (!res.ok) {
    // This will activate the closest `error.js` Error Boundary
    throw new Error(`Failed to fetch ${status} matches`);
  }
  return res.json();
}

function MatchCard({ match }: { match: Match }) {
  return (
    <Link href={`/match/${match.id}`} className="block p-4 border rounded-lg hover:shadow-lg transition-shadow bg-card text-card-foreground">
      {match.thumbnail_url && (
        <img src={match.thumbnail_url} alt={match.title} className="w-full h-32 object-cover rounded-md mb-2" />
      )}
      <h3 className="text-lg font-semibold">{match.title}</h3>
      <p className="text-sm text-muted-foreground">{match.team_home} vs {match.team_away}</p>
      <p className="text-xs text-muted-foreground">{new Date(match.kick_off_datetime).toLocaleString()}</p>
      {match.competition && <p className="text-xs text-muted-foreground">{match.competition}</p>}
      {match.is_live && <span className="text-xs font-bold text-red-500">LIVE</span>}
    </Link>
  );
}

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<'live' | 'today' | 'upcoming'>('live');
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadMatches() {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchMatches(activeTab);
        setMatches(data);
      } catch (err: any) {
        setError(err.message);
        setMatches([]); // Clear matches on error
      }
      setLoading(false);
    }
    loadMatches();
  }, [activeTab]);

  const renderMatches = () => {
    if (loading) return <p className="text-center py-8">Loading matches...</p>;
    if (error) return <p className="text-center py-8 text-red-500">Error: {error}</p>;
    if (matches.length === 0) return <p className="text-center py-8">No matches found for this category.</p>;

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
        {matches.map((match) => (
          <MatchCard key={match.id} match={match} />
        ))}
      </div>
    );
  };

  return (
    <div>
      <section className="text-center py-12 bg-gradient-to-r from-primary to-secondary text-primary-foreground rounded-lg shadow-xl mb-8">
        <h1 className="text-4xl md:text-5xl font-bold">Watch Football Live, Anywhere</h1>
        <p className="text-lg mt-2">Your central hub for live matches, schedules, and replays.</p>
      </section>

      <div className="mb-8">
        <div className="flex border-b">
          <button 
            onClick={() => setActiveTab('live')}
            className={`py-2 px-4 font-medium transition-colors 
                        ${activeTab === 'live' ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground hover:text-primary'}`}
          >
            Live Now
          </button>
          <button 
            onClick={() => setActiveTab('today')}
            className={`py-2 px-4 font-medium transition-colors 
                        ${activeTab === 'today' ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground hover:text-primary'}`}
          >
            Today
          </button>
          <button 
            onClick={() => setActiveTab('upcoming')}
            className={`py-2 px-4 font-medium transition-colors 
                        ${activeTab === 'upcoming' ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground hover:text-primary'}`}
          >
            Upcoming
          </button>
        </div>
      </div>

      {renderMatches()}
    </div>
  );
}


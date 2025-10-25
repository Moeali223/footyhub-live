"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface Match {
  id: string;
  title: string;
  team_home: string;
  team_away: string;
  kick_off_datetime: string; // Should be the original kick-off time
  competition?: string;
  thumbnail_url?: string;
  // Replay specific fields if any, like actual replay_date if different from kick_off
}

async function fetchReplayMatches(): Promise<Match[]> {
  const res = await fetch(`/api/matches?status=replays`);
  if (!res.ok) {
    throw new Error('Failed to fetch replay matches');
  }
  return res.json();
}

function ReplayMatchCard({ match }: { match: Match }) {
  return (
    <Link href={`/match/${match.id}?isReplay=true`} className="block p-4 border rounded-lg hover:shadow-lg transition-shadow bg-card text-card-foreground">
      {match.thumbnail_url && (
        <img src={match.thumbnail_url} alt={match.title} className="w-full h-40 object-cover rounded-md mb-2" />
      )}
      <h3 className="text-lg font-semibold">{match.title}</h3>
      <p className="text-sm text-muted-foreground">{match.team_home} vs {match.team_away}</p>
      <p className="text-xs text-muted-foreground">Originally: {new Date(match.kick_off_datetime).toLocaleString()}</p>
      {match.competition && <p className="text-xs text-muted-foreground">{match.competition}</p>}
      <span className="text-xs font-bold text-blue-500 mt-1 inline-block">Watch Replay</span>
    </Link>
  );
}

export default function ReplaysPage() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadReplays() {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchReplayMatches();
        setMatches(data);
      } catch (err: any) {
        setError(err.message);
        setMatches([]);
      }
      setLoading(false);
    }
    loadReplays();
  }, []);

  if (loading) return <p className="text-center py-10">Loading replays...</p>;
  if (error) return <p className="text-center py-10 text-red-500">Error: {error}</p>;
  if (matches.length === 0) return <p className="text-center py-10">No replays available at the moment.</p>;

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">Match Replays</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {matches.map((match) => (
          <ReplayMatchCard key={match.id} match={match} />
        ))}
      </div>
    </div>
  );
}


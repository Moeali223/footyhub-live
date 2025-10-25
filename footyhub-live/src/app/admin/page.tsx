"use client";

import { useState, FormEvent } from 'react'; // Removed useEffect
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
// import { Textarea } from "@/components/ui/textarea"; // Removed Textarea
import { Label } from "@/components/ui/label";

interface Match {
  id?: string;
  title: string;
  team_home: string;
  team_away: string;
  kick_off_datetime: string;
  competition?: string;
  embed_url_1: string;
  embed_url_2?: string;
  replay_url?: string;
  thumbnail_url?: string;
  is_live?: boolean;
  is_finished?: boolean;
}

const initialMatchFormState: Match = {
  title: '',
  team_home: '',
  team_away: '',
  kick_off_datetime: '',
  competition: '',
  embed_url_1: '',
  embed_url_2: '',
  replay_url: '',
  thumbnail_url: '',
  is_live: false,
  is_finished: false,
};

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [matches, setMatches] = useState<Match[]>([]);
  const [editingMatch, setEditingMatch] = useState<Match | null>(null);
  const [matchForm, setMatchForm] = useState<Match>(initialMatchFormState);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [adminApiPassword, setAdminApiPassword] = useState("");

  async function fetchAdminMatches(apiPass: string) {
    setIsLoading(true);
    try {
      const res = await fetch('/api/matches', {
        headers: { 'Authorization': `Bearer ${apiPass}` }
      });
      if (!res.ok) throw new Error('Failed to fetch matches. Ensure you are authorized.');
      const data = await res.json();
      setMatches(data || []);
    } catch (err) {
      if (err instanceof Error) setError(err.message);
      else setError("An unknown error occurred while fetching matches.");
    }
    setIsLoading(false);
  }

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (password) {
        setAdminApiPassword(password);
        setIsAuthenticated(true);
        fetchAdminMatches(password);
        setPassword('');
    } else {
        setError("Password cannot be empty.");
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement /*| HTMLTextAreaElement*/>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    setMatchForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleFormSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    const method = editingMatch ? 'PUT' : 'POST';
    const url = editingMatch ? `/api/matches/${editingMatch.id}` : '/api/matches';

    let submissionData = { ...matchForm };
    if (submissionData.kick_off_datetime && !submissionData.kick_off_datetime.endsWith('Z')) {
        submissionData.kick_off_datetime = new Date(submissionData.kick_off_datetime).toISOString();
    }

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminApiPassword}`,
        },
        body: JSON.stringify(submissionData),
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to save match');
      }
      setMatchForm(initialMatchFormState);
      setEditingMatch(null);
      fetchAdminMatches(adminApiPassword);
    } catch (err) {
      if (err instanceof Error) setError(err.message);
      else setError("An unknown error occurred while saving the match.");
    }
    setIsLoading(false);
  };

  const handleEdit = (match: Match) => {
    setEditingMatch(match);
    const localDateTime = match.kick_off_datetime 
        ? new Date(new Date(match.kick_off_datetime).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16)
        : '';
    setMatchForm({ ...match, kick_off_datetime: localDateTime });
  };

  const handleDelete = async (id?: string) => {
    if (!id || !window.confirm('Are you sure you want to delete this match?')) return;
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/matches/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${adminApiPassword}` },
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to delete match');
      }
      fetchAdminMatches(adminApiPassword);
    } catch (err) {
      if (err instanceof Error) setError(err.message);
      else setError("An unknown error occurred while deleting the match.");
    }
    setIsLoading(false);
  };

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto p-4 flex flex-col items-center justify-center min-h-[calc(100vh-200px)]">
        <form onSubmit={handleLogin} className="w-full max-w-sm p-6 bg-card shadow-md rounded-lg">
          <h1 className="text-2xl font-bold mb-4 text-center">Admin Login</h1>
          {error && <p className="text-red-500 text-sm mb-2 text-center">{error}</p>}
          <div className="mb-4">
            <Label htmlFor="password">Password</Label>
            <Input 
              type="password" 
              id="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              className="mt-1"
              required 
            />
          </div>
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? 'Logging in...' : 'Login'}
          </Button>
        </form>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>
      {error && <p className="text-red-500 bg-red-100 p-3 rounded-md mb-4">Error: {error}</p>}
      
      <form onSubmit={handleFormSubmit} className="mb-8 p-6 bg-card shadow-md rounded-lg space-y-4">
        <h2 className="text-xl font-semibold">{editingMatch ? 'Edit Match' : 'Add New Match'}</h2>
        <div>
            <Label htmlFor="title">Title</Label>
            <Input name="title" id="title" value={matchForm.title} onChange={handleInputChange} required className="mt-1"/>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <Label htmlFor="team_home">Home Team</Label>
                <Input name="team_home" id="team_home" value={matchForm.team_home} onChange={handleInputChange} required className="mt-1"/>
            </div>
            <div>
                <Label htmlFor="team_away">Away Team</Label>
                <Input name="team_away" id="team_away" value={matchForm.team_away} onChange={handleInputChange} required className="mt-1"/>
            </div>
        </div>
        <div>
            <Label htmlFor="kick_off_datetime">Kick-off Datetime (ISO or YYYY-MM-DDTHH:mm)</Label>
            <Input type="datetime-local" name="kick_off_datetime" id="kick_off_datetime" value={matchForm.kick_off_datetime} onChange={handleInputChange} required className="mt-1"/>
        </div>
        <div>
            <Label htmlFor="competition">Competition</Label>
            <Input name="competition" id="competition" value={matchForm.competition || ''} onChange={handleInputChange} className="mt-1"/>
        </div>
        <div>
            <Label htmlFor="embed_url_1">Embed URL 1 (Main)</Label>
            <Input name="embed_url_1" id="embed_url_1" value={matchForm.embed_url_1} onChange={handleInputChange} required className="mt-1"/>
        </div>
        <div>
            <Label htmlFor="embed_url_2">Embed URL 2 (Backup)</Label>
            <Input name="embed_url_2" id="embed_url_2" value={matchForm.embed_url_2 || ''} onChange={handleInputChange} className="mt-1"/>
        </div>
        <div>
            <Label htmlFor="replay_url">Replay URL</Label>
            <Input name="replay_url" id="replay_url" value={matchForm.replay_url || ''} onChange={handleInputChange} className="mt-1"/>
        </div>
        <div>
            <Label htmlFor="thumbnail_url">Thumbnail URL</Label>
            <Input name="thumbnail_url" id="thumbnail_url" value={matchForm.thumbnail_url || ''} onChange={handleInputChange} className="mt-1"/>
        </div>
        <div className="flex items-center space-x-2">
            <Input type="checkbox" name="is_live" id="is_live" checked={matchForm.is_live || false} onChange={handleInputChange} className="h-4 w-4"/>
            <Label htmlFor="is_live">Is Live?</Label>
        </div>
         <div className="flex items-center space-x-2">
            <Input type="checkbox" name="is_finished" id="is_finished" checked={matchForm.is_finished || false} onChange={handleInputChange} className="h-4 w-4"/>
            <Label htmlFor="is_finished">Is Finished (Replay)?</Label>
        </div>
        <div className="flex space-x-2">
            <Button type="submit" disabled={isLoading}>{isLoading ? 'Saving...' : (editingMatch ? 'Update Match' : 'Add Match')}</Button>
            {editingMatch && <Button variant="outline" onClick={() => { setEditingMatch(null); setMatchForm(initialMatchFormState); }} disabled={isLoading}>Cancel Edit</Button>}
        </div>
      </form>

      <h2 className="text-xl font-semibold mb-4">Manage Matches</h2>
      {isLoading && !matches.length && <p>Loading matches...</p>}
      <div className="space-y-4">
        {matches.map(match => (
          <div key={match.id} className="p-4 border rounded-lg bg-card flex justify-between items-start">
            <div>
                <h3 className="text-lg font-medium">{match.title} ({match.team_home} vs {match.team_away})</h3>
                <p className="text-sm text-muted-foreground">Kick-off: {new Date(match.kick_off_datetime).toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">ID: {match.id}</p>
                {match.is_live && <span className='text-red-500 text-xs font-bold'> LIVE </span>}
                {match.is_finished && <span className='text-blue-500 text-xs font-bold'> REPLAY </span>}
            </div>
            <div className="flex space-x-2 flex-shrink-0 mt-2 md:mt-0">
              <Button variant="outline" size="sm" onClick={() => handleEdit(match)} disabled={isLoading}>Edit</Button>
              <Button variant="destructive" size="sm" onClick={() => handleDelete(match.id)} disabled={isLoading}>Delete</Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}


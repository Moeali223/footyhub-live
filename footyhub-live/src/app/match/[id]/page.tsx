"use client";

import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation'; // Corrected import for App Router
import { Button } from "@/components/ui/button";

interface MatchDetails {
  id: string;
  title: string;
  team_home: string;
  team_away: string;
  kick_off_datetime: string;
  competition?: string;
  embed_url_1: string;
  embed_url_2?: string;
  is_live?: boolean;
  // Add other fields as necessary
}

async function fetchMatchDetails(id: string): Promise<MatchDetails | null> {
  const res = await fetch(`/api/matches/${id}`);
  if (!res.ok) {
    if (res.status === 404) return null;
    // This will activate the closest `error.js` Error Boundary
    throw new Error('Failed to fetch match details');
  }
  return res.json();
}

export default function MatchPage() {
  const params = useParams();
  const router = useRouter();
  const id = typeof params.id === 'string' ? params.id : undefined;

  const [match, setMatch] = useState<MatchDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<string>("");
  const [currentEmbedUrl, setCurrentEmbedUrl] = useState<string | null>(null);
  const [showStartingSoon, setShowStartingSoon] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [backupUsed, setBackupUsed] = useState(false);

  useEffect(() => {
    if (!id) {
      setError("Match ID is missing.");
      setLoading(false);
      return;
    }

    async function loadMatch() {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchMatchDetails(id as string);
        setMatch(data);
        if (data) {
          setCurrentEmbedUrl(data.embed_url_1);
        } else {
          setError("Match not found.");
        }
      } catch (err: any) {
        setError(err.message);
      }
      setLoading(false);
    }
    loadMatch();
  }, [id]);

  useEffect(() => {
    if (!match) return;

    const kickOffTime = new Date(match.kick_off_datetime).getTime();
    const now = new Date().getTime();

    if (kickOffTime > now) { // Match is upcoming
      const interval = setInterval(() => {
        const currentTime = new Date().getTime();
        const distance = kickOffTime - currentTime;

        if (distance < 0) {
          clearInterval(interval);
          setCountdown("Redirecting...");
          // Auto-redirect handled by checking is_live or polling
          // For now, we assume the match page is the destination, so we check if stream is live
          setShowStartingSoon(true); // Show "Starting soon..." immediately after countdown
          return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);
        setCountdown(`${days}d ${hours}h ${minutes}m ${seconds}s`);
      }, 1000);
      return () => clearInterval(interval);
    } else {
      // Match should be live or past
      setCountdown(""); // Clear countdown if match is not upcoming
      if (!match.is_live && kickOffTime <= now) { // Past match, or live but not marked yet
         // if it's a replay, it will be handled by replay page logic or if it's just finished
      } else if (match.is_live) {
        setShowStartingSoon(false); // Is live, don't show starting soon
      }
    }
  }, [match, router]);

  // Polling for "Starting soon..."
  useEffect(() => {
    if (showStartingSoon && match && !match.is_live) {
      const pollInterval = setInterval(async () => {
        if (!id) return;
        const updatedMatch = await fetchMatchDetails(id);
        if (updatedMatch?.is_live) {
          setMatch(updatedMatch);
          setCurrentEmbedUrl(updatedMatch.embed_url_1); // Ensure player updates if URL changes
          setShowStartingSoon(false);
          clearInterval(pollInterval);
        }
      }, 30000); // Poll every 30 seconds
      return () => clearInterval(pollInterval);
    }
  }, [showStartingSoon, match, id]);

  // Iframe error handling
  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe || !match || !match.embed_url_2 || backupUsed) return;

    let timer: NodeJS.Timeout;

    const handleLoad = () => {
      clearTimeout(timer); // Clear timer if iframe loads successfully
    };

    const handleError = () => {
      console.warn("Iframe primary link error, switching to backup.");
      setCurrentEmbedUrl(match.embed_url_2!);
      setBackupUsed(true);
      // Show toast notification (implementation of toast needed)
      alert("Switched to backup video link."); // Simple alert for now
      clearTimeout(timer);
    };

    iframe.addEventListener('load', handleLoad);
    iframe.addEventListener('error', handleError); // This might not catch all content errors

    // Fallback timer if 'load' or 'error' doesn't fire (e.g. for cross-origin restrictions or non-http errors)
    timer = setTimeout(() => {
        // A more robust check would be to see if content is actually playing or if iframe is blank
        // For now, if it's been 10s and no load event, assume error
        if (iframe.contentDocument && iframe.contentDocument.body && iframe.contentDocument.body.childNodes.length === 0 && !backupUsed) {
             handleError(); // Trigger error if iframe is blank after 10s
        }
    }, 10000); // 10 seconds

    return () => {
      iframe.removeEventListener('load', handleLoad);
      iframe.removeEventListener('error', handleError);
      clearTimeout(timer);
    };
  }, [currentEmbedUrl, match, backupUsed]);


  if (loading) return <p className="text-center py-10">Loading match details...</p>;
  if (error) return <p className="text-center py-10 text-red-500">Error: {error}</p>;
  if (!match) return <p className="text-center py-10">Match not found.</p>;

  const canShowPlayer = (match.is_live || new Date(match.kick_off_datetime).getTime() <= new Date().getTime()) && !showStartingSoon;

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-4">{match.title}</h1>
      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2">
          {countdown && !canShowPlayer && (
            <div className="aspect-video bg-gray-800 text-white flex flex-col items-center justify-center rounded-lg mb-4">
              <p className="text-2xl font-semibold">Match Starts In:</p>
              <p className="text-4xl font-bold">{countdown}</p>
            </div>
          )}
          {showStartingSoon && (
            <div className="aspect-video bg-gray-800 text-white flex items-center justify-center rounded-lg mb-4">
              <p className="text-2xl font-semibold">Starting soon... Checking for live stream.</p>
            </div>
          )}
          {canShowPlayer && currentEmbedUrl && (
            <div className="aspect-video bg-black rounded-lg overflow-hidden mb-4 shadow-lg">
              <iframe
                ref={iframeRef}
                src={currentEmbedUrl}
                width="100%"
                height="100%"
                allowFullScreen
                title="Match Stream"
                className="border-0"
                // sandbox="allow-scripts allow-same-origin allow-presentation" // Consider security implications
              ></iframe>
            </div>
          )}
          {!canShowPlayer && !countdown && !showStartingSoon && (
             <div className="aspect-video bg-gray-800 text-white flex items-center justify-center rounded-lg mb-4">
              <p className="text-2xl font-semibold">Match has finished or stream details are unavailable.</p>
            </div>
          )}
          <div className="flex space-x-2 mb-4">
            <Button onClick={() => { setCurrentEmbedUrl(match.embed_url_1); setBackupUsed(false); }} disabled={currentEmbedUrl === match.embed_url_1 || !match.embed_url_1}>
              Main Link
            </Button>
            {match.embed_url_2 && (
              <Button variant="outline" onClick={() => { setCurrentEmbedUrl(match.embed_url_2!); setBackupUsed(false); }} disabled={currentEmbedUrl === match.embed_url_2 || !match.embed_url_2}>
                Backup Link
              </Button>
            )}
          </div>
        </div>
        <div className="md:col-span-1 bg-card p-4 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-2">Match Details</h2>
          <p><strong>Teams:</strong> {match.team_home} vs {match.team_away}</p>
          <p><strong>Kick-off:</strong> {new Date(match.kick_off_datetime).toLocaleString()}</p>
          {match.competition && <p><strong>Competition:</strong> {match.competition}</p>}
          {match.is_live && <p className="text-green-500 font-bold">Status: LIVE</p>}
          {new Date(match.kick_off_datetime).getTime() > new Date().getTime() && !match.is_live && <p className="text-yellow-500 font-bold">Status: Upcoming</p>}
        </div>
      </div>
    </div>
  );
}


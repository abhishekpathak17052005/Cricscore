import { createContext, useContext, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../lib/api.js';

const LiveMatchContext = createContext(null);

export function LiveMatchProvider({ matchId, children }) {
  const queryClient = useQueryClient();

  const matchQuery = useQuery({
    queryKey: ['live-match-meta', matchId],
    queryFn: async () => {
      const [match, teams, players] = await Promise.all([
        api.get(`/matches/${matchId}`),
        api.get('/teams'),
        api.get('/players')
      ]);
      return {
        match: match.data.data,
        teams: teams.data.data,
        players: players.data.data
      };
    },
    enabled: Boolean(matchId),
    retry: false
  });

  const stateQuery = useQuery({
    queryKey: ['live-match-state', matchId],
    queryFn: async () => (await api.get(`/live-scoring/matches/${matchId}/state`)).data.data,
    enabled: Boolean(matchId),
    retry: false,
    refetchInterval: 2000
  });

  const scorecardQuery = useQuery({
    queryKey: ['live-match-scorecard', matchId],
    queryFn: async () => (await api.get(`/live-scoring/matches/${matchId}/scorecard`)).data.data,
    enabled: Boolean(matchId),
    retry: false
  });

  const invalidate = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['live-match-meta', matchId] }),
      queryClient.invalidateQueries({ queryKey: ['live-match-state', matchId] }),
      queryClient.invalidateQueries({ queryKey: ['live-match-scorecard', matchId] }),
      queryClient.invalidateQueries({ queryKey: ['matches-page'] })
    ]);
  };

  const value = useMemo(() => ({
    loading: matchQuery.isLoading || stateQuery.isLoading,
    match: matchQuery.data?.match,
    teams: matchQuery.data?.teams || [],
    players: matchQuery.data?.players || [],
    liveState: stateQuery.data || null,
    scorecard: scorecardQuery.data || null,
    startMatch: async (payload) => {
      await api.post(`/live-scoring/matches/${matchId}/start`, payload);
      await invalidate();
    },
    recordBall: async (payload) => {
      const response = await api.post(`/live-scoring/matches/${matchId}/ball`, payload);
      await invalidate();
      return response.data.data;
    },
    nextBowler: async (bowlerId) => {
      await api.post(`/live-scoring/matches/${matchId}/next-bowler`, { bowlerId });
      await invalidate();
    },
    undoLastBall: async () => {
      await api.post(`/live-scoring/matches/${matchId}/undo`);
      await invalidate();
    },
    refresh: invalidate
  }), [matchId, matchQuery.data, matchQuery.isLoading, scorecardQuery.data, stateQuery.data]);

  return <LiveMatchContext.Provider value={value}>{children}</LiveMatchContext.Provider>;
}

export function useLiveMatch() {
  const context = useContext(LiveMatchContext);
  if (!context) {
    throw new Error('useLiveMatch must be used within LiveMatchProvider');
  }
  return context;
}

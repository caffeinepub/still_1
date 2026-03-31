import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Affirmation, JournalEntry, UserProfile } from "../backend";
import { useActor } from "./useActor";

export function useGetCallerUserProfile() {
  const { actor, isFetching } = useActor();
  return useQuery<UserProfile | null>({
    queryKey: ["userProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetSavedAffirmations() {
  const { actor, isFetching } = useActor();
  return useQuery<Affirmation[]>({
    queryKey: ["savedAffirmations"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getSavedAffirmations();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetTodayIntention() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["todayIntention"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getTodayIntention();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error("Not connected");
      await actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["userProfile"] });
    },
  });
}

export function useSaveAffirmation() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (affirmation: Affirmation) => {
      if (!actor) throw new Error("Not connected");
      await actor.saveAffirmation(affirmation);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["savedAffirmations"] });
    },
  });
}

export function useDeleteAffirmation() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (timestamp: bigint) => {
      if (!actor) throw new Error("Not connected");
      await actor.deleteAffirmation(timestamp);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["savedAffirmations"] });
    },
  });
}

export function useSetDailyIntention() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (text: string) => {
      if (!actor) throw new Error("Not connected");
      await actor.setDailyIntention(text);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["todayIntention"] });
    },
  });
}

export function useGetAllJournalEntries() {
  const { actor, isFetching } = useActor();
  return useQuery<JournalEntry[]>({
    queryKey: ["journalEntries"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllJournalEntries();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetTodayJournalEntry() {
  const { actor, isFetching } = useActor();
  return useQuery<JournalEntry | null>({
    queryKey: ["todayJournalEntry"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getTodayJournalEntry();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSaveJournalEntry() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ date, text }: { date: string; text: string }) => {
      if (!actor) throw new Error("Not connected");
      await actor.saveJournalEntry(date, text);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["journalEntries"] });
      queryClient.invalidateQueries({ queryKey: ["todayJournalEntry"] });
    },
  });
}

export function useDeleteJournalEntry() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (date: string) => {
      if (!actor) throw new Error("Not connected");
      await actor.deleteJournalEntry(date);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["journalEntries"] });
      queryClient.invalidateQueries({ queryKey: ["todayJournalEntry"] });
    },
  });
}

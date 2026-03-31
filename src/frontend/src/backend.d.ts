import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export type Time = bigint;
export interface JournalEntry {
    date: string;
    text: string;
    timestamp: Time;
}
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export interface DailyIntention {
    date: string;
    text: string;
}
export interface Affirmation {
    backgroundColor: BgColor;
    text: string;
    timestamp: Time;
}
export interface UserProfile {
    focusArea: FocusArea;
    onboardingCompleted: boolean;
}
export interface http_header {
    value: string;
    name: string;
}
export enum BgColor {
    sage = "sage",
    offWhite = "offWhite",
    beige = "beige",
    blush = "blush"
}
export enum FocusArea {
    calm = "calm",
    healing = "healing",
    career = "career",
    confidence = "confidence"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    deleteAffirmation(timestamp: Time): Promise<void>;
    deleteJournalEntry(date: string): Promise<void>;
    generateAffirmation(prompt: string): Promise<string>;
    getAllJournalEntries(): Promise<Array<JournalEntry>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getSavedAffirmations(): Promise<Array<Affirmation>>;
    getTodayIntention(): Promise<DailyIntention | null>;
    getTodayJournalEntry(): Promise<JournalEntry | null>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveAffirmation(affirmation: Affirmation): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    saveJournalEntry(date: string, text: string): Promise<void>;
    setDailyIntention(text: string): Promise<void>;
    setUserProfile(profile: UserProfile): Promise<void>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
}

import Map "mo:core/Map";
import Time "mo:core/Time";
import List "mo:core/List";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import Array "mo:core/Array";
import Principal "mo:core/Principal";

import Outcall "http-outcalls/outcall";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

// with data migration from previous version

actor {
  ////////////////////////
  // Types & State
  ////////////////////////

  type FocusArea = {
    #confidence;
    #healing;
    #career;
    #calm;
  };

  module FocusArea {
    public func compare(a : FocusArea, b : FocusArea) : { #less; #equal; #greater } {
      func focusAreaToNat(fa : FocusArea) : Nat {
        switch (fa) {
          case (#confidence) { 0 };
          case (#healing) { 1 };
          case (#career) { 2 };
          case (#calm) { 3 };
        };
      };
      compareNat(focusAreaToNat(a), focusAreaToNat(b));
    };
  };

  type BgColor = {
    #beige;
    #blush;
    #sage;
    #offWhite;
  };

  module BgColor {
    public func compare(a : BgColor, b : BgColor) : { #less; #equal; #greater } {
      func bgColorToNat(c : BgColor) : Nat {
        switch (c) {
          case (#beige) { 0 };
          case (#blush) { 1 };
          case (#sage) { 2 };
          case (#offWhite) { 3 };
        };
      };
      compareNat(bgColorToNat(a), bgColorToNat(b));
    };
  };

  func compareNat(a : Nat, b : Nat) : { #less; #equal; #greater } {
    if (a < b) { #less } else if (a == b) { #equal } else { #greater };
  };

  public type Affirmation = {
    text : Text;
    backgroundColor : BgColor;
    timestamp : Time.Time;
  };

  module Affirmation {
    type Affirmation = {
      text : Text;
      backgroundColor : BgColor;
      timestamp : Time.Time;
    };
    type CompareResult = { #less; #equal; #greater };

    public func compare(a : Affirmation, b : Affirmation) : CompareResult {
      if (a.timestamp < b.timestamp) { #less } else if (a.timestamp == b.timestamp) { #equal } else { #greater };
    };
  };

  public type JournalEntry = {
    date : Text; // format: "YYYY-MM-DD"
    text : Text;
    timestamp : Time.Time;
  };

  module JournalEntry {
    type JournalEntry = {
      date : Text;
      text : Text;
      timestamp : Time.Time;
    };
    type CompareResult = { #less; #equal; #greater };

    public func compare(a : JournalEntry, b : JournalEntry) : CompareResult {
      if (a.timestamp > b.timestamp) { #less } else if (a.timestamp == b.timestamp) { #equal } else { #greater };
    };
  };

  public type UserProfile = {
    focusArea : FocusArea;
    onboardingCompleted : Bool;
  };

  public type DailyIntention = {
    text : Text;
    date : Text;
  };

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  let userProfiles = Map.empty<Principal, UserProfile>();
  let savedAffirmations = Map.empty<Principal, List.List<Affirmation>>();
  let dailyIntentions = Map.empty<Principal, DailyIntention>();
  let journalEntries = Map.empty<Principal, List.List<JournalEntry>>();

  ///////////////////////
  // User Profile Management
  ///////////////////////

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  public shared ({ caller }) func setUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Can only view your own profile unless admin");
    };
    userProfiles.get(user);
  };

  ///////////////////////
  // Saved Affirmations
  ///////////////////////

  public shared ({ caller }) func saveAffirmation(affirmation : Affirmation) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save affirmations");
    };

    let userAffirmations = switch (savedAffirmations.get(caller)) {
      case (null) { List.empty<Affirmation>() };
      case (?list) { list };
    };

    userAffirmations.add(affirmation);
    savedAffirmations.add(caller, userAffirmations);
  };

  public shared ({ caller }) func deleteAffirmation(timestamp : Time.Time) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete affirmations");
    };

    switch (savedAffirmations.get(caller)) {
      case (null) { Runtime.trap("No saved affirmations") };
      case (?affirmations) {
        let filtered = affirmations.filter(func(a) { a.timestamp != timestamp });
        savedAffirmations.add(caller, filtered);
      };
    };
  };

  public query ({ caller }) func getSavedAffirmations() : async [Affirmation] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view saved affirmations");
    };
    switch (savedAffirmations.get(caller)) {
      case (null) { [] };
      case (?affirmations) { affirmations.toArray().sort() };
    };
  };

  ///////////////////////
  // Daily Intention
  ///////////////////////

  func getCurrentDate() : Text {
    let now = Time.now();
    // Simplified date representation
    (now / (24 * 3600 * 1000000000)).toText();
  };

  public shared ({ caller }) func setDailyIntention(text : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can set intentions");
    };

    let intention : DailyIntention = {
      text;
      date = getCurrentDate();
    };
    dailyIntentions.add(caller, intention);
  };

  public query ({ caller }) func getTodayIntention() : async ?DailyIntention {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view intentions");
    };
    switch (dailyIntentions.get(caller)) {
      case (null) { null };
      case (?intention) {
        if (intention.date == getCurrentDate()) { ?intention } else { null };
      };
    };
  };

  ///////////
  // Journal Entries
  ///////////

  public shared ({ caller }) func saveJournalEntry(date : Text, text : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save journal entries");
    };

    let entry : JournalEntry = {
      date;
      text;
      timestamp = Time.now();
    };

    let entries = switch (journalEntries.get(caller)) {
      case (null) { List.empty<JournalEntry>() };
      case (?list) { list };
    };

    // Remove existing entry for the same date if exists
    let filtered = entries.filter(func(e) { e.date != date });

    // Add the new/updated entry
    filtered.add(entry);

    journalEntries.add(caller, filtered);
  };

  public query ({ caller }) func getAllJournalEntries() : async [JournalEntry] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view journal entries");
    };

    switch (journalEntries.get(caller)) {
      case (null) { [] };
      case (?entries) { entries.toArray().sort() };
    };
  };

  public query ({ caller }) func getTodayJournalEntry() : async ?JournalEntry {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view journal entries");
    };

    let today = getCurrentDate();
    switch (journalEntries.get(caller)) {
      case (null) { null };
      case (?entries) {
        entries.find(func(e) { e.date == today });
      };
    };
  };

  public shared ({ caller }) func deleteJournalEntry(date : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete journal entries");
    };

    switch (journalEntries.get(caller)) {
      case (null) { Runtime.trap("No journal entries for user") };
      case (?entries) {
        let filtered = entries.filter(func(e) { e.date != date });
        journalEntries.add(caller, filtered);
      };
    };
  };

  ///////////
  // AI Affirmation Generation
  ///////////

  public query ({ caller }) func transform(input : Outcall.TransformationInput) : async Outcall.TransformationOutput {
    Outcall.transform(input);
  };

  public shared ({ caller }) func generateAffirmation(prompt : Text) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can generate affirmations");
    };
    await Outcall.httpPostRequest(
      "https://api.openai.com/v1/chat/completions",
      [],
      prompt,
      transform,
    );
  };
};

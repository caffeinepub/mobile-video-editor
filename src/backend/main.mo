import Map "mo:core/Map";
import Text "mo:core/Text";
import Array "mo:core/Array";
import Principal "mo:core/Principal";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Time "mo:core/Time";
import List "mo:core/List";
import Runtime "mo:core/Runtime";

actor {
  type VideoClip = {
    id : Text;
    name : Text;
    duration : Nat; // in ms
    startTime : Nat;
    endTime : Nat;
    isActive : Bool;
  };

  type Transition = {
    fromClipId : Text;
    toClipId : Text;
    transitionType : Text;
    duration : Nat; // in ms
    settings : Text;
    isActive : Bool;
  };

  type SubtitleTrack = {
    id : Text;
    text : Text;
    startTime : Nat;
    endTime : Nat;
    fontSettings : Text;
    isActive : Bool;
  };

  type BackgroundMusic = {
    id : Text;
    name : Text;
    filePath : Text;
    startTime : Nat;
    endTime : Nat;
    isActive : Bool;
    volume : Nat;
  };

  type ProjectMetadata = {
    name : Text;
    description : Text;
    creationDate : Int;
    modificationDate : Int;
    language : Text;
    isActive : Bool;
  };

  type Project = {
    id : Text;
    metadata : ProjectMetadata;
    clips : [VideoClip];
    transitions : [Transition];
    subtitles : [SubtitleTrack];
    music : [BackgroundMusic];
    settings : Text;
    isActive : Bool;
  };

  module Project {
    public func compare(p1 : Project, p2 : Project) : Order.Order {
      Text.compare(p1.id, p2.id);
    };
  };

  type AppSettings = {
    language : Text;
    theme : Text;
    notificationsEnabled : Bool;
  };

  let projects = Map.empty<Principal, Map.Map<Text, Project>>();
  let userSettings = Map.empty<Principal, AppSettings>();

  public shared ({ caller }) func saveProject(project : Project) : async () {
    let userProjects = switch (projects.get(caller)) {
      case (null) {
        let newMap = Map.empty<Text, Project>();
        newMap.add(project.id, project);
        newMap;
      };
      case (?existingProjects) {
        existingProjects.add(project.id, project);
        existingProjects;
      };
    };
    projects.add(caller, userProjects);
  };

  public query ({ caller }) func loadProject(projectId : Text) : async Project {
    switch (projects.get(caller)) {
      case (null) { Runtime.trap("No projects found for user") };
      case (?userProjects) {
        switch (userProjects.get(projectId)) {
          case (null) { Runtime.trap("Project not found") };
          case (?project) { project };
        };
      };
    };
  };

  public query ({ caller }) func listProjects() : async [Project] {
    switch (projects.get(caller)) {
      case (null) { [] };
      case (?userProjects) {
        userProjects.values().toArray().sort();
      };
    };
  };

  public query ({ caller }) func getProjectMetadata() : async [ProjectMetadata] {
    switch (projects.get(caller)) {
      case (null) { [] };
      case (?userProjects) {
        let metadataList = List.empty<ProjectMetadata>();
        for (project in userProjects.values()) {
          metadataList.add(project.metadata);
        };
        metadataList.toArray();
      };
    };
  };

  public shared ({ caller }) func saveAppSettings(settings : AppSettings) : async () {
    userSettings.add(caller, settings);
  };

  public query ({ caller }) func loadAppSettings() : async AppSettings {
    switch (userSettings.get(caller)) {
      case (null) { Runtime.trap("No settings found for user") };
      case (?settings) { settings };
    };
  };

  public shared ({ caller }) func deleteProject(projectId : Text) : async Bool {
    switch (projects.get(caller)) {
      case (null) { false };
      case (?userProjects) {
        if (userProjects.containsKey(projectId)) {
          userProjects.remove(projectId);
          projects.add(caller, userProjects);
          true;
        } else {
          false;
        };
      };
    };
  };

  public shared ({ caller }) func updateProject(
    projectId : Text,
    name : ?Text,
    description : ?Text,
    language : ?Text
  ) : async Bool {
    switch (projects.get(caller)) {
      case (null) { false };
      case (?userProjects) {
        switch (userProjects.get(projectId)) {
          case (null) { false };
          case (?project) {
            let updatedMetadata = {
              project.metadata with
              name = switch (name) {
                case (null) { project.metadata.name };
                case (?newName) { newName };
              };
              description = switch (description) {
                case (null) { project.metadata.description };
                case (?newDescription) { newDescription };
              };
              language = switch (language) {
                case (null) { project.metadata.language };
                case (?newLanguage) { newLanguage };
              };
              modificationDate = Time.now();
            };
            let updatedProject = { project with metadata = updatedMetadata };
            userProjects.add(projectId, updatedProject);
            true;
          };
        };
      };
    };
  };

  public query ({ caller }) func getActiveProjects() : async [Project] {
    switch (projects.get(caller)) {
      case (null) { [] };
      case (?userProjects) {
        userProjects.values().toArray().sort().filter(func(p) { p.isActive });
      };
    };
  };

  public shared ({ caller }) func activateProject(projectId : Text) : async Bool {
    switch (projects.get(caller)) {
      case (null) { false };
      case (?userProjects) {
        switch (userProjects.get(projectId)) {
          case (null) { false };
          case (?project) {
            let updatedProject = { project with isActive = true };
            userProjects.add(projectId, updatedProject);
            true;
          };
        };
      };
    };
  };

  public shared ({ caller }) func deactivateProject(projectId : Text) : async Bool {
    switch (projects.get(caller)) {
      case (null) { false };
      case (?userProjects) {
        switch (userProjects.get(projectId)) {
          case (null) { false };
          case (?project) {
            let updatedProject = { project with isActive = false };
            userProjects.add(projectId, updatedProject);
            true;
          };
        };
      };
    };
  };
};

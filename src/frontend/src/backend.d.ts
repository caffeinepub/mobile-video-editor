import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface SubtitleTrack {
    id: string;
    startTime: bigint;
    endTime: bigint;
    text: string;
    isActive: boolean;
    fontSettings: string;
}
export interface VideoClip {
    id: string;
    startTime: bigint;
    duration: bigint;
    endTime: bigint;
    name: string;
    isActive: boolean;
}
export interface BackgroundMusic {
    id: string;
    startTime: bigint;
    endTime: bigint;
    name: string;
    volume: bigint;
    filePath: string;
    isActive: boolean;
}
export interface Transition {
    duration: bigint;
    toClipId: string;
    fromClipId: string;
    transitionType: string;
    isActive: boolean;
    settings: string;
}
export interface ProjectMetadata {
    modificationDate: bigint;
    name: string;
    description: string;
    isActive: boolean;
    creationDate: bigint;
    language: string;
}
export interface AppSettings {
    theme: string;
    notificationsEnabled: boolean;
    language: string;
}
export interface Project {
    id: string;
    music: Array<BackgroundMusic>;
    metadata: ProjectMetadata;
    transitions: Array<Transition>;
    clips: Array<VideoClip>;
    isActive: boolean;
    settings: string;
    subtitles: Array<SubtitleTrack>;
}
export interface backendInterface {
    activateProject(projectId: string): Promise<boolean>;
    deactivateProject(projectId: string): Promise<boolean>;
    deleteProject(projectId: string): Promise<boolean>;
    getActiveProjects(): Promise<Array<Project>>;
    getProjectMetadata(): Promise<Array<ProjectMetadata>>;
    listProjects(): Promise<Array<Project>>;
    loadAppSettings(): Promise<AppSettings>;
    loadProject(projectId: string): Promise<Project>;
    saveAppSettings(settings: AppSettings): Promise<void>;
    saveProject(project: Project): Promise<void>;
    updateProject(projectId: string, name: string | null, description: string | null, language: string | null): Promise<boolean>;
}

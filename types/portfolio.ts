export interface ReelBeat {
  time: number;
  label: string;
  note: string;
  frameSrc?: string;
}

export interface ReelItem {
  id: string;
  title: string;
  shortTitle: string;
  category: string;
  tag: string;
  outcomeTag?: string;
  duration: string;
  durationSec: number;
  fps: string;
  resolution: string;
  accent: string;
  tapeTone: "amber" | "olive" | "sky" | "blush";
  videoSrc: string;
  rawSrc: string;
  posterSrc: string;
  cardPreviewSrc: string;
  summary: string;
  motiveBehindVideo: string;
  howIEdited: string[];
  craftHighlights: string[];
  beats: ReelBeat[];
}

export interface ProcessStep {
  step: string;
  period: string;
  title: string;
  summary: string;
  deliverables: string[];
}

export interface CraftData {
  editor: {
    name: string;
    role: string;
    tagline: string;
    location: string;
    year: string;
    email: string;
    instagram: string;
    instagramHandle: string;
    availability: string;
    bioLead: string;
    bioBody: string;
  };
  pillars: {
    id: string;
    badge: string;
    tapeColor: string;
    description: string;
  }[];
  specs: {
    label: string;
    value: string;
  }[];
  services: {
    id: string;
    name: string;
    turnaround: string;
    description: string;
  }[];
}

export interface BriefPreset {
  format: string;
  volume: string;
  addons: string[];
}

export interface UserAvatarOption {
  id: string;
  name: string;
  role: string;
  src: string;
  badge: string;
  description: string;
}

export const USER_AVATARS: UserAvatarOption[] = [
  {
    id: "maker-default",
    name: "Alex Maker",
    role: "Hardware Engineer",
    src: "/avatars/avatar-maker-default.jpg",
    badge: "Default",
    description: "Equipped with safety goggles and lab gear, ready for electronics prototyping.",
  },
  {
    id: "robot-assistant",
    name: "Robo Assistant",
    role: "Automation Bot",
    src: "/avatars/avatar-robot-rex.jpg",
    badge: "Popular",
    description: "The Partsly robotics assistant with glowing cyan visor and ceramic armor.",
  },
  {
    id: "astro-maker",
    name: "Nova Explorer",
    role: "Aerospace Pioneer",
    src: "/avatars/avatar-astro-maker.jpg",
    badge: "Explorer",
    description: "High-tech astronaut helmet and mission suit for pushing space tech boundaries.",
  },
  {
    id: "hacker-loupe",
    name: "Devon Solder",
    role: "Circuit Specialist",
    src: "/avatars/avatar-hacker-loupe.jpg",
    badge: "Pro Maker",
    description: "Precision jeweler's loupe and circuit hoodie for micro-soldering and SMD rework.",
  },
  {
    id: "cyber-builder",
    name: "Kai Silicon",
    role: "Cyber Architect",
    src: "/avatars/avatar-cyber-builder.jpg",
    badge: "Cyberpunk",
    description: "Futuristic holographic visor glasses and high-collar tech apparel.",
  },
];

export const DEFAULT_AVATAR_SRC = USER_AVATARS[0].src;

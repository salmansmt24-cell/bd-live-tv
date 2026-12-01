export type Channel = {
  id: string; name: string; category: string; language: string;
  description: string; sourceType: "youtube" | "hls" | "official";
  sourceUrl?: string; logoText: string; featured?: boolean;
};

export const channels: Channel[] = [
  { id: "btv", name: "BTV", category: "National", language: "Bangla", description: "Official broadcaster source — add an authorized live URL.", sourceType: "official", logoText: "BTV", featured: true },
  { id: "jamuna", name: "Jamuna TV", category: "News", language: "Bangla", description: "Add the broadcaster's permitted YouTube embed or stream URL.", sourceType: "youtube", logoText: "JAMUNA", featured: true },
  { id: "news-demo", name: "News Channel", category: "News", language: "English", description: "Demo channel record. No live source configured.", sourceType: "hls", logoText: "NEWS" },
  { id: "sports-demo", name: "Sports Channel", category: "Sports", language: "English", description: "Demo channel record. Add an authorized source in admin.", sourceType: "hls", logoText: "SPORTS" },
  { id: "music-demo", name: "Music TV", category: "Entertainment", language: "Bangla", description: "Demo channel record. No live source configured.", sourceType: "official", logoText: "MUSIC" },
  { id: "world-demo", name: "World TV", category: "International", language: "English", description: "Demo channel record. No live source configured.", sourceType: "official", logoText: "WORLD" }
];

export type Channel = {
  id: string;
  name: string;
  category: "News" | "Entertainment" | "Sports" | "Public";
  description: string;
  streamUrl: string | null;
  embedUrl?: string | null;
  sourceUrl: string | null;
};

export const channels: Channel[] = [
  {
    id: "btv", name: "BTV", category: "Public", description: "Bangladesh Television",
    streamUrl: null, sourceUrl: "https://www.btvlive.gov.bd/",
  },
  {
    id: "jamuna", name: "Jamuna TV", category: "News", description: "Official Jamuna TV live broadcast",
    streamUrl: null,
    embedUrl: "https://www.youtube.com/embed/live_stream?channel=UCDj9HHrRUzlsTuPQN0PHxjw",
    sourceUrl: "https://www.youtube.com/@jamunatvplus",
  },
  { id: "somoy", name: "Somoy TV", category: "News", description: "News and current affairs", streamUrl: null, sourceUrl: "https://www.youtube.com/@somoytv" },
  { id: "independent", name: "Independent TV", category: "News", description: "News and current affairs", streamUrl: null, sourceUrl: "https://www.independent24.com/" },
  { id: "channel-i", name: "Channel i", category: "Entertainment", description: "Bangla entertainment and programmes", streamUrl: null, sourceUrl: "https://www.channelionline.com/" },
  { id: "ntv", name: "NTV", category: "Entertainment", description: "Bangla television programmes", streamUrl: null, sourceUrl: "https://www.ntvbd.com/" },
  { id: "gazi", name: "GTV", category: "Sports", description: "Sports and entertainment", streamUrl: null, sourceUrl: "https://www.gazitv.com/" },
  { id: "ekattor", name: "Ekattor TV", category: "News", description: "News and current affairs", streamUrl: null, sourceUrl: "https://ekattor.tv/" },
];

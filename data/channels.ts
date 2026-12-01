export type Channel = {
  id: string;
  name: string;
  category: "News" | "Entertainment" | "Sports" | "Public";
  description: string;
  streamUrl: string | null;
  sourceUrl: string | null;
};

export const channels: Channel[] = [
  { id: "btv", name: "BTV", category: "Public", description: "Bangladesh Television", streamUrl: null, sourceUrl: "https://live.btv.gov.bd/" },
  { id: "jamuna", name: "Jamuna TV", category: "News", description: "Bangla news and current affairs", streamUrl: null, sourceUrl: "https://www.youtube.com/@jamunatvplus" },
  { id: "somoy", name: "Somoy TV", category: "News", description: "News and current affairs", streamUrl: null, sourceUrl: null },
  { id: "independent", name: "Independent TV", category: "News", description: "Bangla news and current affairs", streamUrl: null, sourceUrl: null },
  { id: "channel-i", name: "Channel i", category: "Entertainment", description: "Bangla entertainment and programmes", streamUrl: null, sourceUrl: null },
  { id: "ntv", name: "NTV", category: "Entertainment", description: "Bangla television programmes", streamUrl: null, sourceUrl: null },
  { id: "gazi", name: "GTV", category: "Sports", description: "Sports and entertainment", streamUrl: null, sourceUrl: null },
  { id: "ekattor", name: "Ekattor TV", category: "News", description: "News and current affairs", streamUrl: null, sourceUrl: null },
];

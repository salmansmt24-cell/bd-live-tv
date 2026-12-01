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
  { id: "btv", name: "BTV", category: "Public", description: "Bangladesh Television", streamUrl: null, sourceUrl: "https://btvlive.gov.bd/channel/BTV" },
  { id: "jamuna", name: "Jamuna TV", category: "News", description: "Official Jamuna TV live broadcast", streamUrl: null, embedUrl: "https://www.youtube.com/embed/fMoj1eoMfSQ", sourceUrl: "https://www.jamuna.tv/index.php/live" },
  { id: "somoy", name: "Somoy TV", category: "News", description: "Official Somoy TV live channel", streamUrl: null, embedUrl: "https://www.youtube.com/embed/live_stream?channel=UCNUFterLJ9vpFZZ0try7sLA", sourceUrl: "https://www.youtube.com/@somoytv" },
  { id: "independent", name: "Independent TV", category: "News", description: "Official Independent Television live broadcast", streamUrl: null, embedUrl: "https://www.youtube.com/embed/gfwW-nDsVBU", sourceUrl: "https://www.independent24.com/" },
  { id: "channel-i", name: "Channel i", category: "Entertainment", description: "Bangla entertainment and programmes", streamUrl: null, sourceUrl: "https://www.channelionline.com/" },
  { id: "ntv", name: "NTV", category: "Entertainment", description: "Official NTV live channel feed", streamUrl: null, embedUrl: "https://www.youtube.com/embed/live_stream?channel=UC7ncoxY6bbd5UfPo6FdZNbA", sourceUrl: "https://www.ntvbd.com/" },
  { id: "gazi", name: "GTV", category: "Sports", description: "Sports and entertainment", streamUrl: null, sourceUrl: "https://www.gazitv.com/" },
  { id: "ekattor", name: "Ekattor TV", category: "News", description: "Official Ekattor TV live broadcast", streamUrl: null, embedUrl: "https://www.youtube.com/embed/b4II2xBxp9M", sourceUrl: "https://ekattor.tv/" },
  { id: "channel-24", name: "Channel 24", category: "News", description: "Official Channel 24 live broadcast", streamUrl: null, embedUrl: "https://www.youtube.com/embed/rzC3S-0niV0", sourceUrl: "https://www.channel24bd.tv/" },
  { id: "dbc-news", name: "DBC News", category: "News", description: "Bangladesh news and current affairs", streamUrl: null, sourceUrl: "https://dbcnews.tv/" },
  { id: "news24", name: "News24", category: "News", description: "Bangladesh 24-hour news", streamUrl: null, sourceUrl: "https://www.news24bd.tv/" },
  { id: "atn-news", name: "ATN News", category: "News", description: "Official ATN News live channel feed", streamUrl: null, embedUrl: "https://www.youtube.com/embed/live_stream?channel=UCKlhfq1ILoAFav7iw5iCnfA", sourceUrl: "https://www.atnnewstv.com/" },
  { id: "ekhon-tv", name: "Ekhon TV", category: "News", description: "Bangladesh news and business channel", streamUrl: null, sourceUrl: "https://ekhon.tv/" },
  { id: "rtv", name: "RTV", category: "Entertainment", description: "Bangla entertainment and news", streamUrl: null, sourceUrl: "https://www.rtvonline.com/" },
  { id: "maasranga", name: "Maasranga TV", category: "Entertainment", description: "Bangla entertainment broadcaster", streamUrl: null, sourceUrl: "https://maasranga.tv/" },
  { id: "banglavision", name: "Banglavision", category: "Entertainment", description: "Bangla entertainment broadcaster", streamUrl: null, sourceUrl: "https://www.banglavision.tv/" },
  { id: "boishakhi", name: "Boishakhi TV", category: "Entertainment", description: "Bangla entertainment broadcaster", streamUrl: null, sourceUrl: "https://www.boishakhionline.com/" },
  { id: "desh-tv", name: "Desh TV", category: "Entertainment", description: "Bangla television broadcaster", streamUrl: null, sourceUrl: "https://www.desh.tv/" },
  { id: "my-tv", name: "My TV", category: "Entertainment", description: "Bangla television broadcaster", streamUrl: null, sourceUrl: "https://www.mytvbd.tv/" },
  { id: "mohona", name: "Mohona TV", category: "Entertainment", description: "Bangla television broadcaster", streamUrl: null, sourceUrl: "https://mohonatv.com/" },
  { id: "asian-tv", name: "Asian TV", category: "Entertainment", description: "Bangla television broadcaster", streamUrl: null, sourceUrl: "https://asiantv.com.bd/" },
  { id: "sa-tv", name: "SA TV", category: "Entertainment", description: "Bangla television broadcaster", streamUrl: null, sourceUrl: "https://satv.tv/" },
  { id: "nagorik-tv", name: "Nagorik TV", category: "Entertainment", description: "Bangla television broadcaster", streamUrl: null, sourceUrl: "https://nagorik.com/" },
  { id: "deepto-tv", name: "Deepto TV", category: "Entertainment", description: "Bangla entertainment broadcaster", streamUrl: null, sourceUrl: "https://deeptoplay.com/" },
  { id: "t-sports", name: "T Sports", category: "Sports", description: "Bangladesh sports television broadcaster", streamUrl: null, sourceUrl: "https://tsports.com/" },
  { id: "atn-bangla", name: "ATN Bangla", category: "Entertainment", description: "Bangla television broadcaster", streamUrl: null, sourceUrl: "https://www.atnbangla.tv/" },
  { id: "channel-9", name: "Channel 9", category: "Entertainment", description: "Bangla television broadcaster", streamUrl: null, sourceUrl: "https://channel9bd.tv/" },
  { id: "ekushey-tv", name: "Ekushey TV", category: "Entertainment", description: "Bangla television broadcaster", streamUrl: null, sourceUrl: "https://ekushey-tv.com/" },
  { id: "global-tv", name: "Global TV Bangladesh", category: "News", description: "Bangladesh news and current affairs", streamUrl: null, sourceUrl: "https://globaltvbd.com/" },
  { id: "green-tv", name: "Green TV", category: "Entertainment", description: "Bangla television broadcaster", streamUrl: null, sourceUrl: "https://greentv.com.bd/" },
  { id: "bijoy-tv", name: "Bijoy TV", category: "Entertainment", description: "Bangla television broadcaster", streamUrl: null, sourceUrl: "https://bijoy.tv/" },
  { id: "nexus-tv", name: "Nexus TV", category: "Entertainment", description: "Bangla television broadcaster", streamUrl: null, sourceUrl: "https://nexustvbd.com/" },
  { id: "btv-world", name: "BTV World", category: "Public", description: "Bangladesh Television international service", streamUrl: null, sourceUrl: "https://btvlive.gov.bd/channel/BTV-World" },
  { id: "btv-ctg", name: "BTV Chattogram", category: "Public", description: "Bangladesh Television Chattogram service", streamUrl: null, sourceUrl: "https://btvlive.gov.bd/channel/BTV-Chattogram" },
  { id: "sangsad-tv", name: "Sangsad Television", category: "Public", description: "Bangladesh parliamentary television channel", streamUrl: null, sourceUrl: "https://btvlive.gov.bd/channel/Sangsad-Television" },
  { id: "btv-news", name: "BTV News", category: "Public", description: "Bangladesh Television news channel", streamUrl: null, sourceUrl: "https://btvlive.gov.bd/channel/BTV-News" },
  { id: "dw-english", name: "DW English", category: "News", description: "Deutsche Welle official English live TV stream", streamUrl: "https://dwamdstream102.akamaized.net/hls/live/2015525/dwstream102/index.m3u8", sourceUrl: "https://www.dw.com/en/live-tv/channel-english" },
];

import { Principal } from "@dfinity/principal";
import type { NewsArticle } from "../backend";

const anonPrincipal = Principal.anonymous();
const now = BigInt(Date.now()) * 1_000_000n;
const hour = 3_600_000_000_000n;

export const SAMPLE_NEWS: NewsArticle[] = [
  {
    title:
      "PM Modi Launches ₹75,000 Crore Digital India Infrastructure Mission",
    description:
      "Prime Minister Narendra Modi announced an ambitious Digital India Infrastructure Mission today in New Delhi, promising high-speed internet connectivity to every village across India by 2026. The initiative will benefit over 60 crore citizens in rural areas.",
    sourceUrl: "https://example.com/politics/digital-india",
    sourceName: "Bharat Samachar",
    publishDate: now - hour * 2n,
    likes: 245n,
    imageUrl: "https://picsum.photos/seed/politics1/600/400",
    affiliateId: anonPrincipal,
    category: "Politics",
    isBreakingNews: true,
  },
  {
    title:
      "Virat Kohli Smashes Record-Breaking Century in Test Series Against Australia",
    description:
      "Star batsman Virat Kohli played a breathtaking innings of 185 runs at the MCG, leading India to a memorable series win against Australia. The crowd gave Kohli a standing ovation as he passed the 200-run mark in Tests.",
    sourceUrl: "https://example.com/sports/cricket",
    sourceName: "Krida Jagat",
    publishDate: now - hour * 4n,
    likes: 892n,
    imageUrl: "https://picsum.photos/seed/sports1/600/400",
    affiliateId: anonPrincipal,
    category: "Sports",
    isBreakingNews: false,
  },
  {
    title:
      "Bollywood Blockbuster 'Jai Bharat' Shatters Opening Weekend Box Office Records",
    description:
      "Starring Ranveer Singh and Alia Bhatt, the epic historical drama 'Jai Bharat' collected ₹450 crore worldwide in its opening weekend, becoming the highest-grossing Indian film of 2025. Director Sanjay Leela Bhansali hailed it as a dream come true.",
    sourceUrl: "https://example.com/entertainment/bollywood",
    sourceName: "Filmi Duniya",
    publishDate: now - hour * 6n,
    likes: 1234n,
    imageUrl: "https://picsum.photos/seed/entertainment1/600/400",
    affiliateId: anonPrincipal,
    category: "Entertainment",
    isBreakingNews: false,
  },
  {
    title:
      "Reliance Industries Posts Record ₹22,000 Crore Quarterly Net Profit",
    description:
      "Mukesh Ambani-led Reliance Industries Limited reported its highest ever quarterly net profit of ₹22,000 crore, driven by strong performance in the retail, telecom and oil-to-chemicals segments. The company announced a bonus share issue.",
    sourceUrl: "https://example.com/business/reliance",
    sourceName: "Arthik Samachar",
    publishDate: now - hour * 8n,
    likes: 567n,
    imageUrl: "https://picsum.photos/seed/business1/600/400",
    affiliateId: anonPrincipal,
    category: "Business",
    isBreakingNews: false,
  },
  {
    title:
      "IIT Delhi Scientists Develop Breakthrough Solar Battery Storing Power for 72 Hours",
    description:
      "Researchers at IIT Delhi have developed a revolutionary solar battery technology that can store solar energy for up to 72 hours, even in cloudy conditions. This breakthrough could transform India's renewable energy landscape and benefit millions of households.",
    sourceUrl: "https://example.com/technology/iit-solar",
    sourceName: "Vigyan Prabha",
    publishDate: now - hour * 10n,
    likes: 445n,
    imageUrl: "https://picsum.photos/seed/tech1/600/400",
    affiliateId: anonPrincipal,
    category: "Technology",
    isBreakingNews: false,
  },
  {
    title:
      "AIIMS Issues Advisory on Seasonal Dengue Surge; Cases Up 40% Across North India",
    description:
      "The All India Institute of Medical Sciences has issued a public health advisory warning of a 40% surge in dengue fever cases across North India. Doctors advise citizens to eliminate stagnant water, use mosquito nets, and seek medical attention at early symptoms.",
    sourceUrl: "https://example.com/health/dengue-advisory",
    sourceName: "Swasthya Samachar",
    publishDate: now - hour * 12n,
    likes: 322n,
    imageUrl: "https://picsum.photos/seed/health1/600/400",
    affiliateId: anonPrincipal,
    category: "Health",
    isBreakingNews: true,
  },
  {
    title:
      "India Wins Maiden Olympic Gold in Wrestling; Bajrang Punia Creates History",
    description:
      "Bajrang Punia scripted history by winning India's first ever Olympic gold medal in freestyle wrestling at the Paris Olympics 2025, defeating the reigning world champion in a stunning final bout that had the nation on its feet.",
    sourceUrl: "https://example.com/sports/olympics",
    sourceName: "Khel Samachar",
    publishDate: now - hour * 14n,
    likes: 2100n,
    imageUrl: "https://picsum.photos/seed/sports2/600/400",
    affiliateId: anonPrincipal,
    category: "Sports",
    isBreakingNews: true,
  },
  {
    title:
      "G20 Summit: India Leads Global Push for Sustainable Development Goals",
    description:
      "India took center stage at the G20 Summit in New Delhi, pushing forward a comprehensive agenda on climate change, food security, and digital public infrastructure. The Indian presidency secured a landmark agreement on green hydrogen cooperation.",
    sourceUrl: "https://example.com/world/g20",
    sourceName: "Vishwa Samachar",
    publishDate: now - hour * 16n,
    likes: 410n,
    imageUrl: "https://picsum.photos/seed/world1/600/400",
    affiliateId: anonPrincipal,
    category: "World",
    isBreakingNews: false,
  },
];

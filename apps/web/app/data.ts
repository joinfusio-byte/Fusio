// Sample data only. Replaced by the API once the database exists.
export const campaigns = [
  { slug: "new-restaurant-launch", title: "New Restaurant Launch", category: "Food", area: "RS Puram", pay: "₹3,000–₹5,000", work: "1 Reel + 2 Stories", followers: "5K–30K followers", deadline: "10 Jan", agency: "ABC Influencer Agency", cover: "food" },
  { slug: "salon-makeover", title: "Salon Makeover Series", category: "Beauty", area: "Race Course", pay: "₹4,000–₹6,000", work: "2 Reels", followers: "10K–50K followers", deadline: "14 Jan", agency: "Kovai Social", cover: "beauty" },
  { slug: "weekend-fashion-edit", title: "Weekend Fashion Edit", category: "Fashion", area: "Peelamedu", pay: "₹2,000–₹3,500", work: "1 Reel + 1 Post", followers: "3K–20K followers", deadline: "18 Jan", agency: "Loom Studio", cover: "" },
];
export type Campaign = (typeof campaigns)[number];

export const applications = [
  { c: campaigns[0]!, status: "Shortlisted", badge: "b-applied", quote: "₹4,000", next: "The agency is choosing creators." },
  { c: campaigns[1]!, status: "Selected", badge: "b-selected", quote: "₹5,500", next: "Submit your content link next." },
  { c: campaigns[2]!, status: "Paid", badge: "b-paid", quote: "₹3,000", next: "Collaboration complete." },
] as const;

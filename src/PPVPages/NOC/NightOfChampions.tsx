import PPVShow, { Match, PPVEvent } from "../../PPVShow";

// ---------- Match Cards ----------
const matchCard2028: Match[] = [
  { match: "Oba Femi Def. Kane", title: "", type: "Extreme Rules" },
  { match: "Lucha Brothers (c) Def. Perros Del Mal", title: "Raw Tag Team", type: "Tag Team" },
  { match: "Ilja Dragunov (c) Def. Jacob Fatu", title: "United States", type: "Normal Match" },
  { match: "Jacy Jayne (c) Def. Lyra Valkyria", title: "Women's Intercontinental", type: "Normal Match" },
  { match: "Carmelo Hayes Def. Dominik Mysterio (c) and Tyler Bate", title: "Intercontinental", type: "Triple Threat" },
  { match: "Alba Fyre (c) Def. Roxanne Perez", title: "Women's United States", type: "Normal Match" },
  { match: "Shawn Michaels Def. Kevin Owens", title: "", type: "Normal Match" },
  { match: "Hardy Boys (c) Def. Street Profits", title: "Smackdown Tag Team", type: "Tag Team" },
  { match: "Bron Breakker Def. Randy Orton", title: "", type: "Normal Match" },
  { match: "Rhea Ripley (c) Def. Tiffany Stratton", title: "Women's Undisputed", type: "Normal Match" },
  { match: "Johnny Gargano (c) Def. CM Punk", title: "World Heavyweight", type: "Normal Match" },
  { match: "Naomi (c) Def. Becky Lynch and Charlotte Flair", title: "Women's World", type: "Triple Threat" },
  { match: "Seth Rollins (c) Def. Umaga", title: "WWE Undisputed", type: "Normal Match" }
];

const matchCard2027: Match[] = [
  { match: "Bron Breakker (c) Def. Logan Paul and Rusev", title: "Intercontinental Championship", type: "Triple Threat Match" },
  { match: "Sol Ruca (c) Def. Kelly Kelly", title: "Women's United States Championship", type: "Normal Match" },
  { match: "Dudley Boys (c) Def.The New Day", title: "Smackdown Tag Team Championships", type: "Tag Team Match" },
  { match: "Kevin Owens Def. CM Punk", title: "", type: "Normal Match" },
  { match: "Jaida Parker (c) Def. Naomi", title: "Women's Intercontinental Championship", type: "Normal Match" },
  { match: "Oba Femi (c) Def. Ilja Dragunov", title: "United States Championship", type: "Normal Match" },
  { match: "The Usos (c) Def. Wyatt Six", title: "Raw Tag Team Championships", type: "Tag Team Match" },
  { match: "Rhea Ripley (c) Def. Becky Lynch", title: "Women's World Championship", type: "Normal Match" },
  { match: "AJ Styles (c) Def. Finn Balor", title: "World Heavyweight Championship", type: "Normal Match" },
  { match: "Brock Lesnar Def. Shawn Michaels", title: "", type: "Extreme Rules Match" },
  { match: "Charlotte Flair (c) Def. AJ Lee", title: "Women's Undisputed Championship", type: "Normal Match" },
  { match: "Gunther (c) Def. Drew Mcintyre", title: "WWE Undisputed Championship", type: "Normal Match" }
];

const matchCard2026: Match[] = [
{ match: "Drew McIntyre Def. John Cena", title: "", type: "Extreme Rules Match" },
{ match: "Shayna Baszler (c) Def. Sol Ruca", title: "Women's Intercontinental Championship", type: "Normal Match" },
{ match: "Sheamus (c) Def. Gunther and Ilja Dragunov", title: "United States Championship", type: "Normal Match" },
{ match: "Viking Raiders (c) Def. Dudley Boys", title: "Raw Tag Team Championships", type: "Tag Team Match" },
{ match: "Nikki Bella Def. Stephanie Vaquer (c)", title: "Women's United States Championship", type: "Normal Match" },
{ match: "Seth Rollins Def. Rey Mysterio", title: "", type: "Normal Match" },
{ match: "Penta (c) Def. Cody Rhodes", title: "Intercontinental Championship", type: "Normal Match" },
{ match: "Kairi Sane (c) Def. Dakota Kai", title: "Women's World Championship", type: "Normal Match" },
{ match: "Roman Reigns Def. Mark Henry (c)", title: "WWE Undisputed Championship", type: "Normal Match" },
{ match: "Raquel Roderiques (c) Def. Iyo Sky and Charlotte Flair", title: "Women's Undisputed Championship", type: "Triple Threat Match" },
{ match: "Randy Orton Def. CM Punk (c)", title: "World Heavyweight Championship", type: "Extreme Rules Match" }
];


// ---------- Event Data ----------
export const NOCEvents: PPVEvent[] = [
  {
    year: 2028,
    banner: "/Images/PPV/NOC/NOCHeader2028.webp",
    location: "FedEx Forum, Memphis, Tennessee",
    date: "Saturday, September 16th 2028, 7e/5p",
    matches: matchCard2028,
    imageFolder: "NOC/2028MC",
  },
  {
    year: 2027,
    banner: "/Images/PPV/NOC/NOCHeader2027.webp",
    location: "Kingdom Arena, Riyadh, Saudi Arabia",
    date: "Saturday, September 25th 2027, 2pm ET / 11am PT",
    matches: matchCard2027,
    imageFolder: "NOC/2027MC",
  },
  {
    year: 2026,
    banner: "/Images/PPV/NOC/NOCHeader2026.webp",
    location: "American Airlines Center, Dallas, TX",
    date: "Saturday, September 19th 2026, 7e/5p",
    matches: matchCard2026,
    imageFolder: "NOC/2026MC",
  },
];

export default function NOC() {
  return (
    <PPVShow
      events={NOCEvents}
      bannerAlt="Night Of Champions Banner"
    />
  );
}

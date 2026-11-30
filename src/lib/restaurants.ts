import shiroLogo from "@/assets/shiro-logo.webp.asset.json";
import hardRockLogo from "@/assets/hard-rock-logo.webp.asset.json";
import asiloLogo from "@/assets/asilo-logo.png.asset.json";
import burgerLogo from "@/assets/big-bad-burger-logo.png.asset.json";
import yoichiLogo from "@/assets/yoichi-logo.png.asset.json";
import dining from "@/assets/dining-table.jpg";
import burger from "@/assets/burger.jpg";
import cocktails from "@/assets/cocktails.jpg";
export const restaurants = [
  {
    id: "shiro",
    logo: shiroLogo.url,
    logoSurface: "logo-light",
    name: "Shiro",
    category: "Pan-Asian",
    type: "Fine dining",
    image: dining,
    tagline: "A little escape. A lot of flavour.",
    description:
      "Sushi, dim sum and bold Pan-Asian flavours, in a dining experience made for memorable evenings.",
    url: "https://jsmcorp.in/shiro/",
  },
  {
    id: "hard-rock",
    logo: hardRockLogo.url,
    logoSurface: "logo-dark",
    name: "Hard Rock Cafe",
    category: "American · Live music",
    type: "Casual dining",
    image: burger,
    tagline: "Great food. Even better company.",
    description: "Legendary burgers, lively music and the unmistakable spirit of Hard Rock.",
    url: "https://jsmcorp.in/brands/",
  },
  {
    id: "asilo",
    logo: asiloLogo.url,
    logoSurface: "logo-light",
    name: "Asilo",
    category: "Rooftop · Cocktails",
    type: "Fine dining",
    image: cocktails,
    tagline: "Your evening, elevated.",
    description:
      "An elevated rooftop dining experience with city views, crafted cocktails and extraordinary evenings.",
    url: "https://jsmcorp.in/asilo/",
  },
  {
    id: "yoichi",
    logo: yoichiLogo.url,
    logoSurface: "logo-light",
    name: "Yoichi",
    category: "Japanese",
    type: "Japanese dining",
    image: dining,
    tagline: "Find your Japanese favourite.",
    description: "Discover Japanese flavours and make your next meal a new favourite.",
    url: "https://jsmcorp.in/",
  },
  {
    id: "bbb",
    logo: burgerLogo.url,
    logoSurface: "logo-light",
    name: "Big Bad Burger",
    category: "Burgers · Quick bites",
    type: "Quick service",
    image: burger,
    tagline: "Big cravings. Badly good burgers.",
    description: "Burgers and quick bites for the days when only comfort food will do.",
    url: "https://jsmcorp.in/",
  },
];
export type Restaurant = (typeof restaurants)[number];
export function pageHead(title: string, description: string) {
  return {
    meta: [
      { title: `${title} | JSM Collective` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} | JSM Collective` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}

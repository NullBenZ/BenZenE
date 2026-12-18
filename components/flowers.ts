// Weights are percentages. Each filename is equally likely within its tier.
// See public/flowers/SOURCES.md for upload IDs and original designs.
export const flowerTiers = [
  {
    rarity: "Common",
    weight: 55,
    flowers: ["poppy", "dandelion", "blue-orchid"],
  },
  {
    rarity: "Uncommon",
    weight: 28,
    flowers: [
      "allium",
      "azure-bluet",
      "oxeye-daisy",
      "cornflower",
      "sunflower",
      "lilac",
      "peony",
      "rose-bush",
      "wildflowers",
      "pink-petals",
      "red-bloom",
      "yellow-bud",
      "white-bells",
      "yellow-bloom",
      "blue-bells",
      "violet-bloom",
      "rose",
    ],
  },
  {
    rarity: "Rare",
    weight: 12,
    flowers: [
      "red-tulip",
      "orange-tulip",
      "white-tulip",
      "pink-tulip",
      "blue-tulip",
      "lily-of-the-valley",
      "cactus-flower",
      "spore-blossom",
      "orange-spire",
      "flowering-azalea",
      "flowering-azalea-leaves",
      "cherry-leaves",
      "mangrove-propagule",
    ],
  },
  {
    rarity: "Epic",
    weight: 4.5,
    flowers: [
      "torchflower",
      "pitcher-plant",
      "closed-eyeblossom",
      "open-eyeblossom",
      "chorus-flower",
      "golden-dandelion",
    ],
  },
  { rarity: "Legendary", weight: 0.5, flowers: ["wither-rose"] },
];

export const spritePath = (name: string) => `/flowers/${name}.png`;

const total = flowerTiers.reduce((sum, tier) => sum + tier.weight, 0);
export function chooseFlower(random = Math.random) {
  let roll = random() * total;
  for (const { weight, flowers } of flowerTiers) {
    if (roll < weight) return flowers[Math.floor(random() * flowers.length)];
    roll -= weight;
  }
  throw new Error("Invalid flower rarity roll");
}

export const ENABLE_FLOWER_COLLECTION = true;
export const ENABLE_WITHER_SECRET = true;

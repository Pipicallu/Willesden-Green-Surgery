const staffPhotos: Record<string, string> = {
  "ali abbas": "/staff/dr-ali-abbas.webp",
  "batool hariri": "/staff/dr-batool-hariri.webp",
  "muhammad najim": "/staff/dr-muhammad-najim.webp",
  "fatima badreddine": "/staff/fatima-badreddine.webp",
  "liban said": "/staff/liban-said.webp",
  "maha fettal": "/staff/maha-fettal.webp",
  tanya: "/staff/tanya-osman.webp",
  "tanya osman": "/staff/tanya-osman.webp",
};

export function getStaffPhoto(name: string): string | undefined {
  const normalizedName = name
    .trim()
    .replace(/^Dr\.?\s+/i, "")
    .replace(/\s+/g, " ")
    .toLowerCase();

  return staffPhotos[normalizedName];
}

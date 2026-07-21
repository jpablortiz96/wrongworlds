import type { Metadata } from "next";

export const openGraphImage = {
  url: "/wrongworlds-og.png",
  width: 1200,
  height: 630,
  alt: "WrongWorlds — enter a world built from a wrong answer and escape with better reasoning.",
} as const;

export const siteMetadata: Metadata = {
  metadataBase: new URL("https://wrongworlds.vercel.app"),
  title: "WrongWorlds — Museum of Possible Realities",
  description: "Your wrong answer becomes a world you must escape.",
  openGraph: {
    type: "website",
    title: "WrongWorlds — Museum of Possible Realities",
    description: "Your wrong answer becomes a world you must escape.",
    images: [openGraphImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "WrongWorlds — Museum of Possible Realities",
    description: "Your wrong answer becomes a world you must escape.",
    images: [openGraphImage.url],
  },
};

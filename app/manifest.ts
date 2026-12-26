import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Our Memories",
    short_name: "Memories",
    description: "Every Moment, Our Story",
    start_url: "/",
    shortcuts:[{name:"Memories · អនុស្សាវរីយ៍",url:"/gallery"},{name:"Love Timeline · ដំណើរស្នេហា",url:"/events"},{name:"Surprise · កាដូ",url:"/surprise"}],
    scope: "/",
    display: "standalone",
    background_color: "#171218",
    theme_color: "#35212a",
    icons: [192, 512].map((n) => ({
      src: "/heart-" + n + ".png",
      sizes: n + "x" + n,
      type: "image/png",
    })),
  };
}

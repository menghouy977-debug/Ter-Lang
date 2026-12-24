"use client";

import CollectionGallery from "../../components/CollectionGallery";

export default function FutureGallery() {
  return (
    <CollectionGallery
      title="Our Future"
      titleKm="អនាគតរួមគ្នា"
      category="future"
      photos={[
        { src: "/future/future1.jpg", alt: "Future memory 1", caption: "A dream for tomorrow" },
        { src: "/future/future2.jpg", alt: "Future memory 2", caption: "Our next chapter" },
        { src: "/future/future3.jpg", alt: "Future memory 3", caption: "Memories yet to come" },
        { src: "/future/future4.jpg", alt: "Future memory 4", caption: "Together, always" },
      ]}
    />
  );
}
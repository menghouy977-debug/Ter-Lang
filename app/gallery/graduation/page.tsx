"use client";

import CollectionGallery from "../../components/CollectionGallery";

export default function GraduationGallery() {
  return (
    <CollectionGallery
      title="Graduation Memories"
      titleKm="បញ្ចប់ការសិក្សា"
      category="graduation"
      photos={[
        { src: "/images1/graduation.jpg", alt: "Graduation memory", caption: "A milestone celebrated" },
        { src: "/hero/hero.jpg", alt: "Shared moment", caption: "A meaningful chapter" },
        { src: "/images/trip.jpg", alt: "Journey memory", caption: "A journey remembered" },
        { src: "/images2/future.jpg", alt: "Future memory", caption: "A future imagined" },
      ]}
    />
  );
}
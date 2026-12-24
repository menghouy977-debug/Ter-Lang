"use client";

import CollectionGallery from "../../components/CollectionGallery";

export default function TripGallery() {
  return (
    <CollectionGallery
      title="Trip Memories"
      titleKm="ដំណើរកម្សាន្ត"
      category="trip"
      photos={[
        { src: "/images/trip.jpg", alt: "Trip memory", caption: "A journey remembered" },
        { src: "/hero/hero.jpg", alt: "Shared moment", caption: "A shared moment" },
        { src: "/images2/future.jpg", alt: "Future together", caption: "A future imagined" },
        { src: "/images1/graduation.jpg", alt: "Celebration", caption: "A milestone celebrated" },
      ]}
    />
  );
}
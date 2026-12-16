export function getProjectImage(imageUrl: string | null): string | null {
  if (!imageUrl) return null;

  if (imageUrl.includes("localhost:5000/uploads/barber-booking.jpg")) {
    return `${import.meta.env.BASE_URL}images/barber-booking.jpg`;
  }

  if (imageUrl.startsWith("/")) {
    return `${import.meta.env.BASE_URL}${imageUrl.slice(1)}`;
  }

  return imageUrl;
}
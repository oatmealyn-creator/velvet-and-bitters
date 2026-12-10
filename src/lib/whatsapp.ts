export function formatCurrencyINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function buildBookingWhatsAppUrl(params: {
  whatsappNumber: string;
  bookingId: string;
  customerName: string;
  customerPhone: string;
  eventType: string;
  eventDate: string;
  cityVenue: string;
  guestCount: number;
  packageName: string;
  selectedCocktails: string[];
  addons: string[];
  estimatedTotal: number;
  notes?: string;
}): string {
  const cleanNumber = params.whatsappNumber.replace(/\D/g, "") || "917306983080";
  const lines = [
    `*VELVET & BITTERS — Event Bar Inquiry*`,
    `Ref: ${params.bookingId}`,
    ``,
    `*Host:* ${params.customerName} (${params.customerPhone})`,
    `*Event:* ${params.eventType}`,
    `*Date:* ${params.eventDate}`,
    `*Venue / City:* ${params.cityVenue}`,
    `*Guests:* ${params.guestCount}`,
    `*Package:* ${params.packageName}`,
    `*Menu Selection:* ${
      params.selectedCocktails.length > 0
        ? params.selectedCocktails.join(", ")
        : "Bartender's Choice"
    }`,
    ...(params.addons.length > 0
      ? [`*Add-ons:* ${params.addons.join(", ")}`]
      : []),
    `*Estimated Quote:* ${formatCurrencyINR(params.estimatedTotal)}`,
    ...(params.notes?.trim() ? [`*Notes:* ${params.notes.trim()}`] : []),
    ``,
    `Please confirm availability and tasting slot!`,
  ];

  const encoded = encodeURIComponent(lines.join("\n"));
  return `https://wa.me/${cleanNumber}?text=${encoded}`;
}

export function buildClientReplyWhatsAppUrl(params: {
  clientPhone: string;
  customerName: string;
  bookingId: string;
  eventDate: string;
  status: string;
}): string {
  const digits = params.clientPhone.replace(/\D/g, "");
  const formatted = digits.length === 10 ? `91${digits}` : digits;
  const text = encodeURIComponent(
    `Hello ${params.customerName}, thank you for reaching out to Velvet & Bitters regarding your event on ${params.eventDate} (Ref: ${params.bookingId}). Current status: ${params.status}. Let us know a good time for a quick call or tasting session!`
  );
  return `https://wa.me/${formatted}?text=${text}`;
}

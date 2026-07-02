export const CONTACT_INFO = {
  phones: ["9845365082", "8105160620", "+917760895027"],
  location: "Kinnigoli, Mangalore",
  email: "bookings@suragiriholiday.com",
  whatsapp: "9845365082", // primary whatsapp
  mapEmbedUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d31102.730302482343!2d74.83984189011718!3d13.064562095066927!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ba3594b25e1a141%3A0xc3c5f2fb926b0a1a!2sKinnigoli%2C%20Karnataka!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin"
};

export const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
};

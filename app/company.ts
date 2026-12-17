// The .example domain enables the local quote preview. Replace with your inbox
// to turn on email composition. No personal details are posted to a server.
export const company = {
  name: "Portline",
  email: "freight@portline.example",
  description:
    "We coordinate cargo handling, road transport and ocean freight from pickup to final delivery.",
  about:
    "We plan how your cargo moves between warehouses, trucks and ships. Your freight coordinator checks the load, arranges each transfer and keeps your receiving team informed.",
};
export const services = [
  {
    name: "Cargo handling",
    summary:
      "We check the weight and dimensions of your cargo, select the right lifting equipment and coordinate loading at the terminal.",
    detail:
      "Share your packing list and any special lifting or securing instructions.",
  },
  {
    name: "Road freight",
    summary:
      "We arrange truck pickup, port transfers and deliveries to your receiving address, including full and shared truckloads.",
    detail:
      "Include your pickup window, delivery deadline and any limits on vehicle access.",
  },
  {
    name: "Ocean freight",
    summary:
      "We coordinate container bookings, export documents and onward transport from the arrival port.",
    detail:
      "Tell us the ports, estimated cargo volume and when your goods will be ready.",
  },
];
export const previewOnly = company.email.endsWith(".example");

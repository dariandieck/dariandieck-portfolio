// Tells search engines who this site is about (https://schema.org/Person). Not
// visible on the page.
export const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Darian Dieck",
  url: "https://dariandieck.com/",
  description: "Data Science & AI student at DHBW Ravensburg",
  affiliation: {
    "@type": "CollegeOrUniversity",
    name: "DHBW Ravensburg",
  },
  knowsAbout: [
    "Machine learning",
    "Artificial intelligence",
    "Data science",
    "Python",
    "PyTorch",
  ],
  // Profiles of the same person. TODO: add LinkedIn as soon as it exists.
  sameAs: ["https://github.com/dariandieck"],
};

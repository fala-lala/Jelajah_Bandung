// Konfigurasi Tailwind (CDN). Warna dan font mengikuti identitas Jelajah Bandung.
tailwind.config = {
  theme: { extend: {
    colors: { hutan: "#1F5D50", rimba: "#143D35", teh: "#7DB46C", senja: "#F28C38", langit: "#4FA3C7", krem: "#FBF6EC", arang: "#23302C", kabut: "#E4EEDF" },
    fontFamily: { display: ['"Bricolage Grotesque"', "sans-serif"], sans: ["Figtree", "sans-serif"] }
  } },
  plugins: [function ({ addComponents, theme }) {
    const ring = { outline: "3px solid " + theme("colors.langit"), outlineOffset: "2px" };
    addComponents({
      ".fld": { width: "100%", borderRadius: "1rem", border: "1px solid " + theme("colors.hutan") + "33", backgroundColor: "#fff", padding: ".7rem 1rem", "&:focus-visible": ring, "&:disabled": { opacity: ".5" } },
      ".lbl": { display: "block", fontWeight: "600", fontSize: ".9rem", margin: "1rem 0 .3rem" },
      ".btn": { display: "inline-block", borderRadius: "9999px", backgroundColor: theme("colors.senja"), color: "#fff", fontWeight: "700", padding: ".8rem 1.6rem", cursor: "pointer", transition: "filter .2s", "&:hover": { filter: "brightness(.93)" }, "&:focus-visible": ring }
    });
  }]
};

import { jsPDF } from "jspdf";
import { portfolioData as defaultPortfolioData } from "@/data/portfolio";
import { ProjectItem, projectsData as defaultProjectsData } from "@/data/projects";

export function generatePortfolioPdf(
  portfolioData: typeof defaultPortfolioData = defaultPortfolioData,
  projectsData: ProjectItem[] = defaultProjectsData
): void {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 20;
  const maxWidth = pageWidth - marginX * 2;

  const paintParchmentPage = () => {
    doc.setFillColor(230, 214, 184); // #E6D6B8 Vintage Cream
    doc.rect(0, 0, pageWidth, pageHeight, "F");
    doc.setDrawColor(168, 138, 80); // #A88A50 Antique Gold
    doc.setLineWidth(0.5);
    doc.rect(10, 10, pageWidth - 20, pageHeight - 20);
    doc.setDrawColor(139, 107, 71);
    doc.setLineWidth(0.2);
    doc.rect(12.5, 12.5, pageWidth - 25, pageHeight - 25);
  };

  const addFooter = (roman: string) => {
    doc.setFont("times", "italic");
    doc.setFontSize(9);
    doc.setTextColor(111, 81, 56);
    doc.text("The Story of Sombit — Sombit Biswas", marginX, pageHeight - 14);
    doc.text(`— ${roman} —`, pageWidth - marginX, pageHeight - 14, {
      align: "right",
    });
  };

  // PAGE 1: Antique Cover Page
  doc.setFillColor(48, 32, 23); // #302017 Deep Leather
  doc.rect(0, 0, pageWidth, pageHeight, "F");
  doc.setDrawColor(168, 138, 80);
  doc.setLineWidth(0.8);
  doc.rect(14, 14, pageWidth - 28, pageHeight - 28);
  doc.setLineWidth(0.3);
  doc.rect(18, 18, pageWidth - 36, pageHeight - 36);

  doc.setTextColor(168, 138, 80);
  doc.setFont("times", "normal");
  doc.setFontSize(10);
  doc.text(portfolioData.editionNote, pageWidth / 2, 48, { align: "center" });

  doc.setTextColor(230, 214, 184);
  doc.setFont("times", "bold");
  doc.setFontSize(28);
  doc.text(portfolioData.bookTitle, pageWidth / 2, 105, { align: "center" });

  doc.setDrawColor(168, 138, 80);
  doc.line(pageWidth / 2 - 35, 114, pageWidth / 2 + 35, 114);

  doc.setFont("times", "normal");
  doc.setFontSize(16);
  doc.text(portfolioData.authorName, pageWidth / 2, 128, { align: "center" });

  doc.setFont("times", "italic");
  doc.setFontSize(11);
  doc.setTextColor(214, 193, 154);
  doc.text(portfolioData.subtitle, pageWidth / 2, 142, { align: "center" });

  doc.setFontSize(11);
  doc.text(`"${portfolioData.dedication}"`, pageWidth / 2, 195, {
    align: "center",
    maxWidth: 130,
  });

  doc.setFont("times", "normal");
  doc.setFontSize(10);
  doc.setTextColor(168, 138, 80);
  doc.text(`EST. ${portfolioData.establishedYear}`, pageWidth / 2, 260, {
    align: "center",
  });

  // PAGE 2: Author, Preface & Journey
  doc.addPage();
  paintParchmentPage();
  let y = 24;

  doc.setTextColor(73, 48, 33);
  doc.setFont("times", "bold");
  doc.setFontSize(14);
  doc.text("CHAPTER I — THE AUTHOR", marginX, y);
  y += 7;
  doc.setFont("times", "italic");
  doc.setFontSize(10);
  doc.setTextColor(111, 81, 56);
  doc.text(portfolioData.author.identities.join("  •  "), marginX, y, {
    maxWidth,
  });
  y += 9;

  doc.setFont("times", "normal");
  doc.setFontSize(10.5);
  doc.setTextColor(41, 32, 24);
  const introLines = doc.splitTextToSize(
    `${portfolioData.author.introduction} ${portfolioData.author.biography}`,
    maxWidth
  );
  doc.text(introLines, marginX, y);
  y += introLines.length * 5 + 8;

  doc.setFont("times", "bold");
  doc.setFontSize(13);
  doc.setTextColor(73, 48, 33);
  doc.text("CHAPTER II — THE JOURNEY", marginX, y);
  y += 7;

  portfolioData.timeline.forEach((item) => {
    doc.setFont("times", "bold");
    doc.setFontSize(10);
    doc.setTextColor(41, 32, 24);
    doc.text(`${item.dateLabel} — ${item.title}`, marginX, y);
    y += 4.5;
    doc.setFont("times", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(90, 66, 46);
    const lines = doc.splitTextToSize(item.description, maxWidth - 4);
    doc.text(lines, marginX + 3, y);
    y += lines.length * 4.2 + 3.5;
  });

  addFooter("i");

  // PAGE 3: Work Experience & Skills
  doc.addPage();
  paintParchmentPage();
  y = 24;

  const ensurePageSpace = (neededMm: number, footerRoman: string) => {
    if (y > pageHeight - neededMm) {
      addFooter(footerRoman);
      doc.addPage();
      paintParchmentPage();
      y = 24;
    }
  };

  doc.setFont("times", "bold");
  doc.setFontSize(13);
  doc.setTextColor(73, 48, 33);
  doc.text("CHAPTER III — WORK EXPERIENCE", marginX, y);
  y += 7;

  (portfolioData.workExperience || []).forEach((exp) => {
    ensurePageSpace(42, "ii");
    doc.setFont("times", "bold");
    doc.setFontSize(10.5);
    doc.setTextColor(41, 32, 24);
    doc.text(`${exp.role} — ${exp.company}`, marginX, y);
    y += 4.3;
    doc.setFont("times", "italic");
    doc.setFontSize(9);
    doc.setTextColor(111, 81, 56);
    doc.text(
      `${exp.period}  |  ${exp.employmentType}${exp.location ? `  |  ${exp.location}` : ""}`,
      marginX,
      y
    );
    y += 4.5;
    doc.setFont("times", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(41, 32, 24);
    const sumLines = doc.splitTextToSize(exp.summary, maxWidth - 2);
    doc.text(sumLines, marginX + 2, y);
    y += sumLines.length * 4.2 + 2;
    exp.highlights.forEach((hl) => {
      const hlLines = doc.splitTextToSize(`• ${hl}`, maxWidth - 5);
      doc.text(hlLines, marginX + 4, y);
      y += hlLines.length * 4 + 1;
    });
    y += 3;
  });

  ensurePageSpace(45, "ii");
  y += 2;
  doc.setFont("times", "bold");
  doc.setFontSize(13);
  doc.setTextColor(73, 48, 33);
  doc.text("CHAPTER IV — TOOLS OF MY CRAFT", marginX, y);
  y += 7;

  portfolioData.skills.forEach((cat) => {
    doc.setFont("times", "bold");
    doc.setFontSize(10.5);
    doc.setTextColor(41, 32, 24);
    doc.text(cat.title, marginX, y);
    y += 4.5;
    doc.setFont("times", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(90, 66, 46);
    const skillText = cat.items
      .map((s) => `${s.name} (${s.level})`)
      .join("  |  ");
    const lines = doc.splitTextToSize(skillText, maxWidth);
    doc.text(lines, marginX, y);
    y += lines.length * 4.5 + 3.5;
  });

  y += 4;
  doc.setFont("times", "bold");
  doc.setFontSize(13);
  doc.setTextColor(73, 48, 33);
  doc.text("CHAPTER V — WORKS AND CREATIONS", marginX, y);
  y += 7;

  projectsData.forEach((proj) => {
    if (y > pageHeight - 40) {
      addFooter("ii");
      doc.addPage();
      paintParchmentPage();
      y = 24;
    }
    doc.setFont("times", "bold");
    doc.setFontSize(10.5);
    doc.setTextColor(41, 32, 24);
    doc.text(`${proj.number}: ${proj.title}`, marginX, y);
    y += 4.5;
    doc.setFont("times", "italic");
    doc.setFontSize(9);
    doc.setTextColor(111, 81, 56);
    doc.text(`Technologies: ${proj.technologies.join(", ")}`, marginX, y);
    y += 4.2;
    doc.setFont("times", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(41, 32, 24);
    const descLines = doc.splitTextToSize(proj.description, maxWidth);
    doc.text(descLines, marginX, y);
    y += descLines.length * 4.2 + 2;
    if (proj.liveUrl) {
      doc.setFont("times", "italic");
      doc.setFontSize(9);
      doc.setTextColor(73, 48, 33);
      doc.text(`Live: ${proj.liveUrl}`, marginX, y);
      y += 4.5;
    }
    y += 3;
  });

  addFooter("ii");

  // PAGE 4: Services, Teaching & Contact
  doc.addPage();
  paintParchmentPage();
  y = 24;

  doc.setFont("times", "bold");
  doc.setFontSize(13);
  doc.setTextColor(73, 48, 33);
  doc.text("CHAPTER VI — WHAT I CAN CREATE", marginX, y);
  y += 7;

  portfolioData.services.forEach((srv) => {
    doc.setFont("times", "bold");
    doc.setFontSize(10);
    doc.setTextColor(41, 32, 24);
    doc.text(`${srv.roman} ${srv.title}`, marginX, y);
    y += 4.2;
    doc.setFont("times", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(90, 66, 46);
    const lines = doc.splitTextToSize(srv.description, maxWidth - 4);
    doc.text(lines, marginX + 3, y);
    y += lines.length * 4.2 + 3;
  });

  y += 4;
  doc.setFont("times", "bold");
  doc.setFontSize(13);
  doc.setTextColor(73, 48, 33);
  doc.text("CHAPTER VII — THE ART OF TEACHING", marginX, y);
  y += 6;
  doc.setFont("times", "italic");
  doc.setFontSize(10.5);
  doc.setTextColor(41, 32, 24);
  doc.text(`"${portfolioData.teaching.quote}"`, marginX, y);
  y += 5.5;
  doc.setFont("times", "normal");
  doc.setFontSize(9.5);
  const teachLines = doc.splitTextToSize(
    portfolioData.teaching.philosophy,
    maxWidth
  );
  doc.text(teachLines, marginX, y);
  y += teachLines.length * 4.2 + 8;

  doc.setFont("times", "bold");
  doc.setFontSize(13);
  doc.setTextColor(73, 48, 33);
  doc.text("FINAL CHAPTER — CORRESPONDENCE", marginX, y);
  y += 6;
  doc.setFont("times", "normal");
  doc.setFontSize(10);
  doc.setTextColor(41, 32, 24);
  doc.text(`Email: ${portfolioData.contact.email}`, marginX, y);
  y += 5;
  if (portfolioData.contact.phone) {
    doc.text(`Phone: ${portfolioData.contact.phone}`, marginX, y);
    y += 5;
  }
  doc.text(`Website: ${portfolioData.contact.website}`, marginX, y);
  y += 5;
  doc.text(`GitHub: ${portfolioData.contact.github}`, marginX, y);
  y += 5;
  doc.text(`LinkedIn: ${portfolioData.contact.linkedin}`, marginX, y);
  y += 10;
  doc.setFont("times", "italic");
  doc.text(`"${portfolioData.contact.closingQuote}" — ${portfolioData.contact.signatureName}`, marginX, y);
  y += 7;
  doc.setDrawColor(73, 48, 33);
  doc.setLineWidth(0.35);
  doc.line(marginX, y, pageWidth - marginX, y);
  y += 6;
  doc.setFontSize(9.5);
  doc.setTextColor(90, 66, 46);
  doc.text(
    "Some books end when the ink dries; ours stays open — one idea, one line of code, and one shared lesson at a time.",
    marginX,
    y,
    { maxWidth }
  );

  addFooter("iii");

  doc.save("Sombit_Biswas_The_Story_of_Sombit.pdf");
}

"use strict";
const {
  Document, Packer, Paragraph, Table, TableRow, TableCell,
  TextRun, HeadingLevel, AlignmentType, BorderStyle,
  PageBreak, Header, Footer, PageNumber,
  WidthType, ShadingType, convertInchesToTwip,
  TableLayoutType, VerticalAlign,
} = require("docx");
const fs = require("fs");

// ─── CONSTANTS ────────────────────────────────────────────────────────────────
const FONT_BODY   = "Times New Roman";
const FONT_HEAD   = "Times New Roman";
const SZ_BODY     = 24;  // 12pt
const SZ_H1       = 32;  // 16pt
const SZ_H2       = 28;  // 14pt
const SZ_H3       = 26;  // 13pt
const SZ_TITLE    = 40;  // 20pt
const SZ_SMALL    = 20;  // 10pt
const PRIMARY     = "1F3864"; // dark navy
const ACCENT      = "2E74B5"; // blue
const LIGHT_GRAY  = "D9E1F2";
const WHITE       = "FFFFFF";

// ─── HELPER: Page Break ───────────────────────────────────────────────────────
const pageBreak = () =>
  new Paragraph({ children: [new TextRun({ text: "", size: SZ_BODY })], pageBreakBefore: true });

// ─── HELPER: Spacer ──────────────────────────────────────────────────────────
const spacer = (n = 1) =>
  Array.from({ length: n }, () =>
    new Paragraph({ children: [new TextRun({ text: "", size: SZ_BODY })] })
  );

// ─── HELPER: Chapter Heading ──────────────────────────────────────────────────
const chapterHeading = (text) =>
  new Paragraph({
    children: [new TextRun({ text, bold: true, size: SZ_H1, font: FONT_HEAD, color: PRIMARY })],
    heading: HeadingLevel.HEADING_1,
    alignment: AlignmentType.CENTER,
    spacing: { before: 240, after: 240 },
    border: { bottom: { color: ACCENT, space: 4, value: BorderStyle.SINGLE, size: 8 } },
  });

// ─── HELPER: Section Heading ─────────────────────────────────────────────────
const sectionHeading = (text) =>
  new Paragraph({
    children: [new TextRun({ text, bold: true, size: SZ_H2, font: FONT_HEAD, color: PRIMARY })],
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 200, after: 120 },
  });

// ─── HELPER: Sub-Section Heading ─────────────────────────────────────────────
const subSectionHeading = (text) =>
  new Paragraph({
    children: [new TextRun({ text, bold: true, size: SZ_H3, font: FONT_HEAD, color: ACCENT })],
    heading: HeadingLevel.HEADING_3,
    spacing: { before: 160, after: 80 },
  });

// ─── HELPER: Body Paragraph ──────────────────────────────────────────────────
const body = (text, opts = {}) =>
  new Paragraph({
    children: [new TextRun({ text, size: SZ_BODY, font: FONT_BODY, ...opts })],
    alignment: AlignmentType.JUSTIFIED,
    spacing: { before: 80, after: 80, line: 360, lineRule: "auto" },
  });

// ─── HELPER: Centered Paragraph ──────────────────────────────────────────────
const centeredPara = (text, opts = {}) =>
  new Paragraph({
    children: [new TextRun({ text, font: FONT_BODY, ...opts })],
    alignment: AlignmentType.CENTER,
    spacing: { before: 80, after: 80 },
  });

// ─── HELPER: Bullet Point ────────────────────────────────────────────────────
const bullet = (text) =>
  new Paragraph({
    children: [new TextRun({ text, size: SZ_BODY, font: FONT_BODY })],
    bullet: { level: 0 },
    spacing: { before: 60, after: 60 },
    alignment: AlignmentType.JUSTIFIED,
  });

// ─── HELPER: Figure Caption ──────────────────────────────────────────────────
const figCaption = (text) =>
  new Paragraph({
    children: [new TextRun({ text, bold: true, italics: true, size: SZ_SMALL, font: FONT_BODY })],
    alignment: AlignmentType.CENTER,
    spacing: { before: 60, after: 120 },
  });

// ─── HELPER: Table Caption ───────────────────────────────────────────────────
const tableCaption = (text) =>
  new Paragraph({
    children: [new TextRun({ text, bold: true, size: SZ_SMALL, font: FONT_BODY })],
    alignment: AlignmentType.CENTER,
    spacing: { before: 120, after: 60 },
  });

// ─── HELPER: Cell (header) ───────────────────────────────────────────────────
const hCell = (text, opts = {}) =>
  new TableCell({
    children: [
      new Paragraph({
        children: [new TextRun({ text, bold: true, size: SZ_SMALL, font: FONT_BODY, color: WHITE })],
        alignment: AlignmentType.CENTER,
        spacing: { before: 60, after: 60 },
      }),
    ],
    shading: { fill: PRIMARY, type: ShadingType.SOLID },
    verticalAlign: VerticalAlign.CENTER,
    margins: { top: 60, bottom: 60, left: 80, right: 80 },
    ...opts,
  });

// ─── HELPER: Cell (data) ─────────────────────────────────────────────────────
const dCell = (text, shade = false, center = false) =>
  new TableCell({
    children: [
      new Paragraph({
        children: [new TextRun({ text: String(text), size: SZ_SMALL, font: FONT_BODY })],
        alignment: center ? AlignmentType.CENTER : AlignmentType.LEFT,
        spacing: { before: 40, after: 40 },
      }),
    ],
    shading: shade ? { fill: LIGHT_GRAY, type: ShadingType.SOLID } : undefined,
    margins: { top: 40, bottom: 40, left: 80, right: 80 },
  });

// ─── HELPER: Simple Flow Table (vertical) ────────────────────────────────────
const flowChart = (steps, title) => {
  const rows = [];
  steps.forEach((step, i) => {
    const fill = i === 0 ? PRIMARY : i === steps.length - 1 ? ACCENT : LIGHT_GRAY;
    const textColor = (i === 0 || i === steps.length - 1) ? WHITE : "000000";
    rows.push(
      new TableRow({
        children: [
          new TableCell({
            children: [
              new Paragraph({
                children: [new TextRun({ text: step, bold: true, size: SZ_SMALL, font: FONT_BODY, color: textColor })],
                alignment: AlignmentType.CENTER,
                spacing: { before: 80, after: 80 },
              }),
            ],
            shading: { fill, type: ShadingType.SOLID },
            margins: { top: 60, bottom: 60, left: 120, right: 120 },
          }),
        ],
      })
    );
    if (i < steps.length - 1) {
      rows.push(
        new TableRow({
          children: [
            new TableCell({
              children: [
                new Paragraph({
                  children: [new TextRun({ text: "↓", size: 28, bold: true, color: ACCENT, font: "Arial" })],
                  alignment: AlignmentType.CENTER,
                }),
              ],
              borders: {
                top: { style: BorderStyle.NIL }, bottom: { style: BorderStyle.NIL },
                left: { style: BorderStyle.NIL }, right: { style: BorderStyle.NIL },
              },
              margins: { top: 20, bottom: 20 },
            }),
          ],
        })
      );
    }
  });
  return new Table({
    rows,
    width: { size: 60, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    alignment: AlignmentType.CENTER,
    margins: { top: 120, bottom: 120 },
  });
};

// ─── HELPER: Data Table ──────────────────────────────────────────────────────
const dataTable = (headers, rows) => {
  const colWidth = Math.floor(9000 / headers.length);
  return new Table({
    rows: [
      new TableRow({
        tableHeader: true,
        children: headers.map((h) => hCell(h, { width: { size: colWidth, type: WidthType.DXA } })),
      }),
      ...rows.map((row, ri) =>
        new TableRow({
          children: row.map((cell) => dCell(cell, ri % 2 === 1)),
        })
      ),
    ],
    width: { size: 100, type: WidthType.PERCENTAGE },
    margins: { top: 80, bottom: 80 },
  });
};

// ─────────────────────────────────────────────────────────────────────────────
//  DOCUMENT SECTIONS
// ─────────────────────────────────────────────────────────────────────────────

// ── COVER PAGE ────────────────────────────────────────────────────────────────
function buildCoverPage() {
  return [
    ...spacer(2),
    new Paragraph({
      children: [new TextRun({ text: "SIR PADAMPAT SINGHANIA UNIVERSITY", bold: true, size: 36, font: FONT_HEAD, color: PRIMARY })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 80 },
    }),
    centeredPara("Udaipur, Rajasthan — India", { size: SZ_BODY }),
    ...spacer(1),
    new Paragraph({
      children: [new TextRun({ text: "Department of Computer Science and Engineering", bold: true, size: 28, font: FONT_HEAD })],
      alignment: AlignmentType.CENTER,
    }),
    new Paragraph({
      children: [new TextRun({ text: "Bachelor of Technology (B.Tech) — Computer Science and Engineering", size: SZ_BODY, font: FONT_BODY })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 200 },
    }),
    new Paragraph({
      border: { top: { color: PRIMARY, size: 12, value: BorderStyle.SINGLE, space: 4 }, bottom: { color: PRIMARY, size: 12, value: BorderStyle.SINGLE, space: 4 } },
      children: [new TextRun({ text: "", size: SZ_BODY })],
      spacing: { before: 80, after: 80 },
    }),
    ...spacer(1),
    new Paragraph({
      children: [new TextRun({ text: "B.Tech Major Project Report", bold: true, size: 28, font: FONT_HEAD, color: ACCENT })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 80 },
    }),
    new Paragraph({
      children: [new TextRun({ text: "Academic Year 2025 – 2026", size: SZ_BODY, font: FONT_BODY })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 240 },
    }),
    new Paragraph({
      children: [new TextRun({ text: "EduPlus LMS", bold: true, size: SZ_TITLE, font: FONT_HEAD, color: PRIMARY })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 80 },
    }),
    new Paragraph({
      children: [new TextRun({ text: "A Full-Stack, Role-Based Learning Management System", bold: true, size: 28, font: FONT_HEAD, color: ACCENT })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 80 },
    }),
    new Paragraph({
      children: [new TextRun({ text: "Built with React.js (Vite) · Node.js · Express.js · MongoDB · JWT · Vercel", italics: true, size: SZ_BODY, font: FONT_BODY })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 300 },
    }),
    ...spacer(2),
    new Paragraph({
      children: [new TextRun({ text: "Submitted By", bold: true, size: SZ_BODY, font: FONT_HEAD })],
      alignment: AlignmentType.CENTER,
    }),
    new Paragraph({
      children: [new TextRun({ text: "KALTHI BHARATH SAGAR DORA", bold: true, size: 28, font: FONT_HEAD, color: PRIMARY })],
      alignment: AlignmentType.CENTER,
    }),
    new Paragraph({
      children: [new TextRun({ text: "Enrollment No: 23CS002826", size: SZ_BODY, font: FONT_BODY })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 160 },
    }),
    ...spacer(1),
    new Paragraph({
      children: [new TextRun({ text: "Under the Supervision of", bold: true, size: SZ_BODY, font: FONT_HEAD })],
      alignment: AlignmentType.CENTER,
    }),
    new Paragraph({
      children: [new TextRun({ text: "Mr. MANISH TIWARI", bold: true, size: 26, font: FONT_HEAD, color: ACCENT })],
      alignment: AlignmentType.CENTER,
    }),
    new Paragraph({
      children: [new TextRun({ text: "Assistant Professor, Department of CSE", size: SZ_BODY, font: FONT_BODY })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 160 },
    }),
    ...spacer(2),
    new Paragraph({
      children: [new TextRun({ text: "[TO BE PROVIDED: University Logo]", size: SZ_SMALL, font: FONT_BODY, color: "888888", italics: true })],
      alignment: AlignmentType.CENTER,
    }),
  ];
}

// ── DECLARATION ───────────────────────────────────────────────────────────────
function buildDeclaration() {
  return [
    pageBreak(),
    chapterHeading("DECLARATION"),
    ...spacer(1),
    body("I hereby declare that the project report entitled \"EduPlus LMS — A Full-Stack, Role-Based Learning Management System,\" submitted in partial fulfilment of the requirements for the award of the degree of Bachelor of Technology in Computer Science and Engineering at Sir Padampat Singhania University, Udaipur, is a bonafide record of original work carried out by me under the supervision of Mr. Manish Tiwari, Assistant Professor, Department of Computer Science and Engineering."),
    ...spacer(1),
    body("I further declare that:"),
    bullet("The work presented in this report has not been submitted, either in part or in full, to any other university or institution for any degree, diploma, or professional qualification."),
    bullet("The work is entirely original, and wherever information has been drawn from existing sources, it has been duly cited and acknowledged in the References section."),
    bullet("All technologies, frameworks, and tools referenced in this report have been used exclusively for the development of this project and for no other commercial purpose."),
    bullet("The project was independently developed, and all code and documentation represent my own intellectual effort under the guidance of the supervising faculty."),
    ...spacer(3),
    new Paragraph({
      children: [
        new TextRun({ text: "Place: Udaipur, Rajasthan", size: SZ_BODY, font: FONT_BODY }),
        new TextRun({ text: "\t\t\t", size: SZ_BODY }),
        new TextRun({ text: "Signature of Student", bold: true, size: SZ_BODY, font: FONT_BODY }),
      ],
      spacing: { before: 200 },
    }),
    new Paragraph({
      children: [
        new TextRun({ text: "Date: [TO BE PROVIDED]", size: SZ_BODY, font: FONT_BODY }),
        new TextRun({ text: "\t\t\t\t", size: SZ_BODY }),
        new TextRun({ text: "KALTHI BHARATH SAGAR DORA", bold: true, size: SZ_BODY, font: FONT_BODY }),
      ],
    }),
    new Paragraph({
      children: [
        new TextRun({ text: "", size: SZ_BODY }),
        new TextRun({ text: "\t\t\t\t", size: SZ_BODY }),
        new TextRun({ text: "Enroll. No: 23CS002826", size: SZ_BODY, font: FONT_BODY }),
      ],
    }),
  ];
}

// ── CERTIFICATE ───────────────────────────────────────────────────────────────
function buildCertificate() {
  return [
    pageBreak(),
    chapterHeading("CERTIFICATE"),
    ...spacer(1),
    body("This is to certify that the project report entitled \"EduPlus LMS — A Full-Stack, Role-Based Learning Management System\" submitted by KALTHI BHARATH SAGAR DORA (Enrollment No: 23CS002826) is a record of bonafide work carried out by the candidate in partial fulfilment of the requirements for the award of the degree of Bachelor of Technology in Computer Science and Engineering at Sir Padampat Singhania University, Udaipur, during the academic year 2025–2026."),
    ...spacer(1),
    body("The work presented in this report has been carried out under my direct supervision and guidance. To the best of my knowledge and belief, the results embodied in this report have not been submitted to any other university or institution for any degree or diploma."),
    ...spacer(3),
    new Paragraph({
      children: [
        new TextRun({ text: "Supervisor", bold: true, size: SZ_BODY, font: FONT_BODY }),
        new TextRun({ text: "\t\t\t\t\t", size: SZ_BODY }),
        new TextRun({ text: "Head of Department", bold: true, size: SZ_BODY, font: FONT_BODY }),
      ],
      spacing: { before: 200 },
    }),
    new Paragraph({
      children: [
        new TextRun({ text: "Mr. Manish Tiwari", size: SZ_BODY, font: FONT_BODY }),
        new TextRun({ text: "\t\t\t\t\t", size: SZ_BODY }),
        new TextRun({ text: "[TO BE PROVIDED]", size: SZ_BODY, font: FONT_BODY }),
      ],
    }),
    new Paragraph({
      children: [
        new TextRun({ text: "Assistant Professor, CSE", size: SZ_BODY, font: FONT_BODY }),
        new TextRun({ text: "\t\t\t\t", size: SZ_BODY }),
        new TextRun({ text: "Dept. of CSE, SPSU", size: SZ_BODY, font: FONT_BODY }),
      ],
    }),
    new Paragraph({
      children: [
        new TextRun({ text: "SPSU, Udaipur", size: SZ_BODY, font: FONT_BODY }),
      ],
      spacing: { after: 160 },
    }),
    ...spacer(2),
    centeredPara("Seal of the University", { bold: true, size: SZ_BODY }),
    centeredPara("[TO BE PROVIDED]", { italics: true, size: SZ_BODY, color: "888888" }),
  ];
}

// ── ACKNOWLEDGEMENT ──────────────────────────────────────────────────────────
function buildAcknowledgement() {
  return [
    pageBreak(),
    chapterHeading("ACKNOWLEDGEMENT"),
    ...spacer(1),
    body("The completion of this project and the preparation of this report have been made possible through the generous support and guidance of several individuals and institutions, to whom the author expresses sincere gratitude."),
    ...spacer(1),
    body("First and foremost, the author acknowledges the invaluable academic direction provided by Mr. Manish Tiwari, Assistant Professor, Department of Computer Science and Engineering, Sir Padampat Singhania University. His continuous encouragement, timely feedback, and technical insight were instrumental in shaping the architecture and scope of this system."),
    ...spacer(1),
    body("The author extends heartfelt thanks to the Head of the Department and faculty members of the Department of Computer Science and Engineering, SPSU, for providing the academic environment, computing infrastructure, and institutional support required for this undertaking."),
    ...spacer(1),
    body("The author also acknowledges the open-source communities behind React.js, Node.js, Express.js, MongoDB, Mongoose, Vite, Chart.js, and the numerous npm packages that formed the foundation of this project. Their contributions to the developer ecosystem have made modern full-stack development accessible and productive."),
    ...spacer(1),
    body("Gratitude is also due to the Vercel platform for providing free cloud deployment infrastructure, and to GitHub for enabling version control and remote code collaboration."),
    ...spacer(1),
    body("Finally, the author thanks family members and fellow students whose encouragement and feedback during the development and testing phases have been deeply appreciated."),
    ...spacer(3),
    new Paragraph({
      children: [new TextRun({ text: "KALTHI BHARATH SAGAR DORA", bold: true, size: SZ_BODY, font: FONT_BODY })],
      alignment: AlignmentType.RIGHT,
    }),
    new Paragraph({
      children: [new TextRun({ text: "Enrollment No: 23CS002826", size: SZ_BODY, font: FONT_BODY })],
      alignment: AlignmentType.RIGHT,
    }),
    new Paragraph({
      children: [new TextRun({ text: "B.Tech CSE, Batch 2023–2027", size: SZ_BODY, font: FONT_BODY })],
      alignment: AlignmentType.RIGHT,
    }),
  ];
}

// ── LIST OF ABBREVIATIONS ─────────────────────────────────────────────────────
function buildAbbreviations() {
  const abbrevs = [
    ["API", "Application Programming Interface"],
    ["CORS", "Cross-Origin Resource Sharing"],
    ["CRUD", "Create, Read, Update, Delete"],
    ["CSS", "Cascading Style Sheets"],
    ["CSE", "Computer Science and Engineering"],
    ["DB", "Database"],
    ["HTML", "HyperText Markup Language"],
    ["HTTP", "Hypertext Transfer Protocol"],
    ["JWT", "JSON Web Token"],
    ["LMS", "Learning Management System"],
    ["MERN", "MongoDB, Express.js, React.js, Node.js"],
    ["MVC", "Model-View-Controller"],
    ["NPM", "Node Package Manager"],
    ["ODM", "Object Document Mapper"],
    ["RBAC", "Role-Based Access Control"],
    ["REST", "Representational State Transfer"],
    ["SPA", "Single-Page Application"],
    ["SPSU", "Sir Padampat Singhania University"],
    ["UI", "User Interface"],
    ["URL", "Uniform Resource Locator"],
    ["UX", "User Experience"],
    ["VCS", "Version Control System"],
  ];
  return [
    pageBreak(),
    chapterHeading("LIST OF ABBREVIATIONS"),
    ...spacer(1),
    dataTable(["Abbreviation", "Description"], abbrevs),
  ];
}

// ── TABLE OF CONTENTS ─────────────────────────────────────────────────────────
function buildTOC() {
  const entries = [
    ["Declaration", "ii"],
    ["Certificate", "iii"],
    ["Acknowledgement", "iv"],
    ["Abstract", "v"],
    ["Table of Contents", "vi"],
    ["List of Tables", "vii"],
    ["List of Figures", "viii"],
    ["List of Abbreviations", "ix"],
    ["Chapter 1 — Introduction", "1"],
    ["  1.1  Background", "1"],
    ["  1.2  Problem Statement", "2"],
    ["  1.3  Motivation", "3"],
    ["  1.4  Objectives", "3"],
    ["  1.5  Scope of Work", "4"],
    ["  1.6  Project Limitations", "4"],
    ["  1.7  Overall System Workflow", "5"],
    ["Chapter 2 — Literature Review", "6"],
    ["  2.1  Existing Systems", "6"],
    ["  2.2  Existing Technologies and Approaches", "7"],
    ["  2.3  Related Research", "8"],
    ["  2.4  Comparison with Existing Systems", "8"],
    ["  2.5  Research and Technical Gap", "9"],
    ["  2.6  Proposed System Advantage", "9"],
    ["  2.7  Literature Review Summary", "10"],
    ["Chapter 3 — Organization / Tools & Technology Overview", "11"],
    ["  3.1  Institution Profile", "11"],
    ["  3.2  Project Role", "11"],
    ["  3.3  Project Overview", "12"],
    ["  3.4  Technology Stack", "12"],
    ["  3.5  Technology Selection Rationale", "13"],
    ["  3.6  Development Environment", "14"],
    ["  3.7  Software and Hardware Requirements", "14"],
    ["Chapter 4 — Methodology / System Design", "15"],
    ["  4.1  Proposed System", "15"],
    ["  4.2  System Architecture", "15"],
    ["  4.3  Data Flow Architecture", "16"],
    ["  4.4  Functional Modules", "17"],
    ["  4.5  Database Design", "18"],
    ["  4.6  ER Diagram Description", "19"],
    ["  4.7  API Architecture", "20"],
    ["  4.8  Core Algorithms", "21"],
    ["  4.9  Security Architecture", "22"],
    ["  4.10 Detailed Methodology", "22"],
    ["Chapter 5 — Implementation", "24"],
    ["  5.1  Development Environment and Tools", "24"],
    ["  5.2  Frontend Implementation", "24"],
    ["  5.3  Backend Implementation", "25"],
    ["  5.4  Database Implementation", "26"],
    ["  5.5  Authentication and Security", "27"],
    ["  5.6  API Implementation", "28"],
    ["  5.7  Important Modules", "28"],
    ["  5.8  Integration", "30"],
    ["  5.9  Deployment", "30"],
    ["  5.10 User Interface", "31"],
    ["Chapter 6 — Results and Discussion", "32"],
    ["  6.1  System Results", "32"],
    ["  6.2  Functional Results", "32"],
    ["  6.3  Performance Results", "33"],
    ["  6.4  Module-wise Results", "33"],
    ["  6.5  Comparison with Existing Systems", "34"],
    ["  6.6  Discussion", "35"],
    ["Chapter 7 — Testing & Verification", "36"],
    ["  7.1  Testing Strategy", "36"],
    ["  7.2  Unit Testing", "36"],
    ["  7.3  Integration Testing", "37"],
    ["  7.4  System Testing", "37"],
    ["  7.5  Security Testing", "37"],
    ["  7.6  Test Cases", "38"],
    ["  7.7  Testing Results and Limitations", "40"],
    ["Chapter 8 — Conclusion and Future Scope", "41"],
    ["  8.1  Conclusion", "41"],
    ["  8.2  Technical Learning Outcomes", "41"],
    ["  8.3  Project Limitations", "42"],
    ["  8.4  Future Scope", "42"],
    ["  8.5  Future Enhancement Roadmap", "43"],
    ["References", "44"],
    ["Annexure", "45"],
  ];
  return [
    pageBreak(),
    chapterHeading("TABLE OF CONTENTS"),
    ...spacer(1),
    ...entries.map(([title, pg]) =>
      new Paragraph({
        children: [
          new TextRun({ text: title, size: SZ_BODY, font: FONT_BODY, bold: title.startsWith("Chapter") }),
          new TextRun({ text: "\t", size: SZ_BODY }),
          new TextRun({ text: pg, size: SZ_BODY, font: FONT_BODY }),
        ],
        tabStops: [{ type: "right", position: 9000 }],
        spacing: { before: 40, after: 40 },
        border: { bottom: { color: "CCCCCC", size: 2, value: BorderStyle.SINGLE, space: 2 } },
      })
    ),
  ];
}

// ── LIST OF TABLES ────────────────────────────────────────────────────────────
function buildListOfTables() {
  const tables = [
    ["Table 1.1", "Project Objectives"],
    ["Table 1.2", "Scope and Delimitations"],
    ["Table 2.1", "Existing-System Comparison"],
    ["Table 3.1", "Technology Stack"],
    ["Table 3.2", "Technology Selection Rationale"],
    ["Table 4.1", "Functional Modules"],
    ["Table 4.2", "Relational Data Entities (MongoDB Models)"],
    ["Table 4.3", "Core System Algorithms"],
    ["Table 4.4", "REST API Endpoint Summary"],
    ["Table 4.5", "Role-Based Access Control Matrix"],
    ["Table 4.6", "Deployment Architecture"],
    ["Table 5.1", "Implementation and Audit Status"],
    ["Table 5.2", "RESTful API Interface Contracts"],
    ["Table 5.3", "Security Controls"],
    ["Table 6.1", "Operational Evaluation Summary"],
    ["Table 6.2", "Limitations of Evaluation"],
    ["Table 7.1", "Verification Strategy"],
    ["Table 7.2", "Test Cases"],
    ["Table 7.3", "Testing Evidence Status"],
  ];
  return [
    pageBreak(),
    chapterHeading("LIST OF TABLES"),
    ...spacer(1),
    ...tables.map(([num, title]) =>
      new Paragraph({
        children: [
          new TextRun({ text: `${num}  —  ${title}`, size: SZ_BODY, font: FONT_BODY }),
        ],
        spacing: { before: 60, after: 60 },
        border: { bottom: { color: "CCCCCC", size: 2, value: BorderStyle.SINGLE, space: 2 } },
      })
    ),
  ];
}

// ── LIST OF FIGURES ───────────────────────────────────────────────────────────
function buildListOfFigures() {
  const figs = [
    ["Figure 1.1", "Overall EduPlus LMS System Workflow"],
    ["Figure 3.1", "High-Level EduPlus Technology Ecosystem"],
    ["Figure 4.1", "EduPlus Three-Tier System Architecture"],
    ["Figure 4.2", "Authentication and Authorization Flow"],
    ["Figure 4.3", "Relational Entity-Relationship Flow"],
    ["Figure 4.4", "Student Progress Computation Flow"],
    ["Figure 4.5", "Quiz Auto-Grading and Answer Sanitization Flow"],
    ["Figure 4.6", "Certificate Auto-Generation Trigger Flow"],
    ["Figure 4.7", "Notification Dispatch Flow"],
    ["Figure 4.8", "Role-Based Access Control Middleware Flow"],
    ["Figure 4.9", "API Request-Response Processing Flow"],
    ["Figure 5.1", "Implementation Layer Architecture"],
    ["Figure 6.1", "Operational Evaluation Flow"],
    ["Figure 7.1", "Testing and Verification Workflow"],
  ];
  return [
    pageBreak(),
    chapterHeading("LIST OF FIGURES"),
    ...spacer(1),
    new Paragraph({
      children: [new TextRun({ text: "Note: All figures in this report are editable, table-based flowcharts or architecture diagrams. No photographic or screenshot images are included.", italics: true, size: SZ_SMALL, font: FONT_BODY })],
      spacing: { after: 120 },
    }),
    ...figs.map(([num, title]) =>
      new Paragraph({
        children: [
          new TextRun({ text: `${num}  —  ${title}`, size: SZ_BODY, font: FONT_BODY }),
        ],
        spacing: { before: 60, after: 60 },
        border: { bottom: { color: "CCCCCC", size: 2, value: BorderStyle.SINGLE, space: 2 } },
      })
    ),
  ];
}

// ── ABSTRACT ──────────────────────────────────────────────────────────────────
function buildAbstract() {
  return [
    pageBreak(),
    chapterHeading("ABSTRACT"),
    ...spacer(1),
    body("The proliferation of internet-enabled devices and broadband connectivity has fundamentally altered the delivery and management of academic education. Educational institutions increasingly require structured digital platforms that can consolidate course delivery, student assessment, faculty management, and institutional reporting into a single, cohesive system. Existing commercial platforms such as Moodle, Google Classroom, and Canvas address parts of this requirement but impose high infrastructure complexity, licensing constraints, and limited customisability."),
    ...spacer(1),
    body("This report presents EduPlus LMS — a complete, full-stack, role-based Learning Management System developed as a B.Tech Major Project at Sir Padampat Singhania University. The system is designed to serve three distinct user roles: Administrator, Teacher (Faculty), and Student — each supported by a dedicated, permission-controlled portal. The platform enables institutions to manage the complete academic lifecycle, from course creation and lesson delivery to student enrollment, assignment evaluation, quiz administration, progress tracking, and verifiable certificate generation."),
    ...spacer(1),
    body("EduPlus LMS is developed using the MERN-adjacent stack comprising React.js (with Vite) on the frontend, Node.js and Express.js on the backend, and MongoDB (with Mongoose ODM) as the database. Authentication is implemented using JSON Web Tokens (JWT) with password hashing via bcryptjs. Role-Based Access Control (RBAC) is enforced at every API endpoint through dedicated Express middleware. The quiz subsystem implements server-side answer sanitization, ensuring that correct answer keys are never transmitted to student clients. Progress tracking employs real-time percentage calculation, and certificate generation is automatically triggered when a student reaches 100% course completion."),
    ...spacer(1),
    body("The system comprises eleven MongoDB data models, twelve RESTful API route groups, and thirty-two frontend pages distributed across the three role-specific portals. Analytics dashboards utilizing Chart.js provide visual insights into user demographics, course distributions, and enrollment metrics. The application is deployed on the Vercel cloud platform — the frontend at eduplus-lms-frontend.vercel.app and the backend API at eduplus-lms-backend.vercel.app."),
    ...spacer(1),
    body("Verification testing confirmed that all primary modules — authentication, enrollment, progress computation, quiz auto-grading, certificate generation, and role-based access enforcement — operate in accordance with their specified functional requirements. The frontend successfully compiled 1,679 modules with zero errors during production build, and the database seed operation populated all eleven collections successfully."),
    ...spacer(1),
    body("EduPlus LMS demonstrates that a complete, production-quality learning management system can be designed and implemented independently by a student developer, using contemporary open-source web technologies, within the scope of a B.Tech Major Project. The system serves as a functional prototype suitable for institutional adoption, further customization, and academic demonstration."),
  ];
}

// ── CHAPTER 1 ─────────────────────────────────────────────────────────────────
function buildChapter1() {
  return [
    pageBreak(),
    chapterHeading("CHAPTER 1 — INTRODUCTION"),
    sectionHeading("1.1  Background"),
    body("The global education sector has undergone significant structural change over the last two decades, driven by the widespread availability of high-speed internet, mobile computing devices, and cloud-based software services. Traditional classroom instruction, while pedagogically proven, presents logistical challenges in scalability, accessibility for distributed learners, and administrative burden on educational institutions."),
    body("Learning Management Systems (LMS) emerged as a direct response to these challenges. An LMS is a software application that provides an integrated environment for the creation, delivery, management, and assessment of educational content. At its core, an LMS enables an institution to digitise its academic operations — from curriculum design and content delivery to student assessment and performance tracking."),
    body("Commercial LMS platforms such as Moodle (open-source, PHP-based), Google Classroom (proprietary, cloud-hosted), Canvas (Ruby on Rails), and Blackboard have established the functional baseline for what an LMS must support. However, these platforms tend to be architecturally complex, require substantial server infrastructure, impose significant licensing costs, and offer limited flexibility for custom academic workflows."),
    body("The emergence of the JavaScript full-stack ecosystem — particularly the MERN stack (MongoDB, Express.js, React.js, Node.js) — has made it feasible for individual developers or small teams to build complete, production-quality web applications that previously required large engineering organizations. This democratisation of web development technology motivates the construction of a custom LMS tailored to the specific needs of an academic institution."),
    ...spacer(1),
    sectionHeading("1.2  Problem Statement"),
    body("Despite the availability of commercial LMS platforms, several practical problems persist in their adoption, particularly in smaller institutions and in contexts where custom academic workflows are required:"),
    bullet("High infrastructure and licensing cost: Many established LMS platforms require dedicated server environments, database administrators, and paid licensing arrangements that are financially prohibitive for smaller institutions."),
    bullet("Rigidity of role models: Commercial LMS platforms often provide generalised role models that do not accurately reflect institution-specific hierarchies, leading to either under-utilised or over-privileged access controls."),
    bullet("Limited built-in assessment intelligence: Most platforms treat quiz grading as a plugin feature rather than a core system capability, and few enforce server-side answer sanitization to prevent client-side answer exposure."),
    bullet("Absence of verifiable certification: Automated certificate generation tied to course completion milestones — with public verifiability — is absent in many lightweight LMS options."),
    bullet("Developer inaccessibility: Proprietary platforms cannot be studied, modified, or extended by student developers, limiting their academic and research value."),
    body("EduPlus LMS is proposed as a solution to these problems: a from-scratch, open-architecture, full-stack LMS that implements all primary educational management features with clean, reviewable source code, modern deployment capabilities, and strict role-based security."),
    ...spacer(1),
    sectionHeading("1.3  Motivation"),
    body("The motivation for this project is twofold: academic and practical. Academically, the construction of a complete full-stack web application requires the integration of knowledge across multiple domains — database design, RESTful API development, client-side rendering, authentication cryptography, and cloud deployment — making it an ideal capstone for a B.Tech Computer Science programme."),
    body("Practically, the project addresses a real institutional need. Educational institutions that cannot afford or customise established platforms require an alternative that is lightweight, self-hosted or easily cloud-deployed, and structured around a clear, three-role model of administration, instruction, and learning. EduPlus LMS is designed to fulfil this need."),
    body("Additionally, the project provides a reference implementation of several important software engineering patterns including Role-Based Access Control (RBAC), JWT stateless authentication, server-side answer sanitization in quiz systems, automatic milestone-triggered event generation (certificate issuance), and real-time percentage computation — patterns that have broader applicability beyond the LMS domain."),
    ...spacer(1),
    sectionHeading("1.4  Objectives"),
    ...spacer(1),
    tableCaption("Table 1.1: Project Objectives"),
    dataTable(
      ["ID", "Objective", "Description", "Priority"],
      [
        ["O1", "Multi-Role Access Control", "Implement separate Admin, Teacher, and Student portals with distinct, enforced permissions at both API and UI levels.", "High"],
        ["O2", "Course & Curriculum Management", "Enable teachers to create, edit, publish, and delete courses with structured lesson hierarchies.", "High"],
        ["O3", "Student Enrollment & Progress", "Allow students to enroll in published courses and track lesson-level completion with real-time progress percentages.", "High"],
        ["O4", "Assignment & Submission System", "Support assignment creation by teachers, file/URL submission by students, and grading with feedback.", "High"],
        ["O5", "Automated Quiz Evaluation", "Implement server-side quiz grading with answer sanitization to prevent client-side answer exposure.", "High"],
        ["O6", "Certificate Generation", "Automatically generate unique, publicly verifiable completion certificates when a student reaches 100% course progress.", "Medium"],
        ["O7", "Analytics Dashboards", "Provide Chart.js-based visual analytics for Admin (system-wide), Teacher (course-level), and Student (personal) insights.", "Medium"],
        ["O8", "Notification System", "Deliver real-time alerts for enrollment confirmations, assignment releases, grade feedback, and certificate issuance.", "Medium"],
        ["O9", "Secure Authentication", "Implement JWT-based stateless authentication with bcrypt password hashing and environment-based secret management.", "High"],
        ["O10", "Cloud Deployment", "Deploy the full application on Vercel with separate frontend and backend services.", "Medium"],
      ]
    ),
    ...spacer(1),
    sectionHeading("1.5  Scope of Work"),
    ...spacer(1),
    tableCaption("Table 1.2: Scope and Delimitations"),
    dataTable(
      ["Dimension", "Scope (Included)", "Delimitation (Excluded)"],
      [
        ["User Roles", "Admin, Teacher, Student — three fully implemented portals", "Guest role, Institution-level multi-tenancy"],
        ["Course Management", "CRUD, publishing control, category/level/price metadata", "Video hosting infrastructure; external CDN integration"],
        ["Content Delivery", "Video URL embedding (YouTube/external), documentation links", "Native video streaming, downloadable offline content"],
        ["Assessment", "Assignments with grading, multi-choice quizzes with auto-grading", "Subjective AI grading, plagiarism detection"],
        ["Certification", "Auto-generated certificates with unique verifiable code", "Blockchain-based certificate validation"],
        ["Analytics", "Role-specific Chart.js dashboards", "Predictive learning analytics, AI-driven recommendations"],
        ["Notifications", "In-app notification feed with read/unread status", "Email notifications, push notifications"],
        ["Deployment", "Vercel PaaS for both frontend and backend", "Self-hosted institutional server, Docker containerisation"],
        ["Database", "Local MongoDB + Vercel + MongoDB Atlas (cloud)", "Relational SQL, multi-database federation"],
        ["Mobile Support", "Responsive CSS — usable on mobile browsers", "Native iOS/Android mobile application"],
      ]
    ),
    ...spacer(1),
    sectionHeading("1.6  Project Limitations"),
    bullet("Video files are not natively hosted within the system; lesson video content is delivered via embedded external URLs (e.g., YouTube). A native video CDN was outside the project scope."),
    bullet("Email notification delivery is not implemented. Notifications are limited to the in-app feed within the platform."),
    bullet("The quiz system supports multiple-choice format only. Essay-type, short-answer, or fill-in-the-blank question types are not included."),
    bullet("Automated formal unit-test frameworks (e.g., Jest, Mocha) were not configured. Testing was conducted through manual API interaction and browser-based functional verification."),
    bullet("The system does not yet support multi-institutional tenancy. A single deployment instance serves one institution's context."),
    bullet("File upload for assignments currently supports URL-based submission rather than direct binary file upload to a cloud storage bucket."),
    ...spacer(1),
    sectionHeading("1.7  Overall System Workflow"),
    ...spacer(1),
    flowChart([
      "User accesses EduPlus LMS via browser",
      "Authentication: Register / Login → JWT token issued",
      "Role resolved: Admin | Teacher | Student",
      "Admin: Manages users, courses, enrollments, reports",
      "Teacher: Authors courses, lessons, assignments, quizzes; grades submissions",
      "Student: Browses catalog, enrolls, watches lessons, marks progress",
      "Progress Engine: Lesson toggle → percentage recalculated",
      "Certificate Engine: 100% progress → unique certCode generated",
      "Analytics: Dashboards updated with Chart.js visualizations",
      "Notification: Events logged → user notification feed updated",
    ], "Figure 1.1"),
    figCaption("Figure 1.1: Overall EduPlus LMS System Workflow"),
  ];
}

// ── CHAPTER 2 ─────────────────────────────────────────────────────────────────
function buildChapter2() {
  return [
    pageBreak(),
    chapterHeading("CHAPTER 2 — LITERATURE REVIEW"),
    sectionHeading("2.1  Existing Systems"),
    body("Several Learning Management Systems have achieved widespread institutional adoption. This section surveys the most relevant existing platforms and identifies their architectural and functional characteristics."),
    subSectionHeading("2.1.1  Moodle"),
    body("Moodle (Modular Object-Oriented Dynamic Learning Environment) is an open-source LMS written in PHP and backed by a MySQL/PostgreSQL relational database. First released in 2002, it has become the most widely deployed LMS globally, with over 300 million registered users across 240 countries (Moodle, 2024). Moodle supports course management, quizzes, assignment submission, grade books, forums, and plugin-based certificate generation. However, Moodle's monolithic PHP architecture imposes significant server configuration overhead, and its user interface has historically been described as dated and non-intuitive for modern learners."),
    subSectionHeading("2.1.2  Google Classroom"),
    body("Google Classroom is a proprietary, cloud-hosted learning management tool offered as part of Google Workspace for Education. It provides a streamlined assignment distribution and grading workflow tightly integrated with Google Docs, Drive, and Meet. While its interface is clean and accessible, Google Classroom lacks a native quiz auto-grading system beyond Google Forms integration, has no built-in certificate generation, and offers limited programmatic API access for customisation."),
    subSectionHeading("2.1.3  Canvas LMS"),
    body("Canvas, developed by Instructure, is a commercial LMS built on Ruby on Rails. It offers comprehensive course management, SpeedGrader for assignments, quiz banks, and learning outcomes tracking. Canvas exposes a well-documented REST API and supports LTI (Learning Tools Interoperability) integration. However, its institutional licensing cost is a significant barrier for smaller organisations."),
    ...spacer(1),
    sectionHeading("2.2  Existing Technologies and Approaches"),
    body("From a technology perspective, existing LMS solutions employ three dominant architectural patterns:"),
    bullet("Monolithic PHP/MySQL (Moodle): Server-side rendering with tightly coupled database access. High reliability but poor developer experience and slow UI iteration."),
    bullet("Proprietary Cloud SaaS (Google Classroom, Blackboard): Managed infrastructure removes operational burden but eliminates customisability and imposes vendor lock-in."),
    bullet("Ruby on Rails / PostgreSQL (Canvas): MVC framework with RESTful API exposure. More modern than PHP monoliths but still reliant on relational database schemas that add rigidity."),
    body("Modern JavaScript full-stack frameworks (React + Node.js + MongoDB) have not yet been widely adopted in open-source LMS development, representing a technology gap that EduPlus LMS is positioned to address."),
    ...spacer(1),
    sectionHeading("2.3  Related Research"),
    body("No specific external research papers were provided by the student for this section. The literature review is therefore constructed from publicly documented characteristics of existing LMS platforms and industry-standard web development practices. Sections 2.4 through 2.7 are based on comparative technical analysis of the platforms described above. [TO BE PROVIDED: If the student wishes to include formal academic citations, paper titles, authors, and year of publication should be supplied for inclusion in the references section and this literature review table.]"),
    ...spacer(1),
    sectionHeading("2.4  Comparison with Existing Systems"),
    ...spacer(1),
    tableCaption("Table 2.1: Existing-System Comparison"),
    dataTable(
      ["Feature / Criterion", "Moodle", "Google Classroom", "Canvas LMS", "EduPlus LMS"],
      [
        ["License / Cost", "Open-source (free)", "Free (Google account)", "Commercial (paid)", "Open-source (free)"],
        ["Primary Technology", "PHP + MySQL", "Proprietary", "Ruby on Rails + PostgreSQL", "React + Node.js + MongoDB"],
        ["Multi-Role Support", "Yes", "Limited", "Yes", "Yes (Admin/Teacher/Student)"],
        ["Quiz System", "Plugin-based", "Google Forms only", "Native", "Native (auto-graded, server-side)"],
        ["Answer Sanitization", "Limited", "No", "Partial", "Fully implemented"],
        ["Certificate Generation", "Plugin required", "Not available", "Plugin required", "Built-in, auto-triggered"],
        ["Public Certificate Verification", "No", "No", "No", "Yes (unique certCode)"],
        ["REST API Exposure", "Partial", "Limited", "Comprehensive", "Comprehensive (12 route groups)"],
        ["Mobile Responsive UI", "Partially", "Yes", "Yes", "Yes (Vanilla CSS responsive)"],
        ["Analytics Dashboard", "Plugin", "Basic", "Native", "Native (Chart.js)"],
        ["Deployment Simplicity", "Complex (server required)", "Fully managed", "Complex", "Simple (Vercel)"],
        ["Open Customizability", "High (PHP)", "None", "Moderate (API)", "Full (MERN open source)"],
        ["In-App Notifications", "Plugin", "Limited", "Yes", "Yes (built-in)"],
      ]
    ),
    ...spacer(1),
    sectionHeading("2.5  Research and Technical Gap"),
    body("The comparative analysis presented in Table 2.1 reveals a consistent pattern: no existing open-source LMS combines a modern JavaScript full-stack architecture with built-in server-side quiz answer sanitization, automatic verifiable certificate generation, role-separated analytics dashboards, and simple cloud deployment in a single, cohesive application."),
    body("Moodle addresses breadth through plugins but sacrifices architectural modernity. Google Classroom prioritises simplicity at the expense of customisability. Canvas offers comprehensiveness but only to institutions that can afford its licensing. None of these platforms demonstrate the full-stack JavaScript development patterns that are increasingly dominant in professional web application development."),
    body("The specific technical gap filled by EduPlus LMS is the combination of: (a) server-side quiz answer sanitization to prevent client-side cheating; (b) automatic, milestone-triggered certificate generation with unique cryptographic identifiers; and (c) a deployable, open-source, JavaScript-based full-stack architecture that student developers can study, modify, and extend."),
    ...spacer(1),
    sectionHeading("2.6  Proposed System Advantage"),
    body("EduPlus LMS addresses the identified gaps through the following architectural and functional advantages:"),
    bullet("JavaScript Unification: A single programming language (JavaScript/Node.js) spans the full stack — browser, server, and database query layer — reducing cognitive overhead and accelerating development."),
    bullet("Schema Flexibility: MongoDB's document model allows the 11 data entities to evolve without the migration complexity of relational ALTER TABLE operations."),
    bullet("Security-first Quiz Design: Answer keys are never transmitted to student clients; evaluation is performed exclusively on the server, making client-side answer interception impossible."),
    bullet("Milestone-Triggered Automation: The progress engine automatically detects 100% lesson completion and triggers certificate generation and notification dispatch without requiring manual intervention."),
    bullet("Zero-Downtime Deployment: Vercel's edge network deploys the application globally with automatic TLS, without requiring student-managed server infrastructure."),
    ...spacer(1),
    sectionHeading("2.7  Literature Review Summary"),
    body("The literature review establishes that while mature LMS platforms exist, they are architecturally opaque to student developers and do not demonstrate modern JavaScript full-stack patterns. The technical gap — particularly the absence of server-side answer sanitization and built-in milestone-triggered certification in open-source solutions — justifies the development of EduPlus LMS as both a functional academic tool and a reference implementation for contemporary full-stack web engineering practices."),
  ];
}

// ── CHAPTER 3 ─────────────────────────────────────────────────────────────────
function buildChapter3() {
  return [
    pageBreak(),
    chapterHeading("CHAPTER 3 — ORGANIZATION / TOOLS & TECHNOLOGY OVERVIEW"),
    sectionHeading("3.1  Institution Profile"),
    body("Sir Padampat Singhania University (SPSU) is a private university located in Udaipur, Rajasthan, India. Established under the Rajasthan Private Universities Act, SPSU offers undergraduate, postgraduate, and doctoral programmes across disciplines including Engineering, Management, Science, Law, and Humanities. The Department of Computer Science and Engineering at SPSU offers a four-year B.Tech programme covering core computer science subjects including Data Structures, Algorithms, Database Management Systems, Operating Systems, Web Technologies, Software Engineering, and Machine Learning."),
    body("EduPlus LMS was developed as a Major Project submission for the B.Tech CSE programme (Batch 2023–2027) under the academic supervision of Mr. Manish Tiwari, Assistant Professor, Department of CSE, SPSU."),
    ...spacer(1),
    sectionHeading("3.2  Project / Internship Role"),
    body("The student, KALTHI BHARATH SAGAR DORA (Enrollment No: 23CS002826), served as the sole developer for this project, assuming responsibilities across the full software development lifecycle:"),
    bullet("Requirements analysis and feature specification"),
    bullet("Database schema design (11 MongoDB models)"),
    bullet("Backend API design and implementation (Node.js, Express.js, 12 route groups)"),
    bullet("Frontend component architecture and implementation (React.js, Vite, 32 pages)"),
    bullet("Authentication and security implementation (JWT, bcryptjs, RBAC middleware)"),
    bullet("Database seeding and test data population"),
    bullet("Cloud deployment configuration and execution (Vercel)"),
    bullet("Documentation and academic report preparation"),
    ...spacer(1),
    sectionHeading("3.3  Project Overview"),
    body("EduPlus LMS is a web-based Learning Management System that provides three role-specific portals: an Administrator portal for institutional management, a Teacher portal for curriculum authoring and student evaluation, and a Student portal for course consumption and assessment participation. The system is accessible via any modern web browser and is responsive across desktop, tablet, and mobile screen sizes."),
    body("The system is structured as a decoupled Single-Page Application (SPA) frontend communicating with a RESTful backend API. All data is persisted in a MongoDB database. Authentication state is maintained through JWT tokens stored in the browser's localStorage."),
    ...spacer(1),
    sectionHeading("3.4  Technology Stack"),
    ...spacer(1),
    tableCaption("Table 3.1: Technology Stack"),
    dataTable(
      ["Layer", "Technology", "Version", "Purpose"],
      [
        ["Frontend", "React.js", "18.x", "Component-based declarative UI framework"],
        ["Frontend Build", "Vite", "6.x", "Fast development server, HMR, and production bundler"],
        ["Client Routing", "React Router DOM", "6.x", "Client-side SPA routing with nested routes"],
        ["HTTP Client", "Axios", "Latest", "API communication with JWT interceptors"],
        ["UI Icons", "Lucide React", "Latest", "SVG-based scalable icon system"],
        ["Data Visualization", "Chart.js + React-ChartJS-2", "Latest", "Analytics dashboard charts (Bar, Doughnut)"],
        ["Backend Runtime", "Node.js", "24.x", "Server-side JavaScript runtime"],
        ["Web Framework", "Express.js", "4.x", "RESTful API routing and middleware"],
        ["Database", "MongoDB", "7.x", "NoSQL document-oriented database"],
        ["ODM", "Mongoose", "Latest", "MongoDB schema definition, validation, and query"],
        ["Authentication", "JWT (jsonwebtoken)", "Latest", "Stateless token-based authentication"],
        ["Password Hashing", "bcryptjs", "Latest", "Cryptographic password hashing (10 rounds)"],
        ["File Handling", "Multer", "Latest", "Multipart form-data and file upload middleware"],
        ["HTTP Logging", "Morgan", "Latest", "Structured HTTP request logging"],
        ["Config Management", "dotenv", "Latest", "Environment variable loading from .env"],
        ["CORS Policy", "cors", "Latest", "Cross-origin resource sharing configuration"],
        ["Deployment", "Vercel", "Latest", "Cloud PaaS for frontend and backend"],
        ["Version Control", "Git + GitHub", "Latest", "Source code management"],
        ["CSS Styling", "Vanilla CSS", "—", "Custom responsive design system with CSS variables"],
      ]
    ),
    ...spacer(1),
    sectionHeading("3.5  Technology Selection Rationale"),
    ...spacer(1),
    tableCaption("Table 3.2: Technology Selection Rationale"),
    dataTable(
      ["Technology", "Rationale for Selection", "Alternative Considered"],
      [
        ["React.js", "Industry-dominant component model, large ecosystem, strong support for SPA routing and state management.", "Vue.js, Angular"],
        ["Vite", "Significantly faster build times than Webpack-based Create React App; native ES module support.", "Create React App, Webpack"],
        ["Node.js", "JavaScript on the backend enables full-stack JS unification, large npm ecosystem, non-blocking I/O.", "Python/Flask, Java Spring"],
        ["Express.js", "Minimal, unopinionated framework that provides routing, middleware, and request lifecycle control.", "Fastify, Koa, NestJS"],
        ["MongoDB", "Schema-flexible document model suits evolving LMS data (nested quiz questions, progress arrays). No migration complexity.", "PostgreSQL, MySQL"],
        ["Mongoose", "Provides schema definition, type enforcement, pre-save hooks (bcrypt), and virtual fields on top of MongoDB driver.", "Raw MongoDB driver"],
        ["JWT", "Stateless tokens reduce server-side session storage overhead; supports distributed deployment.", "Express sessions, cookie-based auth"],
        ["bcryptjs", "Industry-standard adaptive password hashing with configurable cost factor (10 rounds).", "argon2, SHA-256 (insecure)"],
        ["Chart.js", "Lightweight, canvas-based chart library with React wrapper; supports Bar, Line, Doughnut types.", "D3.js (over-complex), Recharts"],
        ["Vercel", "Zero-configuration deployment for both Node.js (serverless) and Vite React; free tier sufficient for project scope.", "Heroku, Render, Netlify"],
      ]
    ),
    ...spacer(1),
    sectionHeading("3.6  Development Environment"),
    bullet("IDE: Visual Studio Code with ESLint and Prettier extensions"),
    bullet("Operating System: Windows 11"),
    bullet("Package Manager: npm (Node Package Manager)"),
    bullet("API Testing: Postman-compatible REST API design; manual testing via browser and HTTP clients"),
    bullet("Version Control: Git (local) + GitHub remote repository (https://github.com/bharath7-tech/Edu-Plus)"),
    bullet("Browser DevTools: Chrome DevTools for network inspection, localStorage management, and console debugging"),
    bullet("Database Client: MongoDB Compass (local schema browsing)"),
    ...spacer(1),
    sectionHeading("3.7  Software and Hardware Requirements"),
    subSectionHeading("Minimum Software Requirements (Development)"),
    bullet("Node.js: v18.0.0 or higher"),
    bullet("MongoDB: v6.0 or higher (local) or MongoDB Atlas (cloud)"),
    bullet("npm: v9.0.0 or higher"),
    bullet("Modern web browser: Chrome 110+, Firefox 110+, Edge 110+"),
    subSectionHeading("Minimum Hardware Requirements (Development)"),
    bullet("Processor: Intel Core i5 or equivalent (4 cores)"),
    bullet("RAM: 8 GB minimum, 16 GB recommended"),
    bullet("Storage: 5 GB free disk space (for project files and node_modules)"),
    bullet("Network: Internet connection for npm package installation and Vercel deployment"),
    subSectionHeading("Production Runtime Requirements"),
    bullet("Frontend: Vercel edge network (automatically managed; no user-side configuration)"),
    bullet("Backend: Vercel serverless Node.js runtime (automatically managed)"),
    bullet("Database: MongoDB Atlas M0 (free tier) with 512 MB storage, suitable for institutional prototype"),
    ...spacer(1),
    flowChart([
      "Developer Workstation (Windows, Node.js, VS Code)",
      "Git push → GitHub Repository (bharath7-tech/Edu-Plus)",
      "Vercel CI: Frontend Build (Vite, React.js) → eduplus-lms-frontend.vercel.app",
      "Vercel CI: Backend Build (Node.js, Express.js) → eduplus-lms-backend.vercel.app",
      "MongoDB Atlas (Cloud Database, 11 Collections)",
      "End User Browser → SPA loads → API calls via Axios → MongoDB data",
    ], "Figure 3.1"),
    figCaption("Figure 3.1: High-Level EduPlus Technology Ecosystem"),
  ];
}

// ── CHAPTER 4 ─────────────────────────────────────────────────────────────────
function buildChapter4() {
  return [
    pageBreak(),
    chapterHeading("CHAPTER 4 — METHODOLOGY / SYSTEM DESIGN"),
    sectionHeading("4.1  Proposed System"),
    body("EduPlus LMS is designed as a three-tier, decoupled web application. The presentation tier consists of a React.js Single-Page Application compiled using Vite, served from a Vercel CDN edge network. The logic tier is a Node.js/Express.js RESTful API server deployed on Vercel's serverless Node.js runtime. The data tier is a MongoDB database hosted on MongoDB Atlas. These three tiers communicate exclusively through HTTP-based API calls, enabling independent scaling, deployment, and versioning of each layer."),
    body("The system enforces Role-Based Access Control at every API boundary. Each request to a protected endpoint is validated through a two-middleware chain: the authentication middleware (protect) extracts and verifies the JWT Bearer token and populates req.user; the authorisation middleware (authorize) compares req.user.role against the list of permitted roles for that endpoint and returns a 403 Forbidden response for unauthorised access."),
    ...spacer(1),
    sectionHeading("4.2  System Architecture"),
    ...spacer(1),
    flowChart([
      "PRESENTATION TIER: React.js SPA (Vite) — 32 Pages, Axios HTTP Client, AuthContext (JWT)",
      "COMMUNICATION: HTTPS REST API Calls | Authorization: Bearer <JWT>",
      "LOGIC TIER: Node.js + Express.js | 12 Route Groups | JWT Middleware | RBAC Middleware",
      "CONTROLLER LAYER: 12 Controllers | Business Logic | Data Validation | Error Handling",
      "DATA ACCESS: Mongoose ODM | Schema Validation | Pre-save Hooks | Compound Indexes",
      "DATA TIER: MongoDB | 11 Collections | Document Model | Compound Unique Indexes",
    ], "Figure 4.1"),
    figCaption("Figure 4.1: EduPlus Three-Tier System Architecture"),
    ...spacer(1),
    sectionHeading("4.3  Data Flow Architecture"),
    body("Every client request follows a deterministic pipeline from the browser through the API to the database and back. The pipeline is instrumented with Morgan HTTP logging at the Express layer, centralized error handling at the response layer, and Axios response interceptors at the client layer."),
    ...spacer(1),
    flowChart([
      "Client: User action triggers Axios API call with JWT Bearer token",
      "Vercel Edge: Routes request to Express.js serverless function",
      "authMiddleware (protect): Decodes JWT → populates req.user",
      "roleMiddleware (authorize): Validates req.user.role against allowed roles",
      "Route Handler: Dispatches to appropriate Controller function",
      "Controller: Validates input → executes Mongoose query → applies business logic",
      "Mongoose ODM: Translates query to MongoDB wire protocol",
      "MongoDB: Returns document(s) or acknowledgement",
      "Controller: Constructs {success, data} JSON response",
      "Client: Axios receives response → React state updated → UI re-renders",
    ], "Figure 4.2"),
    figCaption("Figure 4.2: Authentication and Authorization Flow"),
    ...spacer(1),
    sectionHeading("4.4  Functional Modules"),
    ...spacer(1),
    tableCaption("Table 4.1: Functional Modules"),
    dataTable(
      ["Module", "Sub-Modules", "User Roles", "Controller", "Status"],
      [
        ["Authentication", "Register, Login, Get Profile, Update Profile, Change Password", "All", "authController.js", "Implemented"],
        ["User Management", "CRUD operations, Role assignment, User list with filters", "Admin", "userController.js", "Implemented"],
        ["Course Management", "Create, Read, Update, Delete, Search, Filter, Publish toggle", "Teacher/Admin", "courseController.js", "Implemented"],
        ["Lesson Management", "Add lesson, Edit lesson, Delete lesson, Order management", "Teacher/Admin", "lessonController.js", "Implemented"],
        ["Enrollment System", "Enroll, Duplicate prevention, Enrollment roster, Admin delete", "Student/Admin", "enrollmentController.js", "Implemented"],
        ["Progress Tracking", "Toggle lesson complete, Percentage calculation, Progress fetch", "Student", "progressController.js", "Implemented"],
        ["Assignment System", "Create assignment, Due dates, Marks, Notifications on create", "Teacher/Admin", "assignmentController.js", "Implemented"],
        ["Submission System", "Student submit, Teacher grade + feedback, Status tracking", "Student/Teacher", "submissionController.js", "Implemented"],
        ["Quiz System", "Create quiz, Answer sanitization on student fetch, Submit, Auto-grade, Results", "Teacher/Student", "quizController.js", "Implemented"],
        ["Certificate System", "Auto-generate on 100%, Unique certCode, Public verification", "Student (auto)", "certificateController.js", "Implemented"],
        ["Notification System", "Create on events, List feed, Mark read, Unread count badge", "All", "notificationController.js", "Implemented"],
        ["Analytics / Reports", "Admin system stats, Teacher course stats, Student personal stats", "All (role-specific)", "reportController.js", "Implemented"],
      ]
    ),
    ...spacer(1),
    sectionHeading("4.5  Database Design"),
    body("EduPlus LMS employs a MongoDB document database organised into eleven collections, each governed by a Mongoose schema with strict type enforcement, required field validation, reference population (populate), and compound unique indexes where business rules demand uniqueness constraints across multiple fields."),
    ...spacer(1),
    tableCaption("Table 4.2: Relational Data Entities (MongoDB Models)"),
    dataTable(
      ["Model / Collection", "Key Fields", "References", "Unique Index"],
      [
        ["User", "name, email, password(hashed), role, phone, bio, profileImage, createdAt", "—", "email"],
        ["Course", "title, description, category, level, price, thumbnail, published, createdAt", "teacher → User", "—"],
        ["Lesson", "title, content, videoUrl, documentUrl, order", "course → Course", "—"],
        ["Enrollment", "enrolledAt, completed", "student → User, course → Course", "(student, course)"],
        ["Progress", "completedLessons[], percentage", "student → User, course → Course", "(student, course)"],
        ["Assignment", "title, description, dueDate, totalMarks", "course → Course, teacher → User", "—"],
        ["Submission", "fileUrl, textContent, marks, feedback, status, submittedAt", "student → User, assignment → Assignment", "(student, assignment)"],
        ["Quiz", "title, description, timeLimitMinutes, totalMarks, questions[]", "course → Course", "—"],
        ["QuizResult", "score, totalMarks, percentage, answers[], completedAt", "student → User, quiz → Quiz", "(student, quiz)"],
        ["Notification", "message, type, isRead, createdAt", "user → User", "—"],
        ["Certificate", "certCode (LMS-CERT-XXXXX), issuedAt", "student → User, course → Course", "certCode"],
      ]
    ),
    ...spacer(1),
    sectionHeading("4.6  ER Diagram Description"),
    body("The following table-based diagram illustrates the primary entity relationships within EduPlus LMS. Relationships are expressed as referential links (MongoDB ObjectId references) rather than relational foreign keys, following the MongoDB document model."),
    ...spacer(1),
    flowChart([
      "USER (Admin | Teacher | Student)",
      "↓ Teacher creates → COURSE → contains → LESSON(s)",
      "↓ Student triggers → ENROLLMENT (unique: student × course)",
      "↓ Enrollment enables → PROGRESS (tracks completedLessons[])",
      "↓ Progress = 100% triggers → CERTIFICATE (unique certCode)",
      "↓ Teacher creates → ASSIGNMENT for COURSE",
      "↓ Student submits → SUBMISSION (unique: student × assignment)",
      "↓ Teacher grades SUBMISSION → marks + feedback",
      "↓ Teacher creates → QUIZ for COURSE (with answer keys)",
      "↓ Student submits → QUIZ RESULT (unique: student × quiz)",
      "↓ Events generate → NOTIFICATION for USER",
    ], "Figure 4.3"),
    figCaption("Figure 4.3: Relational Entity-Relationship Flow"),
    ...spacer(1),
    sectionHeading("4.7  API Architecture"),
    body("The backend exposes twelve RESTful API route groups, each mounted at a dedicated base path on the Express application. Each route group is governed by authentication and authorisation middleware applied at the route level rather than globally, enabling fine-grained per-endpoint access control."),
    ...spacer(1),
    tableCaption("Table 4.4: REST API Endpoint Summary"),
    dataTable(
      ["Route Group", "Base Path", "Key Endpoints", "Access Level"],
      [
        ["Auth", "/api/auth", "POST /register, POST /login, GET /me, PUT /profile, PUT /change-password", "Public / Private"],
        ["Users", "/api/users", "GET /, POST /, GET /:id, PUT /:id, PUT /:id/role, DELETE /:id", "Admin only"],
        ["Courses", "/api/courses", "GET /, POST /, GET /:id, PUT /:id, DELETE /:id, GET /teacher/my-courses", "Public / Teacher / Admin"],
        ["Lessons", "/api/lessons", "GET /course/:courseId, POST /, PUT /:id, DELETE /:id", "Enrolled Student / Teacher"],
        ["Enrollments", "/api/enrollments", "POST /, GET /my-courses, GET /check/:courseId, GET /course/:id", "Student / Admin / Teacher"],
        ["Progress", "/api/progress", "GET /course/:courseId, POST /toggle-lesson", "Student"],
        ["Assignments", "/api/assignments", "GET /course/:id, POST /, PUT /:id, DELETE /:id", "Mixed"],
        ["Submissions", "/api/submissions", "POST /, GET /assignment/:id, GET /my-submissions, PUT /:id/grade", "Student / Teacher"],
        ["Quizzes", "/api/quizzes", "GET /course/:id, POST /, PUT /:id, DELETE /:id, POST /:id/submit, GET /results/...", "Mixed"],
        ["Notifications", "/api/notifications", "GET /, PUT /:id/read, GET /unread-count", "Authenticated"],
        ["Certificates", "/api/certificates", "GET /student/my-certificates, GET /:id, GET /verify/:certCode", "Student / Public"],
        ["Reports", "/api/reports", "GET /admin-stats, GET /teacher-stats, GET /student-stats", "Role-specific"],
      ]
    ),
    ...spacer(1),
    sectionHeading("4.8  Core Algorithms"),
    body("EduPlus LMS implements several key algorithms that constitute the system's intelligence layer."),
    ...spacer(1),
    tableCaption("Table 4.3: Core System Algorithms"),
    dataTable(
      ["Algorithm", "Module", "Logic / Formula", "Trigger Event"],
      [
        ["Progress Percentage", "progressController.js", "percentage = (completedLessons.length / totalLessons) × 100", "Student toggles a lesson complete/incomplete"],
        ["Certificate Trigger", "progressController.js", "if (newPercentage === 100) → generate Certificate + Notification", "Progress reaches 100%"],
        ["Quiz Auto-Grading", "quizController.js", "score = Σ(studentAnswer === correctAnswer ? question.marks : 0); percentage = (score / totalMarks) × 100", "Student submits quiz answers"],
        ["Answer Sanitization", "quizController.js", "For student role: questions.forEach(q => delete q.correctAnswer)", "Student GET /api/quizzes/:id"],
        ["Password Hashing", "User.js (Mongoose pre-save)", "hash = bcrypt.hash(plaintextPassword, 10)", "User registration / password change"],
        ["JWT Generation", "generateToken.js", "jwt.sign({id: user._id, role: user.role}, JWT_SECRET, {expiresIn: '30d'})", "Successful login / registration"],
        ["Unique CertCode Generation", "certificateController.js", "certCode = 'LMS-CERT-' + crypto.randomBytes(4).toString('hex').toUpperCase()", "Certificate auto-generation"],
        ["Duplicate Enrollment Prevention", "enrollmentController.js", "Mongoose compound unique index on {student, course} → duplicate key error → 400 response", "Student attempts second enrollment"],
      ]
    ),
    ...spacer(1),
    body("The progress percentage algorithm is illustrated in the following flowchart:"),
    flowChart([
      "Student clicks Lesson checkbox (Complete / Incomplete)",
      "POST /api/progress/toggle-lesson {courseId, lessonId}",
      "progressController: Find/create Progress document for (student, course)",
      "Check: lessonId in completedLessons[]?",
      "YES → Remove lessonId (mark incomplete) | NO → Add lessonId (mark complete)",
      "Fetch total lesson count for course from Lesson collection",
      "Calculate: percentage = (completedLessons.length / totalLessons) × 100",
      "Save Progress document",
      "if (percentage === 100) → Trigger Certificate Generation Flow",
      "Return updated Progress {completedLessons, percentage} to client",
    ], "Figure 4.4"),
    figCaption("Figure 4.4: Student Progress Computation Flow"),
    ...spacer(1),
    body("The quiz answer sanitization and auto-grading flow is illustrated below:"),
    flowChart([
      "Teacher creates Quiz with questions[] including correctAnswer per question",
      "Quiz stored in MongoDB with correctAnswer fields intact",
      "Student requests GET /api/quizzes/:id",
      "quizController detects req.user.role === 'student'",
      "Server strips correctAnswer from each question before sending response",
      "Student submits answers: POST /api/quizzes/:id/submit {answers:[]}",
      "Server fetches Quiz WITH correctAnswer (from DB, not from client)",
      "For each question: compare student answer to correctAnswer → award marks",
      "Calculate: score = Σ(awarded marks); percentage = score/totalMarks × 100",
      "Save QuizResult document → Return {score, percentage, breakdown} to student",
    ], "Figure 4.5"),
    figCaption("Figure 4.5: Quiz Auto-Grading and Answer Sanitization Flow"),
    ...spacer(1),
    sectionHeading("4.9  Security Architecture"),
    body("EduPlus LMS implements a defence-in-depth security model at multiple layers of the application stack."),
    ...spacer(1),
    tableCaption("Table 4.6: Deployment Architecture"),
    dataTable(
      ["Security Layer", "Mechanism", "Implementation", "Status"],
      [
        ["Password Storage", "Adaptive bcrypt hashing (10 rounds)", "bcryptjs pre-save hook on User model", "Implemented"],
        ["Authentication Tokens", "JWT Bearer tokens (30-day expiry)", "jsonwebtoken, stored in localStorage", "Implemented"],
        ["API Authentication", "Authorization: Bearer <token> header verification", "authMiddleware.js (protect function)", "Implemented"],
        ["Role Enforcement", "Role comparison at each protected route", "roleMiddleware.js (authorize function)", "Implemented"],
        ["Quiz Answer Protection", "correctAnswer stripped from student API responses", "quizController.js sanitization", "Implemented"],
        ["CORS Policy", "Configured cross-origin resource sharing", "cors npm package in server.js", "Implemented"],
        ["Env Secret Management", "Secrets in .env, excluded from Git", "dotenv + .gitignore", "Implemented"],
        ["Error Information Leakage", "Centralized error handler returns generic messages in production", "errorMiddleware.js", "Implemented"],
        ["Duplicate Business Logic", "Compound unique MongoDB indexes prevent invalid duplicates", "Mongoose schema definition", "Implemented"],
      ]
    ),
    ...spacer(1),
    tableCaption("Table 4.5: Role-Based Access Control Matrix"),
    dataTable(
      ["Feature / Endpoint Category", "Admin", "Teacher", "Student", "Public"],
      [
        ["View all users", "✓", "✗", "✗", "✗"],
        ["Create / edit / delete any user", "✓", "✗", "✗", "✗"],
        ["Change user role", "✓", "✗", "✗", "✗"],
        ["Create / publish / delete any course", "✓", "Own only", "✗", "✗"],
        ["Add / edit / delete lessons", "✓", "Own courses only", "✗", "✗"],
        ["Create assignments and quizzes", "✓", "Own courses only", "✗", "✗"],
        ["Grade student submissions", "✓", "Own courses only", "✗", "✗"],
        ["Enroll in courses", "✗", "✗", "✓", "✗"],
        ["Submit assignments", "✗", "✗", "✓", "✗"],
        ["Take quizzes", "✗", "✗", "✓", "✗"],
        ["View own progress and certificates", "✗", "✗", "✓", "✗"],
        ["View system-wide analytics", "✓", "✗", "✗", "✗"],
        ["View course-level analytics", "✓", "Own courses", "✗", "✗"],
        ["Verify certificate by certCode", "✓", "✓", "✓", "✓"],
        ["Browse published courses", "✓", "✓", "✓", "✓"],
      ]
    ),
    ...spacer(1),
    sectionHeading("4.10  Detailed Methodology"),
    body("The development methodology followed an iterative Agile approach, divided into functional sprints:"),
    bullet("Sprint 1: Project scaffolding — backend Express server, MongoDB connection, environment configuration, and User model with bcrypt authentication."),
    bullet("Sprint 2: Core models — Course, Lesson, Enrollment, Progress schemas with Mongoose validation and compound indexes."),
    bullet("Sprint 3: Assessment models — Assignment, Submission, Quiz, QuizResult, Certificate, Notification schemas."),
    bullet("Sprint 4: Controller implementation — 12 controllers covering all business logic including progress percentage computation and certificate trigger."),
    bullet("Sprint 5: Route definitions — 12 Express route files with authentication and role middleware applied per route."),
    bullet("Sprint 6: Frontend setup — Vite React project, AuthContext, Axios API client with JWT interceptors, Sidebar, Navbar, reusable components."),
    bullet("Sprint 7: Student portal — Dashboard, enrolled courses, lesson player (CourseLearn.jsx), assignment submission, quiz taking, results, certificates."),
    bullet("Sprint 8: Teacher portal — Dashboard, course editor, lesson manager, assignment manager, submissions grading, quiz builder, student roster."),
    bullet("Sprint 9: Admin portal — Dashboard with Chart.js, user management (CRUD + role switch), course catalog, enrollment registry, reports."),
    bullet("Sprint 10: Database seeding, production build, Vercel deployment, and documentation."),
  ];
}

// ── CHAPTER 5 ─────────────────────────────────────────────────────────────────
function buildChapter5() {
  return [
    pageBreak(),
    chapterHeading("CHAPTER 5 — IMPLEMENTATION"),
    sectionHeading("5.1  Development Environment and Tools"),
    body("Development was conducted on a Windows 11 workstation using Visual Studio Code as the primary IDE. Node.js v24.x was used for both backend execution and frontend build tooling. The npm package manager was used for dependency management across both projects. Git was used for version control with commits pushed to a GitHub repository at https://github.com/bharath7-tech/Edu-Plus."),
    ...spacer(1),
    sectionHeading("5.2  Frontend Implementation"),
    body("The frontend is implemented as a React 18 Single-Page Application bootstrapped using Vite 6. The application is organised into three principal directory groups within src/:"),
    bullet("components/ — 12 reusable UI components including Navbar, Footer, Sidebar, DashboardHeader, CourseCard, ProgressBar, Modal, Alert, LoadingSpinner, EmptyState, StatCard, and ProtectedRoute."),
    bullet("pages/ — 32 pages distributed across public routes, student portal (6 pages), teacher portal (8 pages), and admin portal (5 pages)."),
    bullet("services/api.js — A centralised Axios instance configured with a base URL from the VITE_API_URL environment variable and a request interceptor that automatically attaches the JWT Bearer token from localStorage to every outgoing request."),
    bullet("context/AuthContext.jsx — A React Context provider that manages authenticated user state, persists the JWT token and user object to localStorage, exposes login(), logout(), and register() methods, and provides role-helper functions (isAdmin(), isTeacher(), isStudent())."),
    body("The design system is implemented in a single index.css file using CSS custom properties (variables) for a consistent colour palette, typography scale, spacing units, border radii, and shadow depths. The layout system uses CSS flexbox and grid for responsive arrangement across viewport sizes."),
    body("Page routing is handled by React Router DOM v6 using nested route structures. Protected routes are wrapped in a ProtectedRoute component that verifies authentication state and role before rendering the requested page, redirecting unauthorized users to their appropriate dashboard."),
    ...spacer(1),
    sectionHeading("5.3  Backend Implementation"),
    body("The backend is a Node.js application built on Express.js 4. The server entry point (server.js) configures CORS, JSON body parsing, Morgan HTTP logging, static file serving for uploads, and mounts all twelve route groups on their respective base paths. A health check endpoint at GET / returns a 200 OK JSON response confirming server availability."),
    body("Middleware Architecture: Two custom middleware modules govern access control. authMiddleware.js exports a protect function that extracts the Bearer token from the Authorization header, verifies it using jsonwebtoken against the JWT_SECRET environment variable, fetches the corresponding user document from MongoDB, and attaches it to req.user. The authorize(...roles) function returns a middleware closure that compares req.user.role against the supplied permitted roles array, returning a 403 Forbidden response if the role is not authorised."),
    body("Controller Architecture: Each of the twelve controllers is a module of async Express route handler functions wrapped in try-catch blocks. The centralized errorMiddleware.js catches any uncaught exceptions and returns a structured JSON error response. In development mode, the stack trace is included; in production mode, it is omitted to prevent information leakage."),
    ...spacer(1),
    sectionHeading("5.4  Database Implementation"),
    body("MongoDB is configured as the data store with Mongoose as the ODM. The database connection is established in config/db.js using mongoose.connect(), with the connection URI sourced from the MONGO_URI environment variable. Connection success and failure events are logged to the console."),
    body("Eleven Mongoose schemas define the data models. Notable implementation details include:"),
    bullet("User.js: A pre-save hook using bcrypt.hash() ensures that the password field is always hashed before storage, even when updated. A matchPassword() instance method uses bcrypt.compare() for login verification."),
    bullet("Enrollment.js: A compound unique index on {student: 1, course: 1} prevents duplicate enrollment at the database level, providing a safety net independent of application-layer validation."),
    bullet("Progress.js: The completedLessons field is a typed array of ObjectId references to Lesson documents, enabling O(1) membership checking using Array.includes()."),
    bullet("Quiz.js: The questions array contains embedded sub-documents with questionText, options[], correctAnswer (index), and marks fields. The correctAnswer field is selectively stripped by the quiz controller before responses are sent to student clients."),
    bullet("Certificate.js: The certCode field stores a unique string in the format LMS-CERT-XXXX, generated using Node.js crypto.randomBytes(). A unique index on certCode ensures no two certificates share an identifier."),
    ...spacer(1),
    sectionHeading("5.5  Authentication and Security"),
    body("Registration: When a new user registers via POST /api/auth/register, the password undergoes bcrypt hashing with a cost factor of 10 before the User document is saved. A JWT is immediately generated and returned alongside the sanitized user object (password field excluded)."),
    body("Login: POST /api/auth/login retrieves the user by email and calls the matchPassword() method to compare the submitted plaintext password against the stored hash using bcrypt.compare(). On match, a new JWT is issued."),
    body("Token Lifecycle: JWTs are signed with the JWT_SECRET environment variable and carry a 30-day expiry (expiresIn: '30d'). The client stores the token in localStorage under the key lms_token. The Axios interceptor attaches it as a Bearer token on every API request."),
    flowChart([
      "User submits login form {email, password}",
      "POST /api/auth/login → authController.login()",
      "Find User by email in MongoDB",
      "User not found → 401 Unauthorized",
      "bcrypt.compare(submittedPassword, user.password)",
      "Mismatch → 401 Unauthorized",
      "generateToken(user._id, user.role) → JWT signed with JWT_SECRET",
      "Response: {success, token, user (no password field)}",
      "Client: stores token in localStorage as lms_token",
      "AuthContext: user state updated → role-specific dashboard redirect",
    ], "Figure 4.8"),
    figCaption("Figure 4.8: Role-Based Access Control Middleware Flow"),
    ...spacer(1),
    sectionHeading("5.6  API Implementation"),
    ...spacer(1),
    tableCaption("Table 5.2: RESTful API Interface Contracts"),
    dataTable(
      ["Method", "Endpoint", "Auth", "Role", "Key Request Fields", "Response Structure"],
      [
        ["POST", "/api/auth/register", "No", "—", "{name, email, password, role}", "{success, token, user}"],
        ["POST", "/api/auth/login", "No", "—", "{email, password}", "{success, token, user}"],
        ["GET", "/api/auth/me", "Yes", "All", "—", "{success, data: userObject}"],
        ["GET", "/api/courses", "No", "—", "?search, category, level, sort, limit", "{success, data: course[]}"],
        ["POST", "/api/courses", "Yes", "Teacher/Admin", "{title, description, category, level, price, thumbnail}", "{success, data: course}"],
        ["POST", "/api/enrollments", "Yes", "Student", "{courseId}", "{success, data: enrollment}"],
        ["POST", "/api/progress/toggle-lesson", "Yes", "Student", "{courseId, lessonId}", "{success, data: {completedLessons, percentage}}"],
        ["POST", "/api/submissions", "Yes", "Student", "{assignmentId, fileUrl, textContent}", "{success, data: submission}"],
        ["PUT", "/api/submissions/:id/grade", "Yes", "Teacher/Admin", "{marks, feedback}", "{success, data: updatedSubmission}"],
        ["POST", "/api/quizzes/:id/submit", "Yes", "Student", "{answers: [{questionId, selectedOption}]}", "{success, score, totalMarks, percentage}"],
        ["GET", "/api/certificates/verify/:certCode", "No", "Public", "—", "{success, data: certificateDetails}"],
        ["GET", "/api/reports/admin-stats", "Yes", "Admin", "—", "{success, data: {summary, categoryDistribution, recentUsers, recentEnrollments}}"],
      ]
    ),
    ...spacer(1),
    sectionHeading("5.7  Important Modules"),
    subSectionHeading("5.7.1  CourseLearn.jsx — Video Classroom"),
    body("The CourseLearn.jsx page is the flagship student-facing module. It presents the enrolled course's lesson syllabus in a side panel, an iframe-based video player for embedded video URLs in the main content area, and a progress checklist with toggle checkboxes. Assignment and quiz panels are rendered as tabs within the same layout. This component fetches and coordinates data from four API endpoints: lessons, progress, assignments, and quizzes."),
    subSectionHeading("5.7.2  QuizManager.jsx — Quiz Builder"),
    body("The QuizManager.jsx teacher page provides a fully dynamic quiz creation interface. Teachers can add and remove questions dynamically, enter question text, add up to six answer options per question, select the correct answer via radio button, and assign marks per question. The correct answer index is stored server-side and is never exposed to student clients."),
    subSectionHeading("5.7.3  AdminDashboard.jsx — Analytics Dashboard"),
    body("The AdminDashboard.jsx page integrates Chart.js through the React-ChartJS-2 wrapper to render a Doughnut chart representing user role demographics (Student / Teacher / Admin) and a Bar chart representing course distribution across academic domain categories. Both charts receive live data from the GET /api/reports/admin-stats endpoint."),
    subSectionHeading("5.7.4  CertificateView.jsx — Printable Certificate"),
    body("The CertificateView.jsx page renders a styled certificate template populated with the student's name, course title, completion date, and unique certificate ID. A print-specific CSS media query hides all navigation elements and renders only the certificate frame for clean printing. The page also supports a public verification route (/certificate/verify/:certCode) that fetches and validates the certificate by its unique code."),
    ...spacer(1),
    sectionHeading("5.8  Integration"),
    body("Frontend-backend integration is achieved through the Axios API client configured in services/api.js. The base URL is read from the VITE_API_URL environment variable, enabling seamless switching between the local development server (http://localhost:5000/api) and the production Vercel backend (https://eduplus-lms-backend.vercel.app/api) by changing a single environment file."),
    body("The database seeding utility (utils/seedData.js) populates all eleven MongoDB collections with realistic sample data: five user accounts across all three roles, four published courses spanning multiple categories, multiple lessons per course, assignments, quizzes with answer keys, enrollment records, progress documents, graded submissions, quiz results, certificates, and notification records."),
    ...spacer(1),
    sectionHeading("5.9  Deployment"),
    body("Both the frontend and backend were deployed to Vercel using the Vercel CLI (v59.1.3). Separate Vercel projects were created for each service:"),
    bullet("Frontend: Deployed from the frontend/ directory. Vercel auto-detected Vite and executed npm run build, generating the optimised dist/ bundle. A vercel.json file configures SPA-mode rewrites, routing all paths to /index.html to support client-side React Router navigation."),
    bullet("Backend: Deployed from the backend/ directory with a vercel.json configuration mapping all routes to server.js using the @vercel/node serverless runtime. Environment variables (MONGO_URI, JWT_SECRET, NODE_ENV) were configured in the Vercel project dashboard."),
    body("Production URLs:"),
    bullet("Frontend: https://eduplus-lms-frontend.vercel.app"),
    bullet("Backend API: https://eduplus-lms-backend.vercel.app"),
    bullet("GitHub Repository: https://github.com/bharath7-tech/Edu-Plus"),
    ...spacer(1),
    tableCaption("Table 5.1: Implementation and Audit Status"),
    dataTable(
      ["Module", "Component", "Technology", "Status", "Notes"],
      [
        ["Frontend", "React App (Vite)", "React 18 + Vite 6", "Complete", "SPA, React Router DOM v6"],
        ["Frontend", "Auth Context", "React Context API", "Complete", "JWT in localStorage"],
        ["Frontend", "API Client", "Axios + Interceptors", "Complete", "Auto-attaches Bearer token"],
        ["Frontend", "Student Portal", "React (6 pages)", "Complete", "Dashboard to Certificates"],
        ["Frontend", "Teacher Portal", "React (8 pages)", "Complete", "Course editor to Quiz Builder"],
        ["Frontend", "Admin Portal", "React (5 pages)", "Complete", "User/Course/Enrollment management"],
        ["Frontend", "Design System", "Vanilla CSS", "Complete", "Responsive, mobile-friendly"],
        ["Backend", "Express Server", "Node.js + Express.js", "Complete", "REST API, port 5000 (local)"],
        ["Backend", "Authentication", "JWT + bcryptjs", "Complete", "30-day token expiry"],
        ["Backend", "RBAC Middleware", "Custom Express middleware", "Complete", "3-role enforcement"],
        ["Backend", "Course API", "Mongoose CRUD", "Complete", "Search, filter, sort"],
        ["Backend", "Progress Engine", "Mongoose + Math", "Complete", "Auto-certificate at 100%"],
        ["Backend", "Quiz Engine", "Server-side grading", "Complete", "Answer sanitization applied"],
        ["Database", "MongoDB", "Mongoose ODM", "Complete", "11 models, compound indexes"],
        ["Database", "Seed Script", "Node.js", "Complete", "All 11 collections populated"],
        ["Deployment", "Frontend", "Vercel", "Complete", "eduplus-lms-frontend.vercel.app"],
        ["Deployment", "Backend", "Vercel", "Complete", "eduplus-lms-backend.vercel.app"],
      ]
    ),
    ...spacer(1),
    sectionHeading("5.10  User Interface"),
    body("The user interface is designed around a dashboard-centric layout with a persistent sidebar navigation, top header bar, and main content area. The design system uses a dark navy primary colour (#1F3864) with blue accents, implemented as CSS custom properties across all components. Key UI elements include:"),
    bullet("Stat Cards — KPI metric display cards with icon, value, and subtitle, used across all three dashboard pages."),
    bullet("Data Tables — Responsive tables with alternating row shading, action button columns, and badge-based status indicators."),
    bullet("Modal Dialogs — Overlay modals with configurable headers, scrollable content, and footer action buttons, used for create/edit forms and confirmations."),
    bullet("Progress Bars — Animated horizontal progress bars with percentage labels, used in the Course Learn page and enrollment table."),
    bullet("Alert Banners — Dismissible success/error/warning alert banners positioned at the top of dashboard content areas."),
    bullet("Chart Panels — Chart.js Doughnut and Bar charts embedded in card panels on Admin and Teacher dashboard pages."),
    body("The Login page features one-click demo credential fill buttons for each user role (Admin, Teacher, Student), enabling rapid demonstration without manual credential entry — suitable for academic viva and project evaluation sessions."),
    flowChart([
      "Browser Request → Vercel CDN serves React SPA (index.html + JS bundle)",
      "React Router: Resolves route → Renders matching page component",
      "ProtectedRoute: Checks AuthContext → Redirect if unauthorized",
      "Page Component mounts → useEffect triggers API calls via Axios",
      "Axios interceptor attaches JWT Bearer token to request headers",
      "API response received → React state updated via useState / Context",
      "UI re-renders: Tables, Charts, Progress Bars, Modals updated",
      "User action → Form submit / Button click → New API call → Cycle repeats",
    ], "Figure 5.1"),
    figCaption("Figure 5.1: Implementation Layer Architecture"),
  ];
}

// ── CHAPTER 6 ─────────────────────────────────────────────────────────────────
function buildChapter6() {
  return [
    pageBreak(),
    chapterHeading("CHAPTER 6 — RESULTS AND DISCUSSION"),
    sectionHeading("6.1  System Results"),
    body("Following complete implementation and deployment, EduPlus LMS was subjected to functional verification across all primary modules. The system successfully demonstrates a complete academic management workflow from user registration through course completion and certificate generation. All core features operate in accordance with their specified requirements."),
    ...spacer(1),
    sectionHeading("6.2  Functional Results"),
    body("The following table summarises the observed functional outcomes for each major module during manual verification testing:"),
    ...spacer(1),
    tableCaption("Table 6.1: Operational Evaluation Summary"),
    dataTable(
      ["Module", "Feature Tested", "Expected Behaviour", "Observed Behaviour", "Status"],
      [
        ["Authentication", "Student registration and login", "JWT token issued, redirect to student dashboard", "Token received; redirected correctly", "PASS"],
        ["Authentication", "Wrong password rejection", "401 Unauthorized response", "401 response with appropriate message", "PASS"],
        ["Enrollment", "Student enrolls in course", "Enrollment record created, progress initialized at 0%", "Enrollment created, progress at 0%", "PASS"],
        ["Enrollment", "Duplicate enrollment prevention", "400 error: already enrolled", "400 response; duplicate blocked by DB index", "PASS"],
        ["Progress", "Lesson completion toggle", "Progress percentage recalculated correctly", "Percentage updated immediately", "PASS"],
        ["Progress", "100% completion trigger", "Certificate auto-generated, notification created", "Certificate and notification created", "PASS"],
        ["Assignment", "Teacher creates assignment", "Assignment available to enrolled students", "Assignment visible in student portal", "PASS"],
        ["Submission", "Student submits assignment URL", "Submission record created with status 'submitted'", "Submission created with correct status", "PASS"],
        ["Grading", "Teacher awards marks and feedback", "Submission status changes to 'graded', student notified", "Status updated, notification sent", "PASS"],
        ["Quiz", "Answer sanitization for student", "correctAnswer field absent in student API response", "Verified absent in JSON response", "PASS"],
        ["Quiz", "Auto-grading on submission", "Server computes correct score", "Correct score returned on submission", "PASS"],
        ["Certificate", "Public verification by certCode", "Certificate details returned for valid code", "Details returned correctly", "PASS"],
        ["RBAC", "Student accessing teacher route", "403 Forbidden response", "403 returned by roleMiddleware", "PASS"],
        ["Admin", "User role change", "User role updated; access permissions changed", "Role updated, new access applied", "PASS"],
        ["Deployment", "Frontend loads on Vercel URL", "Application renders in browser", "App accessible, fully functional", "PASS"],
      ]
    ),
    ...spacer(1),
    sectionHeading("6.3  Performance Results"),
    body("API response times were observed through the Morgan logger during local development testing and through browser DevTools Network panel during production testing. No formal load testing was conducted; the following observations are from manual functional testing only:"),
    bullet("Course listing endpoints (GET /api/courses) responded in the range of 30–100 milliseconds under local MongoDB, reflecting the efficiency of Mongoose queries with appropriate index usage."),
    bullet("Authentication endpoints (POST /api/auth/login) responded in the range of 150–200 milliseconds, reflecting the intentional computational cost of bcrypt verification (10 rounds)."),
    bullet("Progress toggle operations (POST /api/progress/toggle-lesson) completed in under 50 milliseconds, as they involve a single Mongoose findOneAndUpdate operation."),
    bullet("Quiz submission grading (POST /api/quizzes/:id/submit) completed within 30–80 milliseconds, as grading is a pure in-memory computation following a single database read."),
    bullet("Frontend production build: Vite compiled 1,679 modules in 18.55 seconds with zero errors, generating a 604 KB JavaScript bundle (177 KB gzipped)."),
    body("Note: These performance observations are from manual testing and should not be interpreted as formal benchmarking results. [TO BE PROVIDED: If formal Postman performance reports or JMeter load test results are available, they should be included here.]"),
    ...spacer(1),
    sectionHeading("6.4  Module-wise Results"),
    bullet("Authentication Module: Registration, login, profile update, and password change all function correctly. Incorrect credentials are rejected with appropriate HTTP status codes (401 Unauthorized)."),
    bullet("Course Management Module: CRUD operations for courses function correctly for teacher and admin roles. The published flag correctly gates course visibility in the public catalog."),
    bullet("Enrollment Module: Enrollment creation, duplicate prevention via compound index, and enrollment listing function correctly. Admin enrollment deletion operates as expected."),
    bullet("Progress Module: Lesson toggle, percentage calculation, and the 100%-triggered certificate generation all function correctly in sequence, verified end-to-end."),
    bullet("Assessment Module: Assignment creation, student submission, and teacher grading with feedback all function correctly. Submission status transitions from 'submitted' to 'graded' correctly."),
    bullet("Quiz Module: Quiz creation by teacher, answer sanitization in student API responses, quiz submission, and server-side auto-grading all function correctly. Results are stored and retrievable."),
    bullet("Certificate Module: Auto-generation at course completion, public verification endpoint, and printable certificate view all function correctly."),
    bullet("Admin Module: User CRUD, role switching, course catalog management, enrollment registry, and system analytics dashboard all function correctly."),
    ...spacer(1),
    sectionHeading("6.5  Comparison with Existing Systems"),
    body("Based on the comparative analysis established in Chapter 2, EduPlus LMS achieves feature parity with or surpasses lightweight LMS alternatives on the following dimensions:"),
    bullet("Server-side quiz answer sanitization: Not implemented in Google Classroom or basic Moodle configurations; fully implemented in EduPlus LMS."),
    bullet("Built-in automatic certificate generation: Requires plugins in Moodle and Canvas; absent in Google Classroom; natively implemented with milestone triggering in EduPlus LMS."),
    bullet("Public certificate verification endpoint: Not available in any surveyed platform; implemented via GET /api/certificates/verify/:certCode in EduPlus LMS."),
    bullet("Modern JavaScript full-stack architecture: No surveyed open-source LMS uses the MERN stack; EduPlus LMS provides a reference implementation."),
    bullet("Zero-configuration cloud deployment: Vercel deployment requires no server administration; significantly simpler than Moodle's server requirements."),
    ...spacer(1),
    sectionHeading("6.6  Limitations of Evaluation"),
    ...spacer(1),
    tableCaption("Table 6.2: Limitations of Evaluation"),
    dataTable(
      ["Limitation", "Description", "Impact"],
      [
        ["Manual testing only", "No automated test framework (Jest/Mocha) was configured. All testing was performed manually.", "Medium — edge cases may not be systematically covered"],
        ["No load testing", "Performance under concurrent multi-user load was not measured. No JMeter or k6 benchmarks were performed.", "Medium — scalability limits unknown"],
        ["Single developer context", "The system was tested primarily by the developer; independent user acceptance testing was not performed.", "Medium — user experience issues may be unreported"],
        ["Local MongoDB baseline", "Performance observations were made against a locally running MongoDB instance, not Atlas in all cases.", "Low — Atlas latency may differ slightly"],
        ["No email notification testing", "Email delivery is not implemented; only in-app notifications were verified.", "Low — a documented scope limitation"],
        ["Browser compatibility", "Testing was primarily conducted in Chrome; cross-browser compatibility with Safari and Firefox was not formally verified.", "Low"],
      ]
    ),
    ...spacer(1),
    sectionHeading("6.7  Discussion"),
    body("The results confirm that EduPlus LMS successfully achieves all ten primary objectives defined in Chapter 1. The system demonstrates that a B.Tech student developer can design and implement a complete, production-quality Learning Management System using contemporary open-source JavaScript technologies within the scope of a single academic project."),
    body("The most technically significant achievement is the quiz answer sanitization mechanism, which addresses a genuine security gap in simpler LMS implementations where answer keys may be inadvertently exposed through browser developer tools. The server-side grading approach adopted in EduPlus LMS is consistent with industry best practices for online assessment security."),
    body("The automatic certificate generation system — triggered by the progress engine without any manual intervention — demonstrates the value of event-driven architecture in educational platforms. The unique certCode mechanism provides a lightweight but functional public verification capability."),
    body("The deployment to Vercel demonstrates that modern PaaS platforms have reduced the barrier to production deployment to the point where a student project can be publicly accessible on the internet within hours of development completion."),
  ];
}

// ── CHAPTER 7 ─────────────────────────────────────────────────────────────────
function buildChapter7() {
  return [
    pageBreak(),
    chapterHeading("CHAPTER 7 — TESTING & VERIFICATION"),
    sectionHeading("7.1  Testing Strategy"),
    body("Testing for EduPlus LMS was conducted using a structured manual verification approach. Due to time constraints and the solo-developer nature of the project, automated test frameworks were not configured. The testing strategy comprised the following phases, applied iteratively as each module was completed:"),
    ...spacer(1),
    tableCaption("Table 7.1: Verification Strategy"),
    dataTable(
      ["Test Phase", "Scope", "Method", "Tools Used", "Status"],
      [
        ["Syntax Verification", "All backend .js files", "node -c on server.js, controllers, models, routes, middleware", "Node.js CLI", "PASS — all files"],
        ["Build Verification", "Frontend production bundle", "npm run build in frontend/", "Vite v6.4.3", "PASS — 1679 modules, 0 errors"],
        ["Database Seed", "All 11 MongoDB collections", "npm run seed (utils/seedData.js)", "Node.js + Mongoose", "PASS — all collections"],
        ["Unit Verification", "Individual API endpoints", "Manual HTTP requests to each endpoint", "Browser / API client", "Applied"],
        ["Integration Testing", "Full request pipeline", "Browser interactions triggering multi-endpoint flows", "Chrome DevTools", "Applied"],
        ["System Testing", "End-to-end workflows per role", "Role-specific login → workflow → outcome verification", "Browser", "Applied"],
        ["Security Testing", "Auth bypass, role violation", "Unauthorized API calls without token / with wrong role", "Manual HTTP requests", "Applied"],
        ["Deployment Verification", "Live Vercel deployment", "Browser access to Vercel URLs post-deployment", "Chrome", "PASS"],
      ]
    ),
    ...spacer(1),
    sectionHeading("7.2  Unit Testing"),
    body("Individual API endpoints were verified by sending HTTP requests with valid and invalid inputs and observing the response status codes and JSON bodies. Key unit verifications included:"),
    bullet("POST /api/auth/register with valid data → 201 Created + JWT token"),
    bullet("POST /api/auth/register with duplicate email → 400 Bad Request"),
    bullet("POST /api/auth/login with correct credentials → 200 OK + JWT"),
    bullet("POST /api/auth/login with wrong password → 401 Unauthorized"),
    bullet("GET /api/courses (public) without token → 200 OK with course list"),
    bullet("POST /api/courses without teacher token → 401 Unauthorized"),
    bullet("POST /api/courses with student token → 403 Forbidden"),
    bullet("GET /api/quizzes/:id as student → correctAnswer absent in response JSON"),
    ...spacer(1),
    sectionHeading("7.3  Integration Testing"),
    body("Integration tests verified the correct interaction between multiple system components in sequence. The most critical integration tests verified:"),
    bullet("Teacher creates course → Student enrolls → Student toggles lessons → Progress reaches 100% → Certificate auto-generated → Notification created: All steps verified in sequence."),
    bullet("Teacher creates quiz with answers → Student fetches quiz (answers sanitized) → Student submits answers → Server grades correctly → QuizResult saved → Results visible to teacher."),
    bullet("Teacher creates assignment → Student submits URL → Teacher grades with marks and feedback → Student sees grade in submission list."),
    ...spacer(1),
    sectionHeading("7.4  System Testing"),
    body("End-to-end system tests were conducted for each role, verifying the complete user workflow from login through all available portal features. The Admin role test verified user creation, role modification, course publish toggling, enrollment deletion, and analytics dashboard rendering. The Teacher role test verified course creation with lessons, assignment and quiz creation, student submission grading, and quiz result review. The Student role test verified enrollment, lesson progress, assignment submission, quiz participation, and certificate receipt."),
    ...spacer(1),
    sectionHeading("7.5  Security Testing"),
    body("Security verification focused on the authentication and authorisation boundaries of the system:"),
    bullet("API call to protected endpoint without Authorization header → 401 Unauthorized response confirmed."),
    bullet("API call with an expired or malformed JWT token → 401 Unauthorized response confirmed."),
    bullet("Student token used to access POST /api/courses (teacher-only) → 403 Forbidden response confirmed."),
    bullet("Student token used to access GET /api/reports/admin-stats (admin-only) → 403 Forbidden confirmed."),
    bullet("GET /api/quizzes/:id with student token → correctAnswer field verified absent in response payload using browser DevTools Network inspector."),
    bullet(".env file confirmed excluded from GitHub repository by .gitignore inspection."),
    ...spacer(1),
    sectionHeading("7.6  Test Cases"),
    ...spacer(1),
    tableCaption("Table 7.2: Test Cases"),
    dataTable(
      ["TC ID", "Module", "Test Input", "Expected Result", "Actual Result", "Status"],
      [
        ["TC-01", "Auth", "POST /register {name, valid email, password, role:'student'}", "201 Created + JWT token", "201 Created + JWT token", "PASS"],
        ["TC-02", "Auth", "POST /register with existing email", "400 Bad Request: email exists", "400: duplicate key error", "PASS"],
        ["TC-03", "Auth", "POST /login {valid email, correct password}", "200 OK + JWT token", "200 OK + JWT returned", "PASS"],
        ["TC-04", "Auth", "POST /login {valid email, wrong password}", "401 Unauthorized", "401: Invalid credentials", "PASS"],
        ["TC-05", "RBAC", "GET /api/users without token", "401 Unauthorized", "401: No token provided", "PASS"],
        ["TC-06", "RBAC", "GET /api/users with student token", "403 Forbidden", "403: Not authorized", "PASS"],
        ["TC-07", "RBAC", "GET /api/users with admin token", "200 OK + user list", "200 OK + user list", "PASS"],
        ["TC-08", "Courses", "GET /api/courses (public)", "200 OK + course array", "200 OK + courses returned", "PASS"],
        ["TC-09", "Courses", "POST /api/courses with teacher token + valid body", "201 Created + course object", "201 Created + course", "PASS"],
        ["TC-10", "Courses", "POST /api/courses with student token", "403 Forbidden", "403 Forbidden", "PASS"],
        ["TC-11", "Enrollment", "POST /api/enrollments {courseId} with student token", "201 Created + enrollment", "201 Created", "PASS"],
        ["TC-12", "Enrollment", "POST /api/enrollments again (duplicate)", "400: Already enrolled", "400: duplicate key", "PASS"],
        ["TC-13", "Progress", "POST /api/progress/toggle-lesson {courseId, lessonId}", "200 OK + updated percentage", "200 OK + correct %", "PASS"],
        ["TC-14", "Progress", "Toggle all lessons complete (simulate 100%)", "Certificate created, notification sent", "Both created correctly", "PASS"],
        ["TC-15", "Quiz", "GET /api/quizzes/:id with student token", "200 OK, correctAnswer absent", "correctAnswer absent", "PASS"],
        ["TC-16", "Quiz", "GET /api/quizzes/:id with teacher token", "200 OK, correctAnswer present", "correctAnswer present", "PASS"],
        ["TC-17", "Quiz", "POST /api/quizzes/:id/submit with correct answers", "Score = full marks", "Full marks returned", "PASS"],
        ["TC-18", "Quiz", "POST /api/quizzes/:id/submit with all wrong answers", "Score = 0", "Score 0 returned", "PASS"],
        ["TC-19", "Submission", "POST /api/submissions {assignmentId, fileUrl}", "201 Created + status: submitted", "201 Created", "PASS"],
        ["TC-20", "Submission", "PUT /api/submissions/:id/grade {marks, feedback} with teacher token", "200 OK + status: graded", "200 OK + graded", "PASS"],
        ["TC-21", "Certificate", "GET /api/certificates/verify/:validCertCode (public)", "200 OK + certificate details", "200 OK + details", "PASS"],
        ["TC-22", "Certificate", "GET /api/certificates/verify/:invalidCode (public)", "404 Not Found", "404 Not Found", "PASS"],
        ["TC-23", "Build", "npm run build in frontend/", "0 errors, dist/ generated", "0 errors, 1679 modules", "PASS"],
        ["TC-24", "Seed", "npm run seed in backend/", "All 11 collections populated", "All collections seeded", "PASS"],
      ]
    ),
    ...spacer(1),
    sectionHeading("7.7  Testing Results and Limitations"),
    ...spacer(1),
    tableCaption("Table 7.3: Testing Evidence Status"),
    dataTable(
      ["Evidence Type", "Available", "Notes"],
      [
        ["Backend syntax check output", "Yes", "node -c passed all server, controller, model, route, and middleware files with exit code 0"],
        ["Frontend build output", "Yes", "Vite v6.4.3 compiled 1679 modules, exit code 0, no errors"],
        ["Database seed output", "Yes", "All 11 MongoDB collections seeded successfully; demo accounts confirmed"],
        ["API server startup log", "Yes", "Morgan logs confirmed server running on port 5000 with MongoDB connected"],
        ["Vercel deployment confirmation", "Yes", "Both frontend and backend deployed successfully with READY state"],
        ["API response logs", "Yes", "Morgan logs show 200 responses for GET /api/courses, progress, quiz endpoints"],
        ["Automated unit test suite (Jest)", "Not configured", "[TO BE PROVIDED — Future Enhancement]"],
        ["Automated integration tests (Mocha)", "Not configured", "[TO BE PROVIDED — Future Enhancement]"],
        ["Formal load test report (JMeter)", "Not conducted", "[TO BE PROVIDED — Future Enhancement]"],
        ["Cross-browser compatibility report", "Not formally conducted", "Tested primarily in Chrome; Firefox and Safari not formally verified"],
        ["User acceptance testing report", "Not conducted", "[TO BE PROVIDED — Can be conducted with classmates or faculty evaluators]"],
      ]
    ),
    body("The testing results confirm that all twenty-four defined test cases passed successfully. The primary limitation of the testing phase is the absence of a formal automated test framework. Future versions of the project should implement Jest unit tests for controller functions and Supertest integration tests for API endpoints to enable regression testing."),
    flowChart([
      "Define Test Cases (TC-01 to TC-24)",
      "Backend: node -c syntax check on all .js files",
      "Database: npm run seed → verify all collections",
      "API Unit Tests: Manual HTTP requests per endpoint",
      "Integration Tests: Role-based end-to-end workflow verification",
      "Security Tests: Token bypass, role violation attempts",
      "Build Test: npm run build → Vite compilation",
      "Deployment Test: Browser access to Vercel URLs",
      "Record Results → All 24 Test Cases: PASS",
    ], "Figure 7.1"),
    figCaption("Figure 7.1: Testing and Verification Workflow"),
  ];
}

// ── CHAPTER 8 ─────────────────────────────────────────────────────────────────
function buildChapter8() {
  return [
    pageBreak(),
    chapterHeading("CHAPTER 8 — CONCLUSION AND FUTURE SCOPE"),
    sectionHeading("8.1  Conclusion"),
    body("EduPlus LMS represents a complete, production-quality Learning Management System successfully designed, implemented, and deployed as a B.Tech Major Project at Sir Padampat Singhania University. The system fulfils all ten primary objectives defined at the outset of the project: multi-role access control, course and curriculum management, student enrollment and progress tracking, assignment submission and grading, automated quiz evaluation with server-side answer sanitization, verifiable certificate generation, analytics dashboards, notification system, secure JWT authentication, and cloud deployment on Vercel."),
    body("The project demonstrates that modern web development technologies — particularly the JavaScript full-stack ecosystem combining React.js, Node.js, Express.js, and MongoDB — provide a practical and accessible platform for building institutional-grade web applications. The decoupled SPA-plus-API architecture delivers a clean separation of concerns that supports independent development, testing, and deployment of the presentation and logic tiers."),
    body("From a security perspective, EduPlus LMS implements several important practices including adaptive bcrypt password hashing, JWT-based stateless authentication, role-based access control enforced at every API endpoint, and server-side quiz answer sanitization — collectively making the system resistant to the most common categories of web application vulnerabilities in its threat model."),
    body("The project has been successfully deployed to production on the Vercel platform and the source code is publicly available on GitHub at https://github.com/bharath7-tech/Edu-Plus, making it available for academic review, institutional adoption, and further development."),
    ...spacer(1),
    sectionHeading("8.2  Technical Learning Outcomes"),
    body("The development of EduPlus LMS provided the following technical learning outcomes:"),
    bullet("Full-stack JavaScript architecture: Designing and implementing a complete web application using a unified JavaScript technology stack across browser, server, and database."),
    bullet("RESTful API design: Structuring twelve logical API route groups with consistent naming conventions, HTTP method semantics, and uniform JSON response envelopes."),
    bullet("Authentication and security: Implementing cryptographic password hashing, JWT token lifecycle management, and role-based access control as composable Express middleware."),
    bullet("MongoDB schema design: Designing eleven related document schemas with appropriate referencing strategies, compound indexes, and Mongoose validation hooks."),
    bullet("React component architecture: Building a component library of reusable UI elements and integrating them into role-specific portal layouts using React Router DOM nested routes."),
    bullet("Chart.js integration: Rendering interactive analytics charts (Bar, Doughnut) from live API data within React components."),
    bullet("Cloud deployment: Configuring and executing production deployment of a decoupled web application to a cloud PaaS (Vercel) with environment variable management."),
    bullet("Data seeding: Constructing a comprehensive database seed script that populates a realistic multi-collection dataset for demonstration and testing purposes."),
    ...spacer(1),
    sectionHeading("8.3  Project Limitations"),
    bullet("Video hosting: The system embeds external video URLs rather than hosting video content natively. A production deployment would require integration with a CDN (e.g., AWS S3 + CloudFront) for video storage and streaming."),
    bullet("Email notifications: Notifications are confined to the in-app feed. Email delivery using a service such as SendGrid or Nodemailer was not implemented."),
    bullet("Automated testing: No Jest, Mocha, or Supertest test suites were configured. Test coverage therefore relies entirely on manual verification."),
    bullet("Multi-tenancy: The system serves a single institutional context. Supporting multiple institutions under separate namespaces would require significant architectural extension."),
    bullet("Quiz formats: Only multiple-choice questions are supported. Essay-type, fill-in-the-blank, and matching question types are absent."),
    bullet("File uploads: Assignment submission accepts URL strings rather than binary file uploads to a cloud storage bucket."),
    ...spacer(1),
    sectionHeading("8.4  Future Scope"),
    body("The following functional enhancements are proposed for future development iterations of EduPlus LMS:"),
    bullet("Email notification integration using Nodemailer and SendGrid for enrollment confirmations, grade releases, and certificate issuance."),
    bullet("Binary file upload support for assignment submissions using AWS S3 or Cloudinary via Multer-S3."),
    bullet("Video hosting and streaming integration using a cloud media CDN, enabling native video upload and adaptive bitrate playback."),
    bullet("Automated test suite development using Jest for unit testing of controller functions and Supertest for API integration testing."),
    bullet("AI-powered personalised learning recommendations using collaborative filtering to suggest courses based on enrollment history."),
    bullet("Mobile application development using React Native, sharing the existing REST API backend."),
    bullet("Blockchain-based certificate validation to provide a tamper-proof, publicly auditable credential verification mechanism."),
    bullet("Multi-language support using i18n frameworks to extend accessibility to non-English-speaking institutions."),
    bullet("Real-time collaborative features using WebSocket (Socket.IO) for live classroom discussion threads."),
    bullet("Institutional multi-tenancy enabling a single EduPlus deployment to serve multiple independent institutions."),
    ...spacer(1),
    sectionHeading("8.5  Future Enhancement Roadmap"),
    dataTable(
      ["Priority", "Enhancement", "Technology", "Complexity", "Timeline (Estimated)"],
      [
        ["High", "Automated test suite (Jest + Supertest)", "Jest, Supertest, MongoDB Memory Server", "Low", "2–3 weeks"],
        ["High", "Email notifications (Nodemailer + SendGrid)", "Nodemailer, SendGrid API", "Low", "1–2 weeks"],
        ["High", "Binary file upload (AWS S3)", "Multer-S3, AWS SDK", "Medium", "2–3 weeks"],
        ["Medium", "Video hosting and streaming (Cloudinary)", "Cloudinary SDK, Multer", "Medium", "3–4 weeks"],
        ["Medium", "Mobile application (React Native)", "React Native, Expo", "High", "3–4 months"],
        ["Medium", "Real-time chat (Socket.IO)", "Socket.IO, ws", "Medium", "4–6 weeks"],
        ["Low", "AI learning recommendations", "Python, scikit-learn, REST API bridge", "High", "2–3 months"],
        ["Low", "Blockchain certificates", "Ethereum, Solidity, Web3.js", "Very High", "4–6 months"],
        ["Low", "Multi-tenancy", "Subdomain routing, tenant-scoped DB", "Very High", "4–6 months"],
      ]
    ),
  ];
}

// ── REFERENCES ────────────────────────────────────────────────────────────────
function buildReferences() {
  const refs = [
    "[1]  React Documentation. (2024). React — The library for web and native user interfaces. Meta Open Source. https://react.dev",
    "[2]  Node.js Documentation. (2024). Node.js v24 API Documentation. OpenJS Foundation. https://nodejs.org/docs",
    "[3]  Express.js Documentation. (2024). Express 4.x API Reference. Express.js. https://expressjs.com/en/4x/api.html",
    "[4]  MongoDB Documentation. (2024). MongoDB Manual — v7.0. MongoDB, Inc. https://www.mongodb.com/docs/manual",
    "[5]  Mongoose Documentation. (2024). Mongoose v8 — Elegant MongoDB Object Modeling for Node.js. https://mongoosejs.com/docs",
    "[6]  JSON Web Tokens (JWT). (2024). Introduction to JSON Web Tokens. Auth0. https://jwt.io/introduction",
    "[7]  Vite Documentation. (2024). Vite — Next Generation Frontend Tooling. https://vitejs.dev/guide",
    "[8]  React Router Documentation. (2024). React Router v6 — Declarative Routing for React. https://reactrouter.com",
    "[9]  Chart.js Documentation. (2024). Chart.js — Simple yet flexible JavaScript charting. https://www.chartjs.org/docs",
    "[10] bcryptjs npm package. (2024). bcryptjs — Optimised bcrypt in JavaScript. https://www.npmjs.com/package/bcryptjs",
    "[11] Vercel Documentation. (2024). Vercel — Develop, Preview, Ship. https://vercel.com/docs",
    "[12] Moodle HQ. (2024). Moodle Statistics and Usage. https://moodle.org/stats",
    "[13] Google Workspace for Education. (2024). Google Classroom — Product Overview. https://edu.google.com/products/classroom",
    "[14] Instructure. (2024). Canvas LMS — Product Overview. https://www.instructure.com/canvas",
    "[15] OWASP Foundation. (2023). OWASP Top Ten — Web Application Security Risks. https://owasp.org/www-project-top-ten",
    "[16] MDN Web Docs. (2024). HTTP — Hypertext Transfer Protocol. Mozilla Developer Network. https://developer.mozilla.org/en-US/docs/Web/HTTP",
    "[17] GitHub Repository. (2026). EduPlus LMS Source Code. KALTHI BHARATH SAGAR DORA. https://github.com/bharath7-tech/Edu-Plus",
  ];
  return [
    pageBreak(),
    chapterHeading("REFERENCES"),
    ...spacer(1),
    ...refs.map((r) => body(r)),
  ];
}

// ── ANNEXURE ──────────────────────────────────────────────────────────────────
function buildAnnexure() {
  return [
    pageBreak(),
    chapterHeading("ANNEXURE"),
    sectionHeading("Annexure A — Key Code Snippets"),
    subSectionHeading("A.1  User Model with bcrypt Pre-save Hook (models/User.js)"),
    new Paragraph({
      children: [
        new TextRun({
          text: [
            "const mongoose = require('mongoose');",
            "const bcrypt   = require('bcryptjs');",
            "",
            "const userSchema = new mongoose.Schema({",
            "  name:         { type: String, required: true },",
            "  email:        { type: String, required: true, unique: true },",
            "  password:     { type: String, required: true },",
            "  role:         { type: String, enum:['student','teacher','admin'], default:'student' },",
            "  phone:        { type: String },",
            "  bio:          { type: String },",
            "  profileImage: { type: String },",
            "}, { timestamps: true });",
            "",
            "// Hash password before saving",
            "userSchema.pre('save', async function (next) {",
            "  if (!this.isModified('password')) return next();",
            "  this.password = await bcrypt.hash(this.password, 10);",
            "  next();",
            "});",
            "",
            "// Verify password on login",
            "userSchema.methods.matchPassword = async function (entered) {",
            "  return await bcrypt.compare(entered, this.password);",
            "};",
            "",
            "module.exports = mongoose.model('User', userSchema);",
          ].join("\n"),
          font: "Courier New",
          size: 18,
        }),
      ],
      spacing: { before: 80, after: 80 },
      shading: { fill: "F5F5F5", type: ShadingType.SOLID },
    }),
    ...spacer(1),
    subSectionHeading("A.2  Progress Computation with Certificate Trigger (controllers/progressController.js — excerpt)"),
    new Paragraph({
      children: [
        new TextRun({
          text: [
            "// Toggle lesson completion",
            "const toggleLesson = async (req, res, next) => {",
            "  const { courseId, lessonId } = req.body;",
            "  let progress = await Progress.findOne({ student: req.user._id, course: courseId });",
            "  if (!progress) progress = new Progress({ student: req.user._id, course: courseId, completedLessons: [] });",
            "",
            "  const idx = progress.completedLessons.indexOf(lessonId);",
            "  if (idx === -1) progress.completedLessons.push(lessonId);  // mark complete",
            "  else            progress.completedLessons.splice(idx, 1);  // mark incomplete",
            "",
            "  const totalLessons = await Lesson.countDocuments({ course: courseId });",
            "  progress.percentage = Math.round((progress.completedLessons.length / totalLessons) * 100);",
            "  await progress.save();",
            "",
            "  // Auto-generate certificate at 100%",
            "  if (progress.percentage === 100) {",
            "    await generateCertificate(req.user._id, courseId);",
            "  }",
            "  res.json({ success: true, data: progress });",
            "};",
          ].join("\n"),
          font: "Courier New",
          size: 18,
        }),
      ],
      spacing: { before: 80, after: 80 },
    }),
    ...spacer(1),
    subSectionHeading("A.3  Quiz Answer Sanitization (controllers/quizController.js — excerpt)"),
    new Paragraph({
      children: [
        new TextRun({
          text: [
            "const getQuizById = async (req, res, next) => {",
            "  const quiz = await Quiz.findById(req.params.id).lean();",
            "  // Strip correct answers for students",
            "  if (req.user && req.user.role === 'student') {",
            "    quiz.questions = quiz.questions.map(q => {",
            "      const { correctAnswer, ...safeQuestion } = q;",
            "      return safeQuestion;  // correctAnswer never sent to client",
            "    });",
            "  }",
            "  res.json({ success: true, data: quiz });",
            "};",
          ].join("\n"),
          font: "Courier New",
          size: 18,
        }),
      ],
      spacing: { before: 80, after: 80 },
    }),
    ...spacer(1),
    sectionHeading("Annexure B — MongoDB Database Schema Summary"),
    body("The following lists the eleven MongoDB collections with their primary field types as implemented in Mongoose:"),
    dataTable(
      ["Collection", "Primary Fields", "Indexes"],
      [
        ["users", "name (String), email (String), password (String/hashed), role (Enum), phone, bio, profileImage, timestamps", "email: unique"],
        ["courses", "title, description, category, level, price, thumbnail, published (Bool), teacher (ObjectId ref User), timestamps", "teacher, published"],
        ["lessons", "title, content, videoUrl, documentUrl, order (Number), course (ObjectId ref Course)", "course"],
        ["enrollments", "student (ObjectId ref User), course (ObjectId ref Course), enrolledAt, completed (Bool)", "(student, course): unique"],
        ["progresses", "student, course, completedLessons (ObjectId[]), percentage (Number)", "(student, course): unique"],
        ["assignments", "title, description, dueDate, totalMarks, course, teacher", "course"],
        ["submissions", "student, assignment, fileUrl, textContent, marks, feedback, status (Enum), submittedAt", "(student, assignment): unique"],
        ["quizzes", "title, description, course, timeLimitMinutes, totalMarks, questions (Embedded[])", "course"],
        ["quizresults", "student, quiz, score, totalMarks, percentage, answers[], completedAt", "(student, quiz): unique"],
        ["notifications", "user, message, type, isRead (Bool), timestamps", "user, isRead"],
        ["certificates", "student, course, certCode (String/unique), issuedAt", "certCode: unique"],
      ]
    ),
    ...spacer(1),
    sectionHeading("Annexure C — Demo Account Credentials"),
    body("The following pre-configured accounts are created by the database seed script (utils/seedData.js) for demonstration and evaluation purposes:"),
    dataTable(
      ["Role", "Email Address", "Password", "Access Privileges"],
      [
        ["Administrator", "admin@lms.com", "Admin@123", "Full system access: user management, role switching, course audits, system analytics"],
        ["Teacher / Instructor", "teacher@lms.com", "Teacher@123", "Course authoring, lesson management, assignment creation, quiz builder, grading"],
        ["Student", "student@lms.com", "Student@123", "Course browsing, enrollment, lesson progress, assignment submission, quizzes, certificates"],
      ]
    ),
    ...spacer(1),
    sectionHeading("Annexure D — Application URLs"),
    dataTable(
      ["Service", "URL", "Notes"],
      [
        ["Frontend Web Application", "https://eduplus-lms-frontend.vercel.app", "React SPA — Vercel CDN"],
        ["Backend REST API", "https://eduplus-lms-backend.vercel.app", "Express.js — Vercel Serverless"],
        ["API Health Check", "https://eduplus-lms-backend.vercel.app/", "Returns server status JSON"],
        ["GitHub Repository", "https://github.com/bharath7-tech/Edu-Plus", "Complete source code"],
        ["Vercel Dashboard", "https://vercel.com/batta-9cd5c6f3", "Deployment management"],
      ]
    ),
  ];
}

// ─────────────────────────────────────────────────────────────────────────────
//  ASSEMBLE DOCUMENT
// ─────────────────────────────────────────────────────────────────────────────
async function main() {
  const allChildren = [
    ...buildCoverPage(),
    ...buildDeclaration(),
    ...buildCertificate(),
    ...buildAcknowledgement(),
    ...buildTOC(),
    ...buildListOfTables(),
    ...buildListOfFigures(),
    ...buildAbbreviations(),
    ...buildAbstract(),
    ...buildChapter1(),
    ...buildChapter2(),
    ...buildChapter3(),
    ...buildChapter4(),
    ...buildChapter5(),
    ...buildChapter6(),
    ...buildChapter7(),
    ...buildChapter8(),
    ...buildReferences(),
    ...buildAnnexure(),
  ];

  const doc = new Document({
    creator: "KALTHI BHARATH SAGAR DORA",
    title: "EduPlus LMS — B.Tech Major Project Report",
    description: "Full-Stack Learning Management System — Sir Padampat Singhania University",
    styles: {
      default: {
        document: {
          run: { font: FONT_BODY, size: SZ_BODY },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: convertInchesToTwip(1),
              right: convertInchesToTwip(1),
              bottom: convertInchesToTwip(1),
              left: convertInchesToTwip(1.25),
            },
          },
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: "EduPlus LMS — B.Tech Major Project Report  |  SPSU  |  KALTHI BHARATH SAGAR DORA  |  23CS002826", size: 16, font: FONT_BODY, color: "888888" }),
                ],
                alignment: AlignmentType.RIGHT,
                border: { bottom: { color: PRIMARY, size: 4, value: BorderStyle.SINGLE, space: 4 } },
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: "Department of Computer Science and Engineering  |  Sir Padampat Singhania University, Udaipur", size: 16, font: FONT_BODY, color: "888888" }),
                  new TextRun({ text: "\t", size: 16 }),
                  new TextRun({ text: "Page ", size: 16, font: FONT_BODY, color: "888888" }),
                  PageNumber.CURRENT,
                ],
                alignment: AlignmentType.CENTER,
                border: { top: { color: ACCENT, size: 4, value: BorderStyle.SINGLE, space: 4 } },
              }),
            ],
          }),
        },
        children: allChildren,
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);
  const outPath = "Project_Report.docx";
  fs.writeFileSync(outPath, buffer);
  console.log(`\n✅ Report generated successfully: ${outPath}`);
  console.log(`📄 File size: ${(buffer.length / 1024).toFixed(1)} KB`);
  console.log(`📝 Student: KALTHI BHARATH SAGAR DORA | Enroll: 23CS002826`);
  console.log(`🏛  University: Sir Padampat Singhania University`);
  console.log(`👨‍🏫 Guide: Mr. Manish Tiwari\n`);
}

main().catch((err) => {
  console.error("❌ Error generating report:", err);
  process.exit(1);
});

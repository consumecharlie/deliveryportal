import { describe, it, expect } from "vitest";
import {
  mergeTemplate,
  mergeCombinedTemplate,
  buildCombinedTemplate,
  buildSoundcheckParagraph,
} from "@/lib/template-merge";

const URL = "https://soundcheck.consume-media.com/r/abc123";

const TEMPLATE = [
  "Hi [contacts],",
  "",
  "We're excited to share the first full edit of [projectName].",
  "",
  "[versionNotes]",
  "",
  "## 📥 How to Submit Feedback",
  "- Leave comments in Frame.",
  "",
  "## 🔗 Review Link",
  "- [Edit V1 | frameReviewLink]",
  "",
  "## 🗓 Project Plan",
  "- [View real-time progress | projectPlanLink]",
].join("\n");

function baseVars(overrides: Record<string, unknown> = {}) {
  return {
    contacts: [
      { taskId: "c1", name: "Jane Doe", email: "jane@example.com", role: "Primary" },
    ],
    projectName: "Acme Testimonial",
    versionNotes: "",
    revisionRounds: "2",
    feedbackWindows: "48 Hours",
    nextFeedbackDeadline: "Mon, Jul 6",
    frameReviewLink: "https://f.io/xyz",
    projectPlanLink: "https://plan.example.com",
    ...overrides,
  };
}

const PARAGRAPH = buildSoundcheckParagraph({ hasFrameLink: true });
const BULLET = `- [Acme Testimonial – Music Options (Soundcheck)](${URL})`;

describe("soundcheck option", () => {
  it("adds nothing without a link", () => {
    const { emailContent, slackContent } = mergeTemplate(TEMPLATE, "s", baseVars());
    expect(emailContent).not.toMatch(/soundcheck/i);
    expect(slackContent).not.toMatch(/soundcheck/i);
  });

  it("adds the paragraph where the version notes go and the bullet under Review Link", () => {
    const { emailContent, slackContent } = mergeTemplate(
      TEMPLATE,
      "s",
      baseVars({ soundcheckLink: URL })
    );
    for (const content of [emailContent, slackContent]) {
      const lines = content.split("\n");
      const para = lines.indexOf(PARAGRAPH);
      expect(para).toBeGreaterThan(-1);
      expect(para).toBeLessThan(lines.findIndex((l) => l.startsWith("## ")));
      const bullet = lines.indexOf(BULLET);
      expect(lines[bullet - 1]).toBe("- [Acme Testimonial – Edit V1](https://f.io/xyz)");
      expect(bullet).toBeLessThan(lines.findIndex((l) => l.includes("Project Plan")));
    }
    // No em dashes in the client-facing paragraph.
    expect(PARAGRAPH).not.toContain("—");
  });

  it("keeps the user's version notes and puts the paragraph after them", () => {
    const { emailContent } = mergeTemplate(
      TEMPLATE,
      "s",
      baseVars({ soundcheckLink: URL, versionNotes: "Color is not final yet." })
    );
    expect(emailContent).toContain(`Color is not final yet.\n\n${PARAGRAPH}`);
  });

  it("does not repeat a Soundcheck note the user already wrote", () => {
    const { emailContent } = mergeTemplate(
      TEMPLATE,
      "s",
      baseVars({
        soundcheckLink: URL,
        versionNotes: "We're also testing our new Soundcheck tool for music feedback.",
      })
    );
    expect(emailContent).not.toContain(PARAGRAPH);
    expect(emailContent).toContain(BULLET);
  });

  it("does not add a second bullet when the link is already an extra link", () => {
    const { emailContent } = mergeTemplate(
      TEMPLATE,
      "s",
      baseVars({ soundcheckLink: URL, extraLinks: [{ url: URL, label: "Soundcheck" }] })
    );
    expect(emailContent.split(URL)).toHaveLength(2);
    expect(emailContent).toContain(PARAGRAPH);
  });

  it("points edit notes at the review link when there is no Frame link", () => {
    const { emailContent } = mergeTemplate(
      TEMPLATE,
      "s",
      baseVars({ soundcheckLink: URL, frameReviewLink: "" })
    );
    expect(emailContent).toContain("Notes on the edit itself still go in the edit's review link.");
    expect(emailContent).not.toContain("still go in Frame.");
  });

  it("places the paragraph before the first header when the template has no version notes", () => {
    const template = TEMPLATE.replace("[versionNotes]\n\n", "");
    const lines = mergeTemplate(template, "s", baseVars({ soundcheckLink: URL })).emailContent.split("\n");
    const para = lines.indexOf(PARAGRAPH);
    expect(lines[para - 1]).toBe("");
    expect(lines[para + 1]).toBe("");
    expect(lines[para + 2]).toBe("## 📥 How to Submit Feedback");
  });

  it("works in a merged delivery, once, with the primary project's name", () => {
    const combinedTemplate = buildCombinedTemplate({
      primaryTemplate: TEMPLATE,
      addonTemplate: TEMPLATE,
      addonProjectName: "Second Project",
      addonDeliverableType: "Edit V1",
      sameProject: false,
    });
    const { emailContent } = mergeCombinedTemplate({
      combinedTemplate,
      subjectLine: "s",
      primaryProjectName: "Acme Testimonial",
      addonProjectName: "Second Project",
      primaryVariables: baseVars({ soundcheckLink: URL }),
      addonVariables: {
        revisionRounds: "2",
        feedbackWindows: "24 Hours",
        nextFeedbackDeadline: "Tue, Jul 7",
        frameReviewLink: "https://f.io/second",
      },
    });
    expect(emailContent.split(PARAGRAPH)).toHaveLength(2);
    expect(emailContent.split(BULLET)).toHaveLength(2);
  });
});
